<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\CustomerStoreRequest;
use App\Http\Requests\CustomerUpdateRequest;
use App\Http\Requests\TravellerRequest;
use App\Models\Booking;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\Receipt;
use App\Models\Refund;
use App\Models\Consent;
use App\Models\Customer;
use App\Models\CustomerDocument;
use App\Models\Traveller;
use App\Models\User;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\CommunicationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class CustomerController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly CommunicationService $commService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(Customer::query(), $user);

        // BR-011: B2C Customer can only access own record
        if ($user->hasRole('b2c_customer')) {
            $query->where('user_id', $user->id);
        }

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('customer_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        $sortBy = in_array($request->input('sort_by'), ['customer_code', 'name', 'status', 'created_at'], true)
            ? $request->input('sort_by')
            : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';

        $paginated = $query->orderBy($sortBy, $sortDir)->paginate($perPage);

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

    public function store(CustomerStoreRequest $request): JsonResponse
    {
        $company = Company::active();
        $data = $request->validated();

        if (Customer::withTrashed()->where('company_id', $company->id)->where('customer_code', $data['customer_code'])->exists()) {
            throw ValidationException::withMessages(['customer_code' => ['Customer code already exists.']]);
        }

        $customer = Customer::create([
            'company_id' => $company->id,
            ...$data,
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
            'email' => !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null,
            'status' => 'active',
        ]);

        $this->auditService->log('customer.create', 'customer', $customer->id, null, $customer->toArray());

        return response()->json(['data' => $customer], 201);
    }

    public function show(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        return response()->json(['data' => $customer]);
    }

    public function update(CustomerUpdateRequest $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $data = $request->validated();
        $before = $customer->toArray();

        if (isset($data['mobile'])) {
            $data['mobile'] = $this->authService->normalizeMobile($data['mobile']);
        }
        if (array_key_exists('email', $data)) {
            $data['email'] = !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null;
        }

        $customer->update($data);
        $after = $customer->fresh()->toArray();
        $this->auditService->log('customer.update', 'customer', $customer->id, $before, $after);

        return response()->json(['data' => $after]);
    }

    public function destroy(Customer $customer): JsonResponse
    {
        $before = $customer->toArray();
        $customer->delete();
        $this->auditService->log('customer.delete', 'customer', $customer->id, $before, null);
        return response()->json(['data' => ['message' => 'Customer archived.']]);
    }

    public function travellers(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);

        $travellers = $customer->travellers()->orderBy('full_name')->get()->map(function (Traveller $t) {
            return [
                'id' => $t->id,
                'customer_id' => $t->customer_id,
                'full_name' => $t->full_name,
                'dob' => $t->dob?->format('Y-m-d'),
                'nationality' => $t->nationality,
                'document_ref_masked' => $t->maskedDocumentRef(),
                'document_expiry' => $t->document_expiry?->format('Y-m-d'),
            ];
        });

        return response()->json(['data' => $travellers]);
    }

    public function addTraveller(TravellerRequest $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $data = $request->validated();

        $traveller = Traveller::create([
            'company_id' => $customer->company_id,
            'customer_id' => $customer->id,
            ...$data,
        ]);

        // Never log plaintext document_ref in audit log
        $this->auditService->log('traveller.create', 'traveller', $traveller->id, null, [
            'customer_id' => $customer->id,
            'full_name' => $traveller->full_name,
            'document_ref_masked' => $traveller->maskedDocumentRef(),
        ]);

        return response()->json([
            'data' => [
                'id' => $traveller->id,
                'customer_id' => $traveller->customer_id,
                'full_name' => $traveller->full_name,
                'dob' => $traveller->dob?->format('Y-m-d'),
                'nationality' => $traveller->nationality,
                'document_ref_masked' => $traveller->maskedDocumentRef(),
                'document_expiry' => $traveller->document_expiry?->format('Y-m-d'),
            ],
        ], 201);
    }

    public function revealTravellerDocument(Request $request, Customer $customer, Traveller $traveller): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        if ($traveller->customer_id !== $customer->id) {
            throw new HttpException(404, 'Traveller not found for this customer.');
        }

        $this->auditService->log('traveller.document_reveal', 'traveller', $traveller->id, null, [
            'customer_id' => $customer->id,
            'revealed_by' => $request->user()->id,
        ]);

        return response()->json([
            'data' => [
                'traveller_id' => $traveller->id,
                'document_ref' => $traveller->document_ref,
            ],
        ]);
    }

    public function documents(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $docs = $customer->documents()->with('file:id,file_name,mime_type,size')->orderByDesc('created_at')->get();
        return response()->json(['data' => $docs]);
    }

    public function addDocument(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $validated = $request->validate([
            'file_id' => ['required', 'uuid', 'exists:files,id'],
            'type' => ['required', 'string', 'max:60'],
            'expiry' => ['nullable', 'date'],
            'access_metadata' => ['nullable', 'array'],
        ]);

        $doc = CustomerDocument::create([
            'company_id' => $customer->company_id,
            'customer_id' => $customer->id,
            ...$validated,
        ]);

        $this->auditService->log('customer.document_add', 'customer_document', $doc->id, null, $doc->toArray());

        return response()->json(['data' => $doc->load('file:id,file_name,mime_type,size')], 201);
    }

    public function consents(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $consents = Consent::where('subject_type', 'customer')
            ->where('subject_id', $customer->id)
            ->orderByDesc('captured_at')
            ->get();
        return response()->json(['data' => $consents]);
    }

    public function addConsent(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $validated = $request->validate([
            'channel' => ['required', 'in:whatsapp,email,sms,voice'],
            'purpose' => ['required', 'string', 'max:100'],
            'status' => ['required', 'in:granted,revoked'],
            'source' => ['required', 'string', 'max:80'],
            'captured_at' => ['nullable', 'date'],
        ]);

        $consent = Consent::create([
            'company_id' => $customer->company_id,
            'subject_type' => 'customer',
            'subject_id' => $customer->id,
            'channel' => $validated['channel'],
            'purpose' => $validated['purpose'],
            'opt_in' => $validated['status'] === 'granted',
            'status' => $validated['status'],
            'source' => $validated['source'],
            'captured_at' => $validated['captured_at'] ?? now(),
        ]);

        $this->auditService->log('customer.consent_capture', 'consent', $consent->id, null, $consent->toArray());

        return response()->json(['data' => $consent], 201);
    }

    public function history(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);

        $enquiries = Lead::where('company_id', $customer->company_id)
            ->where(function ($q) use ($customer) {
                $q->where('customer_id', $customer->id);
                if ($customer->mobile) {
                    $q->orWhere('mobile', $customer->mobile);
                }
            })
            ->orderByDesc('created_at')
            ->get(['id', 'lead_no', 'status', 'destination_name', 'travel_start', 'created_at']);

        $quotations = Quotation::where('company_id', $customer->company_id)
            ->where('customer_id', $customer->id)
            ->orderByDesc('created_at')
            ->get(['id', 'quotation_no', 'revision_no', 'status', 'grand_total', 'valid_until', 'created_at']);

        $bookings = Booking::where('company_id', $customer->company_id)
            ->where('customer_id', $customer->id)
            ->orderByDesc('created_at')
            ->get(['id', 'booking_no', 'booking_date', 'travel_start', 'total', 'financial_status', 'operations_status', 'created_at']);

        $invoices = Invoice::where('company_id', $customer->company_id)
            ->where('customer_id', $customer->id)
            ->orderByDesc('invoice_date')
            ->get(['id', 'invoice_no', 'invoice_type', 'invoice_date', 'grand_total', 'status']);

        return response()->json([
            'data' => [
                'customer_id' => $customer->id,
                'enquiries' => $enquiries,
                'quotations' => $quotations,
                'bookings' => $bookings,
                'invoices' => $invoices,
            ],
        ]);
    }

    public function sendMessage(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);
        $validated = $request->validate([
            'channel' => ['required', 'in:whatsapp,email,sms'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        $recipient = $validated['channel'] === 'email' ? ($customer->email ?? $customer->mobile) : ($customer->mobile ?? $customer->email);
        $msg = $this->commService->dispatchMessage([
            'recipient' => (string) $recipient,
            'channel' => $validated['channel'],
            'body' => $validated['message'],
            'related_type' => 'customer',
            'related_id' => $customer->id,
        ], $request->user());

        return response()->json([
            'data' => $msg,
        ]);
    }

    public function ledger(Request $request, Customer $customer): JsonResponse
    {
        $this->authorizeCustomerAccess($request->user(), $customer);

        $invoices = Invoice::where('customer_id', $customer->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $receipts = Receipt::where('party_type', 'customer')->where('party_id', $customer->id)->orderBy('receipt_date')->get();
        $notes = CreditDebitNote::where('party_type', 'customer')->where('party_id', $customer->id)->orderBy('note_date')->get();
        $refunds = Refund::where('party_type', 'customer')->where('party_id', $customer->id)->where('status', 'approved')->get();

        $debits = bcadd(
            number_format((float) $invoices->sum('grand_total'), 2, '.', ''),
            number_format((float) $refunds->sum('amount'), 2, '.', ''),
            2
        );
        $credits = bcadd(
            number_format((float) $receipts->sum('amount'), 2, '.', ''),
            number_format((float) $notes->where('note_type', 'credit_note')->sum('total'), 2, '.', ''),
            2
        );

        return response()->json([
            'data' => [
                'customer_id' => $customer->id,
                'customer_code' => $customer->customer_code,
                'currency_code' => 'INR',
                'opening_balance' => '0.00',
                'invoices' => $invoices,
                'receipts' => $receipts,
                'credit_debit_notes' => $notes,
                'refunds' => $refunds,
                'closing_balance' => bcsub($debits, $credits, 2),
            ],
        ]);
    }

    private function authorizeCustomerAccess(User $user, Customer $customer): void
    {
        $this->ensureSameTenant($customer, $user);
        if ($user->hasRole('b2c_customer') && $customer->user_id !== $user->id) {
            throw new HttpException(403, 'Forbidden: customers can only access their own records.');
        }
    }
}
