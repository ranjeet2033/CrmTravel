<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Company;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\PurchaseInvoice;
use App\Models\PurchaseInvoiceItem;
use App\Models\TaxCode;
use App\Models\TaxTransaction;
use App\Services\AccountingService;
use App\Services\AuditService;
use App\Services\GstService;
use App\Services\NumberingService;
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
        private readonly AuditService $auditService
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

    // Sales Invoices (ACC-010)
    public function invoices(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $paginated = $this->scopeCompany(
            Invoice::with(['customer:id,name', 'agent:id,trading_name', 'booking:id,booking_no', 'items']),
            $request->user()
        )
            ->orderByDesc('invoice_date')
            ->orderByDesc('created_at')
            ->paginate($perPage);

        return response()->json([
            'data' => $paginated->items(),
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
            'invoice_type' => ['sometimes', 'in:tax_invoice,bill_of_supply,credit_note'],
            'invoice_date' => ['required', 'date'],
            'customer_id' => ['nullable', 'uuid', 'exists:customers,id', 'required_without:agent_id'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id', 'required_without:customer_id'],
            'booking_id' => ['nullable', 'uuid', 'exists:bookings,id'],
            'place_of_supply' => ['required', 'string', 'regex:/^\d{2}$/'],
            'due_date' => ['nullable', 'date', 'after_or_equal:invoice_date'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.qty' => ['required', 'numeric', 'min:0.01'],
            'items.*.rate' => ['required', 'numeric', 'min:0'],
            'items.*.tax_code_id' => ['required', 'uuid', 'exists:tax_codes,id'],
        ]);

        $company = Company::active();
        $companyState = $company->state_code ?? '27';

        $invoice = DB::transaction(function () use ($data, $company, $companyState) {
            $inv = Invoice::create([
                'company_id' => $company->id,
                'invoice_type' => $data['invoice_type'] ?? 'tax_invoice',
                'invoice_date' => $data['invoice_date'],
                'customer_id' => $data['customer_id'] ?? null,
                'agent_id' => $data['agent_id'] ?? null,
                'booking_id' => $data['booking_id'] ?? null,
                'place_of_supply' => $data['place_of_supply'],
                'due_date' => $data['due_date'] ?? $data['invoice_date'],
                'status' => 'draft',
            ]);

            $taxableTotal = '0.00';
            $taxTotal = '0.00';
            $grandTotal = '0.00';

            foreach ($data['items'] as $item) {
                $tc = TaxCode::findOrFail($item['tax_code_id']);
                $this->gstService->assertEffectiveOn($tc, $data['invoice_date']);

                $taxable = $this->gstService->round2(bcmul((string) $item['qty'], (string) $item['rate'], 4));
                $comp = $this->gstService->computeComponents($tc, $companyState, $data['place_of_supply'], $taxable);

                InvoiceItem::create([
                    'invoice_id' => $inv->id,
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
                ]);

                $taxableTotal = bcadd($taxableTotal, $taxable, 2);
                $taxTotal = bcadd($taxTotal, $comp['tax_total'], 2);
                $grandTotal = bcadd($grandTotal, $comp['line_total'], 2);
            }

            $inv->update([
                'taxable_total' => $taxableTotal,
                'tax_total' => $taxTotal,
                'grand_total' => $grandTotal,
            ]);

            $this->auditService->log('invoice.create', 'invoice', $inv->id, null, $inv->fresh()->toArray());
            return $inv->fresh('items');
        });

        return response()->json(['data' => $invoice], 201);
    }

    public function validateInvoice(Request $request, Invoice $invoice): JsonResponse
    {
        $this->ensureSameTenant($invoice, $request->user());
        $errors = [];
        if ($invoice->items()->count() === 0) {
            $errors[] = 'Invoice has no line items.';
        }
        if (bccomp((string) $invoice->grand_total, '0.00', 2) <= 0) {
            $errors[] = 'Invoice grand total must be greater than zero.';
        }
        foreach ($invoice->items as $item) {
            $this->gstService->assertEffectiveOn($item->taxCode, $invoice->invoice_date->toDateString());
        }

        return response()->json([
            'data' => [
                'valid' => count($errors) === 0,
                'errors' => $errors,
            ],
        ]);
    }

    public function postInvoice(Request $request, Invoice $invoice): JsonResponse
    {
        $this->ensureSameTenant($invoice, $request->user());
        if ($invoice->status !== 'draft') {
            throw new HttpException(400, 'Only draft invoices can be posted.');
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

    public function invoicePdf(Invoice $invoice): JsonResponse
    {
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
            'attachment_id' => ['nullable', 'uuid', 'exists:files,id'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.description' => ['required', 'string', 'max:255'],
            'items.*.taxable_value' => ['required', 'numeric', 'min:0.01'],
            'items.*.tax_code_id' => ['required', 'uuid', 'exists:tax_codes,id'],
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

        $pi = DB::transaction(function () use ($data, $company, $companyState, $pos) {
            $pi = PurchaseInvoice::create([
                'company_id' => $company->id,
                'vendor_id' => $data['vendor_id'],
                'supplier_invoice_no' => $data['supplier_invoice_no'],
                'invoice_date' => $data['invoice_date'],
                'itc_status' => 'pending', // BR-014: never auto-eligible from GSTIN
                'status' => 'draft',
                'attachment_id' => $data['attachment_id'] ?? null,
            ]);

            $taxableTotal = '0.00';
            $taxTotal = '0.00';
            $grandTotal = '0.00';

            foreach ($data['items'] as $item) {
                $tc = TaxCode::findOrFail($item['tax_code_id']);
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
            $locked = PurchaseInvoice::with('items')->lockForUpdate()->findOrFail($purchaseInvoice->id);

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
}
