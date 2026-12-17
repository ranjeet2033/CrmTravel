<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Approval;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Payment;
use App\Models\PurchaseInvoice;
use App\Models\Vendor;
use App\Models\VendorBankChange;
use App\Models\VendorPerformance;
use App\Models\VendorRate;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\SettlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class VendorController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly SettlementService $settlementService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(Vendor::query(), $request->user());

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('vendor_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('gstin', 'like', "%{$search}%");
            });
        }

        if ($category = $request->string('category')->trim()->toString()) {
            $query->where('category', $category);
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        $sortBy = in_array($request->input('sort_by'), ['vendor_code', 'name', 'category', 'kyc_status', 'status', 'created_at'], true)
            ? $request->input('sort_by')
            : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';

        $paginated = $query->orderBy($sortBy, $sortDir)->paginate($perPage);

        return response()->json([
            'data' => $paginated->getCollection()->map(fn (Vendor $v) => $this->formatVendor($v)),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_code' => ['required', 'string', 'max:40'],
            'name' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:hotel,transport,airline,dmc,activity,guide'],
            'contact' => ['required', 'string', 'max:150'],
            'mobile' => ['required', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'address' => ['nullable', 'string', 'max:1000'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'pan' => ['nullable', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/'],
            'bank_ref' => ['nullable', 'string', 'max:60'],
            'ifsc' => ['nullable', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/'],
            'payment_terms' => ['nullable', 'string', 'max:120'],
        ]);

        $company = Company::active();
        if (Vendor::withTrashed()->where('company_id', $company->id)->where('vendor_code', $data['vendor_code'])->exists()) {
            throw ValidationException::withMessages(['vendor_code' => ['Vendor code already exists.']]);
        }
        if (!empty($data['gstin']) && Vendor::withTrashed()->where('gstin', $data['gstin'])->exists()) {
            throw ValidationException::withMessages(['gstin' => ['GSTIN already registered to another vendor.']]);
        }

        $vendor = Vendor::create([
            'company_id' => $company->id,
            ...$data,
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
            'email' => !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null,
            'kyc_status' => 'pending',
            'status' => 'active',
        ]);

        $this->auditService->log('vendor.create', 'vendor', $vendor->id, null, $this->formatVendor($vendor));

        return response()->json(['data' => $this->formatVendor($vendor)], 201);
    }

    public function show(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $vendor->load(['rates', 'bankChanges', 'performances']);
        return response()->json([
            'data' => [
                ...$this->formatVendor($vendor),
                'rates' => $vendor->rates,
                'bank_changes' => $vendor->bankChanges()->orderByDesc('created_at')->get(),
                'performances' => $vendor->performances()->orderByDesc('created_at')->get(),
            ],
        ]);
    }

    public function update(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:200'],
            'category' => ['sometimes', 'in:hotel,transport,airline,dmc,activity,guide'],
            'contact' => ['sometimes', 'string', 'max:150'],
            'mobile' => ['sometimes', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'address' => ['nullable', 'string', 'max:1000'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'pan' => ['nullable', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/'],
            'payment_terms' => ['nullable', 'string', 'max:120'],
            'status' => ['sometimes', 'in:active,inactive,blocked'],
        ]);

        if (!empty($data['gstin']) && $data['gstin'] !== $vendor->gstin) {
            if (Vendor::withTrashed()->where('gstin', $data['gstin'])->where('id', '!=', $vendor->id)->exists()) {
                throw ValidationException::withMessages(['gstin' => ['GSTIN already registered to another vendor.']]);
            }
        }

        $before = $this->formatVendor($vendor);
        if (isset($data['mobile'])) {
            $data['mobile'] = $this->authService->normalizeMobile($data['mobile']);
        }
        if (array_key_exists('email', $data)) {
            $data['email'] = !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null;
        }
        $vendor->update($data);
        $after = $this->formatVendor($vendor->fresh());
        $this->auditService->log('vendor.update', 'vendor', $vendor->id, $before, $after);

        return response()->json(['data' => $after]);
    }

    public function destroy(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $before = $this->formatVendor($vendor);
        $vendor->delete();
        $this->auditService->log('vendor.delete', 'vendor', $vendor->id, $before, null);
        return response()->json(['data' => ['message' => 'Vendor archived.']]);
    }

    public function verify(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $vendor->update(['kyc_status' => 'verified']);
        $this->auditService->log('vendor.verify', 'vendor', $vendor->id, null, ['kyc_status' => 'verified']);
        return response()->json(['data' => $this->formatVendor($vendor->fresh())]);
    }

    public function approve(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $vendor->update(['kyc_status' => 'approved', 'status' => 'active']);
        $this->auditService->log('vendor.approve', 'vendor', $vendor->id, null, ['kyc_status' => 'approved']);
        return response()->json(['data' => $this->formatVendor($vendor->fresh())]);
    }

    public function addRate(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'service' => ['required', 'string', 'max:120'],
            'rate' => ['required', 'numeric', 'min:0', 'max:999999999.99'],
            'effective_from' => ['required', 'date'],
            'effective_to' => ['nullable', 'date', 'after_or_equal:effective_from'],
        ]);

        $newFrom = $data['effective_from'];
        $newTo = $data['effective_to'] ?? '9999-12-31';

        // Overlap check per vendor + service
        $overlap = VendorRate::where('vendor_id', $vendor->id)
            ->where('service', $data['service'])
            ->where('effective_from', '<=', $newTo)
            ->where(function ($q) use ($newFrom) {
                $q->whereNull('effective_to')->orWhere('effective_to', '>=', $newFrom);
            })
            ->exists();

        if ($overlap) {
            throw ValidationException::withMessages([
                'effective_from' => ['Rate dates overlap with an existing rate for this vendor and service.'],
            ]);
        }

        $rate = VendorRate::create([
            'company_id' => $vendor->company_id,
            'vendor_id' => $vendor->id,
            ...$data,
        ]);

        $this->auditService->log('vendor.rate_create', 'vendor_rate', $rate->id, null, $rate->toArray());

        return response()->json(['data' => $rate], 201);
    }

    public function requestBankChange(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'new_bank_ref' => ['required', 'string', 'min:6', 'max:60'],
            'new_ifsc' => ['required', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/'],
        ]);

        $newMasked = strlen($data['new_bank_ref']) > 4
            ? str_repeat('•', strlen($data['new_bank_ref']) - 4) . substr($data['new_bank_ref'], -4)
            : '••••';

        $change = DB::transaction(function () use ($request, $vendor, $data, $newMasked) {
            $approval = Approval::create([
                'company_id' => $vendor->company_id,
                'entity_type' => 'vendor_bank_change',
                'entity_id' => $vendor->id,
                'requested_by' => $request->user()->id,
                'status' => 'pending',
                'remarks' => 'Vendor bank details change pending second-person verification',
            ]);

            $change = VendorBankChange::create([
                'company_id' => $vendor->company_id,
                'vendor_id' => $vendor->id,
                'old_bank_masked' => $vendor->maskedBankRef(),
                'new_bank_masked' => $newMasked,
                'new_bank_ref_encrypted' => $data['new_bank_ref'],
                'old_ifsc' => $vendor->ifsc,
                'new_ifsc' => $data['new_ifsc'],
                'requested_by' => $request->user()->id,
                'approval_id' => $approval->id,
                'status' => 'pending',
            ]);

            $this->auditService->log('vendor.bank_change_requested', 'vendor_bank_change', $change->id, [
                'old_bank_masked' => $change->old_bank_masked,
                'old_ifsc' => $change->old_ifsc,
            ], [
                'new_bank_masked' => $change->new_bank_masked,
                'new_ifsc' => $change->new_ifsc,
                'approval_id' => $approval->id,
            ]);

            return $change;
        });

        return response()->json(['data' => $change], 201);
    }

    public function verifyBankChange(Request $request, Vendor $vendor, VendorBankChange $bankChange): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        if ($bankChange->vendor_id !== $vendor->id || $bankChange->status !== 'pending') {
            throw new HttpException(400, 'Invalid or already processed bank change request.');
        }

        // Second-person verification rule
        if ($bankChange->requested_by === $request->user()->id) {
            throw new HttpException(403, 'Second-person verification required: requester cannot verify own bank change.');
        }

        DB::transaction(function () use ($request, $vendor, $bankChange) {
            $vendor->update([
                'bank_ref' => $bankChange->new_bank_ref_encrypted,
                'ifsc' => $bankChange->new_ifsc,
            ]);

            $bankChange->update([
                'verified_by' => $request->user()->id,
                'status' => 'approved',
            ]);

            if ($bankChange->approval_id) {
                Approval::where('id', $bankChange->approval_id)->update([
                    'approver_id' => $request->user()->id,
                    'status' => 'approved',
                    'decided_at' => now(),
                ]);
            }

            $this->auditService->log('vendor.bank_change_verified', 'vendor_bank_change', $bankChange->id, null, [
                'vendor_id' => $vendor->id,
                'verified_by' => $request->user()->id,
                'new_bank_masked' => $bankChange->new_bank_masked,
            ]);
        });

        return response()->json(['data' => $bankChange->fresh()]);
    }

    public function revealBank(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $this->auditService->log('vendor.bank_reveal', 'vendor', $vendor->id, null, [
            'revealed_by' => $request->user()->id,
        ]);

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->id,
                'bank_ref' => $vendor->bank_ref,
                'ifsc' => $vendor->ifsc,
            ],
        ]);
    }

    public function addPerformance(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'service_confirmations' => ['required', 'integer', 'min:0'],
            'incidents' => ['required', 'integer', 'min:0'],
            'rating' => ['required', 'numeric', 'min:1', 'max:5'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $perf = VendorPerformance::create([
            'company_id' => $vendor->company_id,
            'vendor_id' => $vendor->id,
            ...$data,
        ]);

        $this->auditService->log('vendor.performance_add', 'vendor_performance', $perf->id, null, $perf->toArray());

        return response()->json(['data' => $perf], 201);
    }

    public function ledger(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $bills = PurchaseInvoice::where('vendor_id', $vendor->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $payments = Payment::where('vendor_id', $vendor->id)->orderBy('payment_date')->get();
        $notes = CreditDebitNote::where('party_type', 'vendor')->where('party_id', $vendor->id)->orderBy('note_date')->get();

        $credits = number_format((float) $bills->sum('grand_total'), 2, '.', '');
        $debits = bcadd(
            number_format((float) $payments->sum('amount'), 2, '.', ''),
            number_format((float) $notes->where('note_type', 'debit_note')->sum('total'), 2, '.', ''),
            2
        );

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->id,
                'vendor_code' => $vendor->vendor_code,
                'currency_code' => 'INR',
                'opening_balance' => '0.00',
                'bills' => $bills,
                'payments' => $payments,
                'credit_debit_notes' => $notes,
                'closing_balance' => bcsub($credits, $debits, 2),
            ],
        ]);
    }

    public function statement(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $bills = PurchaseInvoice::where('vendor_id', $vendor->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $payments = Payment::where('vendor_id', $vendor->id)->orderBy('payment_date')->get();
        $lines = [];

        foreach ($bills as $b) {
            $lines[] = ['date' => $b->invoice_date->toDateString(), 'type' => 'Purchase Invoice', 'ref' => $b->supplier_invoice_no, 'debit' => '0.00', 'credit' => $b->grand_total];
        }
        foreach ($payments as $p) {
            $lines[] = ['date' => $p->payment_date->toDateString(), 'type' => 'Payment', 'ref' => $p->payment_no, 'debit' => $p->amount, 'credit' => '0.00'];
        }
        usort($lines, fn ($a, $b) => strcmp($a['date'], $b['date']));

        $outstanding = bcsub(
            number_format((float) $bills->sum('grand_total'), 2, '.', ''),
            number_format((float) $payments->sum('amount'), 2, '.', ''),
            2
        );

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->id,
                'vendor_name' => $vendor->name,
                'currency_code' => 'INR',
                'lines' => $lines,
                'outstanding' => $outstanding,
            ],
        ]);
    }

    public function recordPayment(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'payment_date' => ['required', 'date'],
            'booking_id' => ['nullable', 'uuid', 'exists:bookings,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'mode' => ['required', 'in:cash,bank_transfer,upi,cheque,card'],
            'bank_account_id' => ['nullable', 'uuid', 'exists:bank_accounts,id'],
            'reference' => ['nullable', 'string', 'max:100'],
            'is_approved_advance' => ['sometimes', 'boolean'],
            'allocations' => ['sometimes', 'array'],
            'allocations.*.purchase_invoice_id' => ['required_with:allocations', 'uuid', 'exists:purchase_invoices,id'],
            'allocations.*.amount' => ['required_with:allocations', 'numeric', 'min:0.01'],
        ]);
        $data['vendor_id'] = $vendor->id;

        $payment = $this->settlementService->createPayment($data, $request->user());
        return response()->json(['data' => $payment], 201);
    }

    private function formatVendor(Vendor $v): array
    {
        return [
            'id' => $v->id,
            'vendor_code' => $v->vendor_code,
            'name' => $v->name,
            'category' => $v->category,
            'contact' => $v->contact,
            'mobile' => $v->mobile,
            'email' => $v->email,
            'address' => $v->address,
            'gstin' => $v->gstin,
            'pan' => $v->pan,
            'bank_ref_masked' => $v->maskedBankRef(),
            'ifsc_masked' => $v->maskedIfsc(),
            'payment_terms' => $v->payment_terms,
            'kyc_status' => $v->kyc_status,
            'status' => $v->status,
            'created_at' => $v->created_at?->toIso8601String(),
        ];
    }
}
