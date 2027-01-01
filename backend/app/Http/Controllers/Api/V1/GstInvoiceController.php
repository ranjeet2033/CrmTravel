<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Agent;
use App\Models\Booking;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoiceItem;
use App\Models\ReceiptAllocation;
use App\Models\TaxCode;
use App\Models\TaxTransaction;
use App\Services\AccountingService;
use App\Services\AuditService;
use App\Services\GstService;
use App\Services\NumberingService;
use App\Services\QuotationService;
use App\Services\SettlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class GstInvoiceController extends Controller
{
    public function __construct(
        private readonly GstService $gstService,
        private readonly AccountingService $accountingService,
        private readonly NumberingService $numberingService,
        private readonly AuditService $auditService,
        private readonly QuotationService $quotationService,
        private readonly SettlementService $settlementService
    ) {}

    // Tax Codes (SCR-146)
    public function taxCodes(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->scopeCompany(TaxCode::query(), $request->user())->orderBy('code')->get()]);
    }

    public function storeTaxCode(Request $request): JsonResponse
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'max:40'],
            'sac' => ['required', 'string', 'max:16'],
            'rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'supply_category' => ['required', 'string', 'max:60'],
            'effective_from' => ['required', 'date'],
            'effective_to' => ['nullable', 'date', 'after_or_equal:effective_from'],
            'ca_approved' => ['sometimes', 'boolean'],
        ]);

        $company = Company::active();
        if (TaxCode::where('company_id', $company->id)->where('code', $data['code'])->exists()) {
            throw ValidationException::withMessages(['code' => ['Tax code already exists.']]);
        }

        $tc = TaxCode::create(['company_id' => $company->id, ...$data]);
        $this->auditService->log('tax_code.create', 'tax_code', $tc->id, null, $tc->toArray());
        return response()->json(['data' => $tc], 201);
    }

    public function updateTaxCode(Request $request, TaxCode $taxCode): JsonResponse
    {
        $this->ensureSameTenant($taxCode, $request->user());
        $data = $request->validate([
            'ca_approved' => ['sometimes', 'boolean'],
            'effective_to' => ['nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ]);
        $taxCode->update($data);
        $this->auditService->log('tax_code.update', 'tax_code', $taxCode->id, null, $taxCode->fresh()->toArray());
        return response()->json(['data' => $taxCode->fresh()]);
    }

    private function resolveNonGstTaxCode(Company $company): TaxCode
    {
        return TaxCode::firstOrCreate(
            ['company_id' => $company->id, 'code' => 'NON-GST'],
            [
                'sac' => '998552',
                'rate' => '0.00',
                'component_rule' => 'intra_cgst_sgst_inter_igst',
                'supply_category' => 'non_gst',
                'effective_from' => '2024-04-01',
                'ca_approved' => true,
                'is_active' => true,
            ]
        );
    }

    // Sales Invoices (ACC-010)
    public function bookingInvoicePrefill(Request $request, Booking $booking): JsonResponse
    {
        $this->ensureSameTenant($booking, $request->user());
        $booking->loadMissing(['services', 'quotation.items', 'customer', 'agent', 'lead']);

        $company = Company::findOrFail($booking->company_id);
        $companyState = $company->state_code ?? '27';
        $invoiceDate = $request->string('invoice_date')->trim()->toString() ?: now('Asia/Kolkata')->toDateString();

        $activeTaxCodes = TaxCode::where('company_id', $company->id)
            ->where('is_active', true)
            ->where('effective_from', '<=', $invoiceDate)
            ->where(function ($q) use ($invoiceDate) {
                $q->whereNull('effective_to')->orWhere('effective_to', '>=', $invoiceDate);
            })
            ->orderBy('rate')
            ->orderBy('code')
            ->get();

        $partyStateCode = null;
        $partyGstin = $booking->agent?->gstin ?? $booking->customer?->gstin;
        if ($partyGstin && preg_match('/^(\d{2})/', $partyGstin, $m)) {
            $partyStateCode = $m[1];
        } elseif (!empty($booking->agent?->state) && preg_match('/^\d{2}$/', trim($booking->agent->state))) {
            $partyStateCode = trim($booking->agent->state);
        } elseif (!empty($booking->customer?->state) && preg_match('/^\d{2}$/', trim($booking->customer->state))) {
            $partyStateCode = trim($booking->customer->state);
        }

        $q = $booking->quotation;
        $pos = $partyStateCode ?? $companyState;
        $warnings = [];

        if ($q && (float) $q->igst_percent > 0 && (float) $q->cgst_percent == 0 && (float) $q->sgst_percent == 0 && !$partyStateCode) {
            $warnings[] = 'Quotation used IGST, but the recipient has no 2-digit state code/GSTIN on file. Verify Place of Supply before posting.';
        }

        $matchTaxCode = function (float $rate) use ($activeTaxCodes): array {
            $matches = $activeTaxCodes->filter(fn (TaxCode $tc) => abs((float) $tc->rate - $rate) <= 0.05)->values();
            if ($matches->count() === 1) {
                $tc = $matches->first();
                return [
                    'tax_code_id' => $tc->id,
                    'resolution' => $rate == 0.0 ? 'zero_tax' : 'matched_rate',
                    'candidate_tax_code_ids' => [$tc->id],
                    'resolution_note' => "Matched {$tc->code} ({$tc->rate}% · SAC {$tc->sac})",
                ];
            }
            if ($matches->count() > 1) {
                return [
                    'tax_code_id' => '',
                    'resolution' => 'ambiguous',
                    'candidate_tax_code_ids' => $matches->pluck('id')->all(),
                    'resolution_note' => "Multiple active tax codes match {$rate}%. Please select the exact SAC/tax code.",
                ];
            }
            return [
                'tax_code_id' => '',
                'resolution' => 'unresolved',
                'candidate_tax_code_ids' => [],
                'resolution_note' => $rate == 0.0
                    ? 'Zero-tax line detected, but no active 0% tax code is configured. Select or create a 0% tax code.'
                    : "No active tax code matches implied rate {$rate}%. Please select a tax code manually.",
            ];
        };

        $bookingTaxableBase = bcsub((string) $booking->selling_value, (string) ($booking->discount ?? '0.00'), 2);
        if (bccomp($bookingTaxableBase, '0.00', 2) < 0) {
            $bookingTaxableBase = '0.00';
        }
        $bookingTax = number_format((float) $booking->tax, 2, '.', '');
        $bookingTotal = number_format((float) $booking->total, 2, '.', '');
        $bookingImpliedRate = (float) $bookingTaxableBase > 0
            ? round(((float) $bookingTax / (float) $bookingTaxableBase) * 100, 2)
            : 0.0;

        $items = [];
        $ratesSeen = [];
        $unresolvedCount = 0;

        $qItems = $q ? $this->quotationService->selectedItemsForBooking($q) : collect();
        $isMarkupGst = $q && $q->gst_mode === 'on_markup';

        if ($isMarkupGst) {
            $warnings[] = 'Quotation uses GST on markup/margin mode. Review each line tax code and taxable amount before saving.';
        }

        if ($qItems->isNotEmpty()) {
            $qRate = $q
                ? round((float) ($q->cgst_percent ?? 0) + (float) ($q->sgst_percent ?? 0) + (float) ($q->igst_percent ?? 0), 2)
                : 0.0;
            $qItemsSumTotal = (float) $qItems->sum(fn ($it) => (float) ($it->total ?? 0));
            $qItemsSumTaxable = (float) $qItems->sum(fn ($it) => (float) ($it->taxable_value ?? 0));
            $qHeaderTaxExclusive = $q
                && (float) $q->tax_total > 0
                && abs(((float) $q->taxable_total + (float) $q->tax_total) - (float) $q->grand_total) <= 0.05
                && abs($qItemsSumTotal - (float) $q->taxable_total) <= 0.05
                && abs($qItemsSumTaxable - (float) $q->taxable_total) <= 0.05;

            foreach ($qItems as $qi) {
                $qty = (float) ($qi->qty ?: 1);
                $lineTaxable = (float) ($qi->taxable_value ?: ($qty * (float) $qi->unit_rate - (float) ($qi->discount ?? 0)));
                $lineTax = (float) ($qi->tax_amount ?? 0);
                $lineTotal = (float) ($qi->total ?? ($lineTaxable + $lineTax));
                $taxInclusive = !$qHeaderTaxExclusive
                    && $lineTax > 0
                    && abs($lineTotal - $lineTaxable) <= 0.02
                    && $lineTotal > $lineTax
                    && $q && abs($qItemsSumTotal - (float) $q->grand_total) <= 0.05;

                $effectiveBase = $taxInclusive ? max(0.0, $lineTotal - $lineTax) : $lineTaxable;
                $unitRate = $qty > 0 ? ($taxInclusive ? round($lineTotal / $qty, 2) : round($effectiveBase / $qty, 2)) : 0.0;

                if (!empty($qi->tax_code_id)) {
                    $tc = $activeTaxCodes->firstWhere('id', $qi->tax_code_id);
                    if ($tc) {
                        $res = [
                            'tax_code_id' => $tc->id,
                            'resolution' => 'exact_tax_code',
                            'candidate_tax_code_ids' => [$tc->id],
                            'resolution_note' => "From quotation item: {$tc->code} ({$tc->rate}%)",
                        ];
                        $impliedRate = (float) $tc->rate;
                    } else {
                        $res = [
                            'tax_code_id' => '',
                            'resolution' => 'unresolved',
                            'candidate_tax_code_ids' => [],
                            'resolution_note' => 'Saved quotation tax code is inactive or expired for this invoice date. Select a valid tax code.',
                        ];
                        $impliedRate = null;
                    }
                } elseif ($isMarkupGst) {
                    $res = [
                        'tax_code_id' => '',
                        'resolution' => 'unresolved',
                        'candidate_tax_code_ids' => [],
                        'resolution_note' => 'Quotation used GST on markup. Explicit tax code selection required.',
                    ];
                    $impliedRate = null;
                } elseif ($lineTax > 0 && $effectiveBase > 0) {
                    $impliedRate = round(($lineTax / $effectiveBase) * 100, 2);
                    $res = $matchTaxCode($impliedRate);
                } elseif ($lineTax == 0.0 && $qRate > 0 && bccomp($bookingTax, '0.00', 2) > 0) {
                    $impliedRate = $qRate;
                    $res = $matchTaxCode($impliedRate);
                } elseif ($lineTax == 0.0 && bccomp($bookingTax, '0.00', 2) > 0 && $bookingImpliedRate > 0) {
                    $impliedRate = $bookingImpliedRate;
                    $res = $matchTaxCode($impliedRate);
                } elseif ($lineTax == 0.0) {
                    $impliedRate = 0.0;
                    $res = $matchTaxCode(0.0);
                } else {
                    $impliedRate = null;
                    $res = [
                        'tax_code_id' => '',
                        'resolution' => 'unresolved',
                        'candidate_tax_code_ids' => [],
                        'resolution_note' => 'Could not determine tax rate reliably. Please select a tax code manually.',
                    ];
                }

                if ($impliedRate !== null) {
                    $ratesSeen[(string) $impliedRate] = true;
                }
                if ($res['tax_code_id'] === '') {
                    $unresolvedCount++;
                }

                $items[] = [
                    'description' => $qi->description,
                    'qty' => number_format($qty, 2, '.', ''),
                    'rate' => number_format($unitRate, 2, '.', ''),
                    'tax_code_id' => $res['tax_code_id'],
                    'tax_inclusive' => $taxInclusive,
                    'implied_rate' => $impliedRate !== null ? number_format($impliedRate, 2, '.', '') : null,
                    'source_tax_amount' => number_format($lineTax, 2, '.', ''),
                    'resolution' => $res['resolution'],
                    'resolution_note' => $res['resolution_note'],
                    'candidate_tax_code_ids' => $res['candidate_tax_code_ids'],
                ];
            }
        } elseif ($booking->services->isNotEmpty()) {
            $svcSum = (float) $booking->services->sum('selling_value');
            $servicesAreTaxInclusive = bccomp($bookingTax, '0.00', 2) > 0 && abs($svcSum - (float) $bookingTotal) <= 0.05;

            if ($servicesAreTaxInclusive) {
                $warnings[] = 'Booking service amounts appear tax-inclusive (sum matches booking grand total). Tax-inclusive mode enabled for prefilled lines.';
            }

            foreach ($booking->services as $svc) {
                $svcAmt = (float) $svc->selling_value;
                if (!empty($svc->tax_code_id)) {
                    $tc = $activeTaxCodes->firstWhere('id', $svc->tax_code_id);
                    $res = $tc
                        ? [
                            'tax_code_id' => $tc->id,
                            'resolution' => 'exact_tax_code',
                            'candidate_tax_code_ids' => [$tc->id],
                            'resolution_note' => "From booking service: {$tc->code} ({$tc->rate}%)",
                        ]
                        : [
                            'tax_code_id' => '',
                            'resolution' => 'unresolved',
                            'candidate_tax_code_ids' => [],
                            'resolution_note' => 'Booking service tax code is inactive or expired for this invoice date.',
                        ];
                    $impliedRate = $tc ? (float) $tc->rate : null;
                } elseif (bccomp($bookingTax, '0.00', 2) > 0 && $bookingImpliedRate > 0) {
                    $impliedRate = $bookingImpliedRate;
                    $res = $matchTaxCode($impliedRate);
                } elseif (bccomp($bookingTax, '0.00', 2) === 0) {
                    $impliedRate = 0.0;
                    $res = $matchTaxCode(0.0);
                } else {
                    $impliedRate = null;
                    $res = [
                        'tax_code_id' => '',
                        'resolution' => 'unresolved',
                        'candidate_tax_code_ids' => [],
                        'resolution_note' => 'Booking service has no reliable tax code mapping. Please select explicitly.',
                    ];
                }

                if ($impliedRate !== null) {
                    $ratesSeen[(string) $impliedRate] = true;
                }
                if ($res['tax_code_id'] === '') {
                    $unresolvedCount++;
                }

                $items[] = [
                    'description' => $svc->description,
                    'qty' => '1.00',
                    'rate' => number_format($svcAmt, 2, '.', ''),
                    'tax_code_id' => $res['tax_code_id'],
                    'tax_inclusive' => $servicesAreTaxInclusive,
                    'implied_rate' => $impliedRate !== null ? number_format($impliedRate, 2, '.', '') : null,
                    'source_tax_amount' => null,
                    'resolution' => $res['resolution'],
                    'resolution_note' => $res['resolution_note'],
                    'candidate_tax_code_ids' => $res['candidate_tax_code_ids'],
                ];
            }
        } else {
            $res = bccomp($bookingTax, '0.00', 2) > 0 && $bookingImpliedRate > 0
                ? $matchTaxCode($bookingImpliedRate)
                : $matchTaxCode(0.0);
            if ($res['tax_code_id'] === '') {
                $unresolvedCount++;
            }
            $items[] = [
                'description' => "Tour Booking {$booking->booking_no}",
                'qty' => '1.00',
                'rate' => $bookingTaxableBase,
                'tax_code_id' => $res['tax_code_id'],
                'tax_inclusive' => false,
                'implied_rate' => bccomp($bookingTax, '0.00', 2) > 0 ? number_format($bookingImpliedRate, 2, '.', '') : '0.00',
                'source_tax_amount' => $bookingTax,
                'resolution' => $res['resolution'],
                'resolution_note' => $res['resolution_note'],
                'candidate_tax_code_ids' => $res['candidate_tax_code_ids'],
            ];
        }

        if (count($ratesSeen) > 1) {
            $warnings[] = 'Mixed GST rates detected across booking lines. Each line kept its own rate instead of collapsing into a single code.';
        }

        $summary = $this->settlementService->bookingFinancialSummary($booking);
        if (bccomp($summary['invoiced_total'], '0.00', 2) > 0) {
            $warnings[] = "Existing posted invoice(s) total ₹{$summary['invoiced_total']} against booking total ₹{$bookingTotal}. Remaining to invoice: ₹" . (bccomp(bcsub($bookingTotal, $summary['invoiced_total'], 2), '0.00', 2) > 0 ? bcsub($bookingTotal, $summary['invoiced_total'], 2) : '0.00') . '.';
        }
        if ($unresolvedCount > 0) {
            $warnings[] = "{$unresolvedCount} line(s) require explicit tax code selection before saving.";
        }

        $remainingToInvoice = bcsub($bookingTotal, $summary['invoiced_total'], 2);
        if (bccomp($remainingToInvoice, '0.00', 2) < 0) {
            $remainingToInvoice = '0.00';
        }

        return response()->json([
            'data' => [
                'booking_id' => $booking->id,
                'booking_no' => $booking->booking_no,
                'booking_type' => $booking->booking_type,
                'customer_id' => $booking->customer_id,
                'agent_id' => $booking->agent_id,
                'party_name' => $booking->agent?->trading_name ?? $booking->customer?->name ?? $booking->lead?->contact_name,
                'company_state_code' => $companyState,
                'place_of_supply' => $pos,
                'tax_treatment' => $pos === $companyState ? 'intra_state' : 'inter_state',
                'booking_selling_value' => number_format((float) $booking->selling_value, 2, '.', ''),
                'booking_discount' => number_format((float) ($booking->discount ?? 0), 2, '.', ''),
                'booking_tax' => $bookingTax,
                'booking_total' => $bookingTotal,
                'existing_invoiced_total' => $summary['invoiced_total'],
                'existing_draft_total' => $summary['draft_invoiced_total'],
                'remaining_to_invoice' => $remainingToInvoice,
                'unresolved_line_count' => $unresolvedCount,
                'warnings' => $warnings,
                'items' => $items,
            ],
        ]);
    }

    public function invoices(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $paginated = $this->scopeCompany(
            Invoice::with(['customer:id,name', 'agent:id,trading_name', 'booking:id,booking_no,total,tax,selling_value', 'items']),
            $request->user()
        )
            ->orderByDesc('invoice_date')
            ->orderByDesc('created_at')
            ->paginate($perPage);

        $rows = collect($paginated->items())->map(function (Invoice $inv) {
            $arr = $inv->toArray();
            $arr['allocated_total'] = number_format((float) ReceiptAllocation::where('invoice_id', $inv->id)->sum('allocated_amount'), 2, '.', '');
            $arr['open_balance'] = $inv->status === 'draft' ? number_format((float) $inv->grand_total, 2, '.', '') : $this->settlementService->invoiceOpenBalance($inv);
            return $arr;
        })->all();

        return response()->json([
            'data' => $rows,
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function storeInvoice(Request $request): JsonResponse
    {
        $data = $request->validate([
            'invoice_type' => ['sometimes', 'in:tax_invoice,bill_of_supply,non_gst,credit_note'],
            'invoice_date' => ['required', 'date'],
            'customer_id' => ['nullable', 'uuid', 'exists:customers,id', 'required_without:agent_id'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id', 'required_without:customer_id'],
            'booking_id' => ['nullable', 'uuid', 'exists:bookings,id'],
            'place_of_supply' => ['required', 'string', 'regex:/^\d{2}$/'],
            'due_date' => ['nullable', 'date', 'after_or_equal:invoice_date'],
            'allow_booking_variance' => ['sometimes', 'boolean'],
            'variance_reason' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.rate' => ['required', 'numeric', 'min:0'],
            'items.*.tax_code_id' => ['nullable', 'uuid', 'exists:tax_codes,id'],
            'items.*.tax_inclusive' => ['sometimes', 'boolean'],
        ]);

        $company = Company::active();
        $companyState = $company->state_code ?? '27';
        $invType = $data['invoice_type'] ?? 'tax_invoice';
        $isNonGst = $invType === 'non_gst';
        $nonGstTaxCode = ($isNonGst || $invType === 'bill_of_supply') ? $this->resolveNonGstTaxCode($company) : null;

        $booking = null;
        if (!empty($data['booking_id'])) {
            $booking = Booking::findOrFail($data['booking_id']);
            $this->ensureSameTenant($booking, $request->user());
            if ($booking->agent_id && ($data['agent_id'] ?? null) !== $booking->agent_id) {
                throw ValidationException::withMessages([
                    'agent_id' => ["Invoice party must match booking {$booking->booking_no}'s B2B agent."],
                ]);
            }
            if (!$booking->agent_id && $booking->customer_id && ($data['customer_id'] ?? null) !== $booking->customer_id) {
                throw ValidationException::withMessages([
                    'customer_id' => ["Invoice party must match booking {$booking->booking_no}'s customer."],
                ]);
            }
        }

        // Compute line items before insert so we can validate booking reconciliation cleanly
        $computedLines = [];
        $taxableTotal = '0.00';
        $taxTotal = '0.00';
        $grandTotal = '0.00';

        foreach ($data['items'] as $idx => $item) {
            if ($isNonGst) {
                $tc = $nonGstTaxCode;
            } else {
                $tcId = $item['tax_code_id'] ?? ($invType === 'bill_of_supply' ? $nonGstTaxCode?->id : null);
                if (!$tcId) {
                    throw ValidationException::withMessages([
                        "items.{$idx}.tax_code_id" => ['Tax code is required for GST invoice line items.'],
                    ]);
                }
                $tc = TaxCode::where('company_id', $company->id)->findOrFail($tcId);
            }
            $this->gstService->assertEffectiveOn($tc, $data['invoice_date']);

            $rawLine = $this->gstService->round2(bcmul((string) $item['qty'], (string) $item['rate'], 4));
            $taxInclusive = !$isNonGst && (bool) ($item['tax_inclusive'] ?? false);

            if ($taxInclusive && (float) $tc->rate > 0) {
                $divisor = bcadd('1', bcdiv((string) $tc->rate, '100', 6), 6);
                $taxable = $this->gstService->round2(bcdiv($rawLine, $divisor, 6));
                $taxFromInclusive = bcsub($rawLine, $taxable, 2);
                $isIntra = trim($companyState) === trim($data['place_of_supply']);
                if ($isIntra) {
                    $half = $this->gstService->round2(bcdiv($taxFromInclusive, '2', 4));
                    $otherHalf = bcsub($taxFromInclusive, $half, 2);
                    $comp = [
                        'cgst' => $half,
                        'sgst' => $otherHalf,
                        'igst' => '0.00',
                        'cess' => '0.00',
                        'tax_total' => $taxFromInclusive,
                        'line_total' => $rawLine,
                    ];
                } else {
                    $comp = [
                        'cgst' => '0.00',
                        'sgst' => '0.00',
                        'igst' => $taxFromInclusive,
                        'cess' => '0.00',
                        'tax_total' => $taxFromInclusive,
                        'line_total' => $rawLine,
                    ];
                }
            } else {
                $taxable = $rawLine;
                $comp = $this->gstService->computeComponents($tc, $companyState, $data['place_of_supply'], $taxable);
            }

            $computedLines[] = [
                'description' => $item['description'],
                'sac' => $tc->sac,
                'qty' => $item['qty'],
                'rate' => $item['rate'],
                'taxable_value' => $taxable,
                'tax_code_id' => $tc->id,
                'cgst' => $comp['cgst'],
                'sgst' => $comp['sgst'],
                'igst' => $comp['igst'],
                'cess' => $comp['cess'],
                'total' => $comp['line_total'],
            ];

            $taxableTotal = bcadd($taxableTotal, $taxable, 2);
            $taxTotal = bcadd($taxTotal, $comp['tax_total'], 2);
            $grandTotal = bcadd($grandTotal, $comp['line_total'], 2);
        }

        $allowVariance = (bool) ($data['allow_booking_variance'] ?? false);
        $varianceReason = trim((string) ($data['variance_reason'] ?? ''));

        if ($booking && $invType !== 'credit_note' && bccomp((string) $booking->total, '0.00', 2) > 0) {
            $summary = $this->settlementService->bookingFinancialSummary($booking);
            $projected = bcadd($summary['invoiced_total'], $grandTotal, 2);
            $diff = bcsub($projected, (string) $booking->total, 2);
            if (bccomp($diff, '1.00', 2) > 0) {
                if (!$allowVariance || mb_strlen($varianceReason) < 5) {
                    throw ValidationException::withMessages([
                        'booking_id' => [
                            "Proposed invoice total (₹{$grandTotal}, plus prior invoiced ₹{$summary['invoiced_total']}) exceeds confirmed booking {$booking->booking_no} total (₹{$booking->total}) by ₹{$diff}. Verify the tax code / line amounts, or explicitly acknowledge the variance with a reason (min 5 characters).",
                        ],
                    ]);
                }
            }
        }

        $invoice = DB::transaction(function () use ($data, $company, $invType, $computedLines, $taxableTotal, $taxTotal, $grandTotal, $allowVariance, $varianceReason) {
            $inv = Invoice::create([
                'company_id' => $company->id,
                'invoice_type' => $invType,
                'invoice_date' => $data['invoice_date'],
                'customer_id' => $data['customer_id'] ?? null,
                'agent_id' => $data['agent_id'] ?? null,
                'booking_id' => $data['booking_id'] ?? null,
                'place_of_supply' => $data['place_of_supply'],
                'due_date' => $data['due_date'] ?? $data['invoice_date'],
                'status' => 'draft',
                'taxable_total' => $taxableTotal,
                'tax_total' => $taxTotal,
                'grand_total' => $grandTotal,
            ]);

            foreach ($computedLines as $line) {
                InvoiceItem::create(['invoice_id' => $inv->id, ...$line]);
            }

            $auditAfter = $inv->fresh()->toArray();
            if ($allowVariance && $varianceReason !== '') {
                $auditAfter['allow_booking_variance'] = true;
                $auditAfter['variance_reason'] = $varianceReason;
            }
            $this->auditService->log('invoice.create', 'invoice', $inv->id, null, $auditAfter);
            return $inv->fresh('items');
        });

        return response()->json(['data' => $invoice], 201);
    }

    public function validateInvoice(Request $request, Invoice $invoice): JsonResponse
    {
        $this->ensureSameTenant($invoice, $request->user());
        $invoice->loadMissing(['items.taxCode', 'booking']);
        $errors = $this->collectInvoiceValidationErrors($invoice, $request);

        return response()->json([
            'data' => [
                'valid' => count($errors) === 0,
                'errors' => $errors,
            ],
        ]);
    }

    private function collectInvoiceValidationErrors(Invoice $invoice, ?Request $request = null): array
    {
        $errors = [];
        if ($invoice->items->count() === 0) {
            $errors[] = 'Invoice has no line items.';
        }
        if (bccomp((string) $invoice->grand_total, '0.00', 2) <= 0) {
            $errors[] = 'Invoice grand total must be greater than zero.';
        }

        $sumTaxable = '0.00';
        $sumTax = '0.00';
        $sumTotal = '0.00';
        foreach ($invoice->items as $item) {
            if ($item->taxCode) {
                try {
                    $this->gstService->assertEffectiveOn($item->taxCode, $invoice->invoice_date->toDateString());
                } catch (ValidationException $e) {
                    $errors[] = collect($e->errors())->flatten()->implode(' ');
                }
            }
            $sumTaxable = bcadd($sumTaxable, (string) $item->taxable_value, 2);
            $lineTax = bcadd(bcadd((string) $item->cgst, (string) $item->sgst, 2), (string) $item->igst, 2);
            $sumTax = bcadd($sumTax, $lineTax, 2);
            $sumTotal = bcadd($sumTotal, (string) $item->total, 2);
        }

        if (bccomp($sumTaxable, (string) $invoice->taxable_total, 2) !== 0) {
            $errors[] = "Line taxable sum (₹{$sumTaxable}) does not match invoice taxable total (₹{$invoice->taxable_total}).";
        }
        if (bccomp($sumTax, (string) $invoice->tax_total, 2) !== 0) {
            $errors[] = "Line GST sum (₹{$sumTax}) does not match invoice tax total (₹{$invoice->tax_total}).";
        }
        if (bccomp($sumTotal, (string) $invoice->grand_total, 2) !== 0) {
            $errors[] = "Line grand total sum (₹{$sumTotal}) does not match invoice grand total (₹{$invoice->grand_total}).";
        }

        if ($invoice->booking && $invoice->invoice_type !== 'credit_note' && bccomp((string) $invoice->booking->total, '0.00', 2) > 0) {
            if ($invoice->booking->agent_id && $invoice->agent_id !== $invoice->booking->agent_id) {
                $errors[] = "Invoice B2B agent does not match booking {$invoice->booking->booking_no}.";
            }
            if (!$invoice->booking->agent_id && $invoice->booking->customer_id && $invoice->customer_id !== $invoice->booking->customer_id) {
                $errors[] = "Invoice customer does not match booking {$invoice->booking->booking_no}.";
            }

            $summary = $this->settlementService->bookingFinancialSummary($invoice->booking);
            $projected = bcadd($summary['invoiced_total'], (string) $invoice->grand_total, 2);
            $diff = bcsub($projected, (string) $invoice->booking->total, 2);

            if (bccomp($diff, '1.00', 2) > 0) {
                $reqAck = $request && filter_var($request->input('allow_booking_variance', false), FILTER_VALIDATE_BOOLEAN)
                    && mb_strlen(trim((string) $request->input('variance_reason', ''))) >= 5;
                $createAck = \App\Models\AuditLog::where('entity_type', 'invoice')
                    ->where('entity_id', $invoice->id)
                    ->where('action', 'invoice.create')
                    ->get()
                    ->contains(fn ($log) => !empty($log->after_json['allow_booking_variance']) && !empty($log->after_json['variance_reason']));

                if (!$reqAck && !$createAck) {
                    $errors[] = "Invoice total (₹{$invoice->grand_total}, cumulative ₹{$projected}) exceeds confirmed booking {$invoice->booking->booking_no} total (₹{$invoice->booking->total}) by ₹{$diff}. Fix tax codes/amounts or acknowledge variance with a reason before posting.";
                }
            }
        }

        return $errors;
    }

    public function postInvoice(Request $request, Invoice $invoice): JsonResponse
    {
        $this->ensureSameTenant($invoice, $request->user());
        if ($invoice->status !== 'draft') {
            throw new HttpException(400, 'Only draft invoices can be posted.');
        }

        $invoice->loadMissing(['items.taxCode', 'booking']);
        $validationErrors = $this->collectInvoiceValidationErrors($invoice, $request);
        if (!empty($validationErrors)) {
            throw ValidationException::withMessages(['invoice' => $validationErrors]);
        }

        $user = $request->user();
        $company = Company::active();

        $posted = DB::transaction(function () use ($invoice, $user, $company) {
            $locked = Invoice::with('items')->lockForUpdate()->findOrFail($invoice->id);
            $invoiceNo = $this->numberingService->nextNumber($company->id, 'invoice');

            $arAcc = Account::resolveCode($company->id, '1300');
            $salesAcc = Account::resolveCode($company->id, '4100');
            $cgstAcc = Account::resolveCode($company->id, '2300');
            $sgstAcc = Account::resolveCode($company->id, '2310');
            $igstAcc = Account::resolveCode($company->id, '2320');

            $sumCgst = '0.00';
            $sumSgst = '0.00';
            $sumIgst = '0.00';

            foreach ($locked->items as $item) {
                $sumCgst = bcadd($sumCgst, (string) $item->cgst, 2);
                $sumSgst = bcadd($sumSgst, (string) $item->sgst, 2);
                $sumIgst = bcadd($sumIgst, (string) $item->igst, 2);

                if ($locked->invoice_type !== 'non_gst') {
                    TaxTransaction::create([
                        'company_id' => $company->id,
                        'source_type' => $locked->invoice_type === 'credit_note' ? 'credit_note' : 'invoice',
                        'source_id' => $locked->id,
                        'tax_code_id' => $item->tax_code_id,
                        'taxable_value' => $item->taxable_value,
                        'cgst' => $item->cgst,
                        'sgst' => $item->sgst,
                        'igst' => $item->igst,
                        'cess' => $item->cess,
                        'itc_eligible' => false,
                    ]);
                }
            }

            $lines = [
                [
                    'account_id' => $arAcc->id,
                    'debit' => (string) $locked->grand_total,
                    'credit' => '0.00',
                    'party_type' => $locked->agent_id ? 'agent' : 'customer',
                    'party_id' => $locked->agent_id ?? $locked->customer_id,
                    'booking_id' => $locked->booking_id,
                ],
                [
                    'account_id' => $salesAcc->id,
                    'debit' => '0.00',
                    'credit' => (string) $locked->taxable_total,
                    'booking_id' => $locked->booking_id,
                ],
            ];

            if (bccomp($sumCgst, '0.00', 2) > 0) {
                $lines[] = ['account_id' => $cgstAcc->id, 'debit' => '0.00', 'credit' => $sumCgst];
            }
            if (bccomp($sumSgst, '0.00', 2) > 0) {
                $lines[] = ['account_id' => $sgstAcc->id, 'debit' => '0.00', 'credit' => $sumSgst];
            }
            if (bccomp($sumIgst, '0.00', 2) > 0) {
                $lines[] = ['account_id' => $igstAcc->id, 'debit' => '0.00', 'credit' => $sumIgst];
            }

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'sales',
                'voucher_date' => $locked->invoice_date->toDateString(),
                'narration' => "Sales Invoice {$invoiceNo}",
                'source_type' => 'invoice',
                'source_id' => $locked->id,
                'lines' => $lines,
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);

            $locked->update([
                'invoice_no' => $invoiceNo,
                'status' => 'posted',
                'journal_entry_id' => $jePosted->id,
                'posted_at' => now(),
            ]);

            $this->auditService->log('invoice.post', 'invoice', $locked->id, null, [
                'invoice_no' => $invoiceNo,
                'journal_entry_id' => $jePosted->id,
            ]);

            return $locked->fresh('items');
        });

        return response()->json(['data' => $posted]);
    }

    public function invoicePdf(Request $request, Invoice $invoice): JsonResponse
    {
        $this->ensureSameTenant($invoice, $request->user());
        return response()->json(['data' => $invoice->load(['items', 'customer', 'agent', 'booking'])]);
    }

    // Purchase Invoices (ACC-011)
    public function purchaseInvoices(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(PurchaseInvoice::with(['vendor:id,name,gstin', 'items']), $request->user())
                ->orderByDesc('invoice_date')
                ->get(),
        ]);
    }

    public function storePurchaseInvoice(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_id' => ['required', 'uuid', 'exists:vendors,id'],
            'supplier_invoice_no' => ['required', 'string', 'max:60'],
            'invoice_date' => ['required', 'date'],
            'place_of_supply' => ['sometimes', 'string', 'regex:/^\d{2}$/'],
            'is_non_gst' => ['sometimes', 'boolean'],
            'attachment_id' => ['nullable', 'uuid', 'exists:files,id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.taxable_value' => ['required', 'numeric', 'min:0.01'],
            'items.*.tax_code_id' => ['nullable', 'uuid', 'exists:tax_codes,id'],
        ]);

        // X-19: Duplicate supplier invoice per vendor rejected
        $exists = PurchaseInvoice::where('vendor_id', $data['vendor_id'])
            ->where('supplier_invoice_no', $data['supplier_invoice_no'])
            ->exists();
        if ($exists) {
            throw ValidationException::withMessages([
                'supplier_invoice_no' => ['Supplier invoice number already recorded for this vendor.'],
            ]);
        }

        $company = Company::active();
        $companyState = $company->state_code ?? '27';
        $pos = $data['place_of_supply'] ?? $companyState;
        $isNonGst = (bool) ($data['is_non_gst'] ?? false);
        $nonGstTaxCode = $isNonGst ? $this->resolveNonGstTaxCode($company) : null;

        $pi = DB::transaction(function () use ($data, $company, $companyState, $pos, $isNonGst, $nonGstTaxCode) {
            $pi = PurchaseInvoice::create([
                'company_id' => $company->id,
                'vendor_id' => $data['vendor_id'],
                'supplier_invoice_no' => $data['supplier_invoice_no'],
                'invoice_date' => $data['invoice_date'],
                'itc_status' => $isNonGst ? 'ineligible' : 'pending', // BR-014: never auto-eligible from GSTIN
                'status' => 'draft',
                'attachment_id' => $data['attachment_id'] ?? null,
            ]);

            $taxableTotal = '0.00';
            $taxTotal = '0.00';
            $grandTotal = '0.00';

            foreach ($data['items'] as $idx => $item) {
                if ($isNonGst) {
                    $tc = $nonGstTaxCode;
                } else {
                    if (empty($item['tax_code_id'])) {
                        throw ValidationException::withMessages([
                            "items.{$idx}.tax_code_id" => ['Tax code is required for GST purchase invoice line items.'],
                        ]);
                    }
                    $tc = TaxCode::where('company_id', $company->id)->findOrFail($item['tax_code_id']);
                }
                $this->gstService->assertEffectiveOn($tc, $data['invoice_date']);

                $taxable = number_format((float) $item['taxable_value'], 2, '.', '');
                $comp = $this->gstService->computeComponents($tc, $companyState, $pos, $taxable);

                PurchaseInvoiceItem::create([
                    'purchase_invoice_id' => $pi->id,
                    'description' => $item['description'],
                    'taxable_value' => $taxable,
                    'tax_code_id' => $tc->id,
                    'cgst' => $comp['cgst'],
                    'sgst' => $comp['sgst'],
                    'igst' => $comp['igst'],
                    'total' => $comp['line_total'],
                ]);

                $taxableTotal = bcadd($taxableTotal, $taxable, 2);
                $taxTotal = bcadd($taxTotal, $comp['tax_total'], 2);
                $grandTotal = bcadd($grandTotal, $comp['line_total'], 2);
            }

            $pi->update([
                'taxable_total' => $taxableTotal,
                'tax_total' => $taxTotal,
                'grand_total' => $grandTotal,
            ]);

            return $pi->fresh(['items', 'vendor']);
        });

        return response()->json(['data' => $pi], 201);
    }

    public function itcReview(Request $request, PurchaseInvoice $purchaseInvoice): JsonResponse
    {
        $data = $request->validate([
            'itc_status' => ['required', 'in:eligible,ineligible'],
        ]);
        $purchaseInvoice->update(['itc_status' => $data['itc_status']]);
        $this->auditService->log('purchase_invoice.itc_review', 'purchase_invoice', $purchaseInvoice->id, null, $data);
        return response()->json(['data' => $purchaseInvoice->fresh()]);
    }

    public function postPurchaseInvoice(Request $request, PurchaseInvoice $purchaseInvoice): JsonResponse
    {
        $this->ensureSameTenant($purchaseInvoice, $request->user());
        if ($purchaseInvoice->status !== 'draft') {
            throw new HttpException(400, 'Purchase invoice already posted.');
        }

        $user = $request->user();
        $company = Company::active();

        $posted = DB::transaction(function () use ($purchaseInvoice, $user, $company) {
            $locked = PurchaseInvoice::with('items.taxCode')->lockForUpdate()->findOrFail($purchaseInvoice->id);

            $apAcc = Account::resolveCode($company->id, '2100');
            $costAcc = Account::resolveCode($company->id, '5100');
            $inCgst = Account::resolveCode($company->id, '1400');
            $inSgst = Account::resolveCode($company->id, '1410');
            $inIgst = Account::resolveCode($company->id, '1420');

            $sumCgst = '0.00';
            $sumSgst = '0.00';
            $sumIgst = '0.00';
            $itcEligible = $locked->itc_status === 'eligible';

            foreach ($locked->items as $item) {
                $sumCgst = bcadd($sumCgst, (string) $item->cgst, 2);
                $sumSgst = bcadd($sumSgst, (string) $item->sgst, 2);
                $sumIgst = bcadd($sumIgst, (string) $item->igst, 2);

                if ($item->taxCode?->supply_category !== 'non_gst') {
                    TaxTransaction::create([
                        'company_id' => $company->id,
                        'source_type' => 'purchase_invoice',
                        'source_id' => $locked->id,
                        'tax_code_id' => $item->tax_code_id,
                        'taxable_value' => $item->taxable_value,
                        'cgst' => $item->cgst,
                        'sgst' => $item->sgst,
                        'igst' => $item->igst,
                        'cess' => '0.00',
                        'itc_eligible' => $itcEligible,
                    ]);
                }
            }

            $lines = [];
            if ($itcEligible) {
                $lines[] = ['account_id' => $costAcc->id, 'debit' => (string) $locked->taxable_total, 'credit' => '0.00'];
                if (bccomp($sumCgst, '0.00', 2) > 0) $lines[] = ['account_id' => $inCgst->id, 'debit' => $sumCgst, 'credit' => '0.00'];
                if (bccomp($sumSgst, '0.00', 2) > 0) $lines[] = ['account_id' => $inSgst->id, 'debit' => $sumSgst, 'credit' => '0.00'];
                if (bccomp($sumIgst, '0.00', 2) > 0) $lines[] = ['account_id' => $inIgst->id, 'debit' => $sumIgst, 'credit' => '0.00'];
            } else {
                $lines[] = ['account_id' => $costAcc->id, 'debit' => (string) $locked->grand_total, 'credit' => '0.00'];
            }

            $lines[] = [
                'account_id' => $apAcc->id,
                'debit' => '0.00',
                'credit' => (string) $locked->grand_total,
                'party_type' => 'vendor',
                'party_id' => $locked->vendor_id,
            ];

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'purchase',
                'voucher_date' => $locked->invoice_date->toDateString(),
                'narration' => "Purchase Invoice {$locked->supplier_invoice_no}",
                'source_type' => 'purchase_invoice',
                'source_id' => $locked->id,
                'lines' => $lines,
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);

            $locked->update([
                'status' => 'posted',
                'journal_entry_id' => $jePosted->id,
            ]);

            return $locked->fresh('items');
        });

        return response()->json(['data' => $posted]);
    }

    // GST Registers (ACC-012)
    public function gstRegister(Request $request): JsonResponse
    {
        $rows = $this->scopeCompany(TaxTransaction::with('taxCode:id,code,sac,rate'), $request->user())
            ->orderByDesc('created_at')
            ->get();

        $outTax = '0.00';
        $inItc = '0.00';
        foreach ($rows as $r) {
            $tax = bcadd(bcadd((string) $r->cgst, (string) $r->sgst, 2), (string) $r->igst, 2);
            if ($r->source_type === 'invoice') {
                $outTax = bcadd($outTax, $tax, 2);
            } elseif ($r->source_type === 'purchase_invoice' && $r->itc_eligible) {
                $inItc = bcadd($inItc, $tax, 2);
            }
        }

        return response()->json([
            'data' => [
                'transactions' => $rows,
                'output_tax_total' => $outTax,
                'eligible_itc_total' => $inItc,
                'net_gst_payable' => bcsub($outTax, $inItc, 2),
            ],
        ]);
    }

    public function gstr1Working(Request $request): JsonResponse
    {
        $rows = $this->scopeCompany(TaxTransaction::where('source_type', 'invoice')->with('taxCode:id,code,sac,rate'), $request->user())->get();
        return response()->json(['data' => $rows]);
    }

    public function gstr3bWorking(): JsonResponse
    {
        return $this->gstRegister(request());
    }

    public function gstExport(): JsonResponse
    {
        return $this->gstRegister(request());
    }

    public function destroyInvoice(Request $request, Invoice $invoice): JsonResponse
    {
        $this->ensureSameTenant($invoice, $request->user());
        if ($invoice->status === 'posted' || $invoice->journal_entry_id) {
            throw ValidationException::withMessages([
                'invoice' => ['Posted invoices are locked in the General Ledger. Use a Credit Note to reverse.'],
            ]);
        }
        $before = $invoice->toArray();
        $invoice->items()->delete();
        $invoice->delete();
        $this->auditService->log('invoice.delete', 'invoice', $invoice->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }

    public function destroyPurchaseInvoice(Request $request, PurchaseInvoice $purchaseInvoice): JsonResponse
    {
        $this->ensureSameTenant($purchaseInvoice, $request->user());
        if ($purchaseInvoice->status === 'posted' || $purchaseInvoice->journal_entry_id) {
            throw ValidationException::withMessages([
                'purchase_invoice' => ['Posted purchase invoices are locked in the General Ledger. Use a Debit Note to reverse.'],
            ]);
        }
        $before = $purchaseInvoice->toArray();
        $purchaseInvoice->items()->delete();
        $purchaseInvoice->delete();
        $this->auditService->log('purchase_invoice.delete', 'purchase_invoice', $purchaseInvoice->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }
}
