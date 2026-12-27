<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingAmendment;
use App\Models\BookingService;
use App\Models\BookingStatusHistory;
use App\Models\Company;
use App\Models\Customer;
use App\Models\CustomerDocument;
use App\Models\CustomerUserLink;
use App\Models\Feedback;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\PaymentSession;
use App\Models\Quotation;
use App\Models\QuotationEvent;
use App\Models\Receipt;
use App\Models\Role;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Models\Traveller;
use App\Models\User;
use App\Models\Voucher;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\FileService;
use App\Services\NumberingService;
use App\Services\PaymentGatewayService;
use App\Services\QuotationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class B2cPortalController extends Controller
{
    public function __construct(
        private readonly NumberingService $numberingService,
        private readonly PaymentGatewayService $gatewayService,
        private readonly FileService $fileService,
        private readonly AuthService $authService,
        private readonly AuditService $auditService,
        private readonly QuotationService $quotationService
    ) {}

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'mobile' => ['required', 'string', 'regex:/^[0-9]{10,15}$/', 'unique:users,mobile'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $company = Company::active();
        $role = Role::where('company_id', $company->id)->where('slug', 'b2c_customer')->first()
            ?? Role::where('slug', 'b2c_customer')->firstOrFail();

        [$user, $customer] = DB::transaction(function () use ($data, $company, $role) {
            $user = User::create([
                'company_id' => $company->id,
                'name' => $data['name'],
                'email' => strtolower($data['email']),
                'mobile' => $data['mobile'],
                'password_hash' => Hash::make($data['password']),
                'status' => 'active',
            ]);
            $user->roles()->attach($role->id);

            $customer = Customer::create([
                'company_id' => $company->id,
                'customer_code' => 'CUST-' . strtoupper(Str::random(6)),
                'name' => $data['name'],
                'mobile' => $data['mobile'],
                'email' => strtolower($data['email']),
                'user_id' => $user->id,
                'status' => 'active',
            ]);

            CustomerUserLink::create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'customer_id' => $customer->id,
            ]);

            return [$user, $customer];
        });

        $tokens = $this->authService->login($data['email'], $data['password'], (string) $request->ip(), $request->userAgent());
        return response()->json([
            'data' => [
                ...$tokens,
                'customer_id' => $customer->id,
            ],
        ], 201);
    }

    private function resolveCustomer(User $user): Customer
    {
        $link = CustomerUserLink::where('user_id', $user->id)->first();
        if ($link) {
            return Customer::findOrFail($link->customer_id);
        }
        $cust = Customer::where('user_id', $user->id)->first();
        if (!$cust) {
            throw new HttpException(403, 'Forbidden: no customer profile linked to this account.');
        }
        return $cust;
    }

    public function dashboard(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        return response()->json([
            'data' => [
                'customer' => [
                    'id' => $c->id,
                    'customer_code' => $c->customer_code,
                    'name' => $c->name,
                    'email' => $c->email,
                    'mobile' => $c->mobile,
                ],
                'enquiries_count' => Lead::where('customer_id', $c->id)->count(),
                'quotations_count' => Quotation::where('customer_id', $c->id)->count(),
                'bookings_count' => Booking::where('customer_id', $c->id)->count(),
                'paid_total' => number_format((float) Receipt::where('party_type', 'customer')->where('party_id', $c->id)->sum('amount'), 2, '.', ''),
                'open_tickets_count' => SupportTicket::where('requester_type', 'customer')->where('requester_id', $c->id)->where('status', '!=', 'closed')->count(),
            ],
        ]);
    }

    public function profile(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $travellers = Traveller::where('customer_id', $c->id)->get()->map(fn (Traveller $t) => [
            'id' => $t->id,
            'full_name' => $t->full_name,
            'dob' => $t->dob?->toDateString(),
            'nationality' => $t->nationality,
            'masked_document_ref' => $t->document_ref ? 'XXXX-' . substr((string) $t->document_ref, -4) : null,
            'document_expiry' => $t->document_expiry?->toDateString(),
        ]);

        return response()->json([
            'data' => [
                'customer' => $c->only(['id', 'customer_code', 'name', 'email', 'mobile', 'city', 'state']),
                'travellers' => $travellers,
            ],
        ]);
    }

    public function storeTraveller(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $data = $request->validate([
            'full_name' => ['required', 'string', 'max:120'],
            'dob' => ['nullable', 'date'],
            'nationality' => ['nullable', 'string', 'max:60'],
            'document_ref' => ['nullable', 'string', 'max:60'],
            'document_expiry' => ['nullable', 'date'],
        ]);

        $t = Traveller::create([
            'company_id' => $c->company_id,
            'customer_id' => $c->id,
            'full_name' => $data['full_name'],
            'dob' => $data['dob'] ?? null,
            'nationality' => $data['nationality'] ?? 'Indian',
            'document_ref' => $data['document_ref'] ?? null,
            'document_expiry' => $data['document_expiry'] ?? null,
        ]);

        return response()->json(['data' => ['id' => $t->id, 'full_name' => $t->full_name]], 201);
    }

    public function enquiries(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        return response()->json(['data' => Lead::where('customer_id', $c->id)->orderByDesc('created_at')->get()]);
    }

    public function storeEnquiry(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $data = $request->validate([
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['required', 'integer', 'min:1'],
            'children' => ['sometimes', 'integer', 'min:0'],
            'special_requirements' => ['nullable', 'string', 'max:1000'],
        ]);

        $lead = Lead::create([
            'company_id' => $c->company_id,
            'lead_no' => $this->numberingService->nextNumber($c->company_id, 'lead'),
            'lead_type' => 'B2C',
            'customer_id' => $c->id,
            'contact_name' => $c->name,
            'mobile' => $c->mobile,
            'email' => $c->email,
            'travel_start' => $data['travel_start'] ?? null,
            'travel_end' => $data['travel_end'] ?? null,
            'adults' => $data['adults'],
            'children' => $data['children'] ?? 0,
            'special_requirements' => $data['special_requirements'] ?? null,
            'status' => 'new',
            'version' => 1,
        ]);

        return response()->json(['data' => $lead], 201);
    }

    public function quotations(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $rows = Quotation::with(['items', 'days'])->where('customer_id', $c->id)->orderByDesc('created_at')->get()->map(fn (Quotation $q) => [
            'id' => $q->id,
            'quotation_no' => $q->quotation_no,
            'revision_no' => $q->revision_no,
            'title' => $q->title,
            'destinations_route' => $q->destinations_route,
            'currency' => $q->currency,
            'selected_option' => $q->selected_option,
            'early_bird_offer' => $q->early_bird_offer,
            'issue_date' => $q->issue_date?->toDateString(),
            'valid_until' => $q->valid_until?->toDateString(),
            'travel_start' => $q->travel_start?->toDateString(),
            'travel_end' => $q->travel_end?->toDateString(),
            'status' => $q->status,
            'grand_total' => $q->grand_total,
            'terms' => $q->terms,
            'inclusions' => $q->inclusions,
            'exclusions' => $q->exclusions,
            'cancellation_policy' => $q->cancellation_policy,
            'days' => $q->days->map(fn ($d) => [
                'day_no' => $d->day_no,
                'day_date' => $d->day_date?->toDateString(),
                'destination_name' => $d->destination_name,
                'title' => $d->title,
                'description' => $d->description,
            ])->values()->all(),
            'items' => $q->items->map(fn ($it) => [
                'id' => $it->id,
                'day_no' => $it->day_no,
                'hotel_option' => $it->hotel_option,
                'service_type' => $it->service_type,
                'description' => $it->description,
                'qty' => $it->qty,
                'total' => $it->total,
                'meal_plan' => $it->meal_plan,
                'room_type' => $it->room_type,
                'star_rating' => $it->star_rating,
                'check_in' => $it->check_in?->toDateString(),
                'check_out' => $it->check_out?->toDateString(),
                'notes' => $it->notes,
            ])->values()->all(),
        ]);

        return response()->json(['data' => $rows]);
    }

    public function acceptQuotation(Request $request, Quotation $quotation): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        if ($quotation->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden: quotation does not belong to you.');
        }
        if ($quotation->valid_until && Carbon::parse($quotation->valid_until)->lt(Carbon::now('Asia/Kolkata')->startOfDay())) {
            throw ValidationException::withMessages(['valid_until' => ['Quotation has expired.']]);
        }
        if (!in_array($quotation->status, ['sent', 'viewed', 'approved'], true)) {
            throw ValidationException::withMessages(['status' => ['Quotation cannot be accepted in current status.']]);
        }

        $quotation->update([
            'status' => 'accepted',
            'accepted_at' => now(),
            'accepted_revision' => $quotation->revision_no,
        ]);
        QuotationEvent::create([
            'quotation_id' => $quotation->id,
            'event_type' => 'accepted',
            'actor_id' => $request->user()->id,
            'metadata' => ['portal' => 'b2c_customer'],
            'occurred_at' => now(),
        ]);

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function requestQuotationRevision(Request $request, Quotation $quotation): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        if ($quotation->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden.');
        }
        $data = $request->validate(['comments' => ['required', 'string', 'min:3', 'max:500']]);
        $quotation->update(['status' => 'revision_requested']);
        QuotationEvent::create([
            'quotation_id' => $quotation->id,
            'event_type' => 'revision_requested',
            'actor_id' => $request->user()->id,
            'metadata' => ['comments' => $data['comments'], 'portal' => 'b2c_customer'],
            'occurred_at' => now(),
        ]);

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function bookings(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $rows = Booking::with(['services', 'amendments'])->where('customer_id', $c->id)->orderByDesc('created_at')->get()->map(fn (Booking $b) => [
            'id' => $b->id,
            'booking_no' => $b->booking_no,
            'booking_date' => $b->booking_date?->toDateString(),
            'travel_start' => $b->travel_start?->toDateString(),
            'travel_end' => $b->travel_end?->toDateString(),
            'total' => $b->total,
            'advance_received' => $b->advance_received,
            'balance' => $b->balance,
            'financial_status' => $b->financial_status,
            'operations_status' => $b->operations_status,
            'amendments' => $b->amendments->map(fn (BookingAmendment $a) => [
                'id' => $a->id,
                'amendment_no' => $a->amendment_no,
                'reason' => $a->reason,
                'status' => $a->status,
                'created_at' => $a->created_at?->toIso8601String(),
            ])->values(),
        ]);
        return response()->json(['data' => $rows]);
    }

    public function storeBookingFromQuotation(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $data = $request->validate(['quotation_id' => ['required', 'uuid', 'exists:quotations,id']]);
        $quotation = Quotation::with('items')->findOrFail($data['quotation_id']);
        if ($quotation->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden.');
        }
        if ($quotation->status !== 'accepted') {
            throw ValidationException::withMessages(['quotation_id' => ['Only accepted quotations can be booked.']]);
        }

        if (Booking::where('quotation_id', $quotation->id)->where('accepted_revision', $quotation->revision_no)->exists()) {
            throw new HttpException(409, 'A booking already exists for this accepted quotation revision.');
        }

        $companyId = $c->company_id;
        $booking = DB::transaction(function () use ($quotation, $c, $companyId, $request) {
            $bk = Booking::create([
                'company_id' => $companyId,
                'booking_no' => $this->numberingService->nextNumber($companyId, 'booking'),
                'booking_type' => 'b2c',
                'lead_id' => $quotation->lead_id,
                'quotation_id' => $quotation->id,
                'accepted_revision' => $quotation->revision_no,
                'customer_id' => $c->id,
                'booking_date' => now('Asia/Kolkata')->toDateString(),
                'travel_start' => $quotation->travel_start,
                'travel_end' => $quotation->travel_end,
                'selling_value' => $quotation->taxable_total,
                'discount' => $quotation->discount_total,
                'tax' => $quotation->tax_total,
                'total' => $quotation->grand_total,
                'advance_required' => $quotation->grand_total,
                'advance_received' => '0.00',
                'balance' => $quotation->grand_total,
                'financial_status' => 'awaiting_advance',
                'operations_status' => 'pending',
                'version' => 1,
            ]);
            foreach ($this->quotationService->selectedItemsForBooking($quotation) as $it) {
                BookingService::create([
                    'booking_id' => $bk->id,
                    'service_type' => $it->service_type,
                    'description' => $it->description,
                    'cost' => $it->cost_snapshot,
                    'selling_value' => $it->total,
                ]);
            }
            BookingStatusHistory::create([
                'booking_id' => $bk->id,
                'status_type' => 'operations',
                'from_status' => null,
                'to_status' => 'pending',
                'actor_id' => $request->user()->id,
                'remarks' => 'Created from B2C Portal',
                'occurred_at' => now(),
            ]);
            return $bk;
        });

        return response()->json(['data' => $booking], 201);
    }

    public function requestAmendment(Request $request, Booking $booking): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        if ($booking->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden.');
        }

        $data = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:500'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
        ]);

        $nextNo = (int) BookingAmendment::where('booking_id', $booking->id)->max('amendment_no') + 1;
        $amendment = BookingAmendment::create([
            'booking_id' => $booking->id,
            'amendment_no' => $nextNo,
            'reason' => $data['reason'],
            'old_values' => ['travel_start' => $booking->travel_start, 'travel_end' => $booking->travel_end],
            'new_values' => ['travel_start' => $data['travel_start'] ?? $booking->travel_start, 'travel_end' => $data['travel_end'] ?? $booking->travel_end],
            'amount_delta' => '0.00',
            'approval_status' => 'pending',
            'requested_by' => $request->user()->id,
        ]);

        return response()->json(['data' => $amendment], 201);
    }

    private function paymentSimulationEnabled(): bool
    {
        return !app()->isProduction()
            && config('services.payment_gateway.test_mode')
            && (string) config('services.webhook.secret') !== '';
    }

    public function payments(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        return response()->json([
            'data' => [
                'test_mode' => $this->paymentSimulationEnabled(),
                'sessions' => PaymentSession::where('customer_id', $c->id)->orderByDesc('created_at')->get(),
                'receipts' => Receipt::where('party_type', 'customer')->where('party_id', $c->id)->orderByDesc('receipt_date')->get(),
            ],
        ]);
    }

    public function createPaymentSession(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $data = $request->validate([
            'booking_id' => ['required', 'uuid', 'exists:bookings,id'],
            'invoice_id' => ['nullable', 'uuid', 'exists:invoices,id'],
            'amount' => ['required', 'numeric', 'min:1'],
        ]);

        $booking = Booking::findOrFail($data['booking_id']);
        if ($booking->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden: booking belongs to another customer.');
        }

        $outstanding = number_format((float) $booking->balance, 2, '.', '');
        $requestedAmount = number_format((float) $data['amount'], 2, '.', '');
        if (bccomp($outstanding, '0.00', 2) <= 0) {
            throw ValidationException::withMessages([
                'amount' => ['This booking has no remaining balance to pay.'],
            ]);
        }
        if (bccomp($requestedAmount, $outstanding, 2) > 0) {
            throw ValidationException::withMessages([
                'amount' => ["Amount cannot exceed the outstanding booking balance of ₹{$outstanding}."],
            ]);
        }

        $session = $this->gatewayService->createHostedSession([
            'company_id' => $c->company_id,
            'customer_id' => $c->id,
            'booking_id' => $booking->id,
            'invoice_id' => $data['invoice_id'] ?? null,
            'amount' => $data['amount'],
        ]);

        return response()->json(['data' => $session], 201);
    }

    public function cancelPaymentSession(Request $request, PaymentSession $session): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        if ($session->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden: payment session belongs to another customer.');
        }
        if (!in_array($session->status, ['initiated', 'pending'], true)) {
            throw ValidationException::withMessages(['status' => ['Only pending checkout sessions can be cancelled.']]);
        }

        $session->update(['status' => 'cancelled']);
        $this->auditService->log('payment_session.cancelled', 'payment_session', $session->id, null, [
            'customer_id' => $c->id,
            'order_ref' => $session->order_ref,
        ]);

        return response()->json(['data' => $session->fresh()]);
    }

    public function simulateTestPaymentSession(Request $request, PaymentSession $session): JsonResponse
    {
        if (!$this->paymentSimulationEnabled()) {
            throw new HttpException(403, 'Payment gateway test mode is unavailable.');
        }

        $c = $this->resolveCustomer($request->user());
        if ($session->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden: payment session belongs to another customer.');
        }
        if (!in_array($session->status, ['initiated', 'pending'], true)) {
            throw ValidationException::withMessages(['status' => ['Only pending checkout sessions can be completed in test mode.']]);
        }

        $data = $request->validate([
            'status' => ['required', 'in:successful,failed'],
        ]);

        $payload = [
            'order_ref' => $session->order_ref,
            'provider_ref' => 'TESTPAY-' . strtoupper(\Illuminate\Support\Str::random(10)),
            'amount' => (float) $session->amount,
            'currency' => $session->currency,
            'status' => $data['status'],
        ];
        $secret = (string) config('services.webhook.secret');
        $result = $this->gatewayService->handleWebhook(
            $session->provider ?: 'razorpay_hosted',
            $secret,
            $payload,
            json_encode($payload) ?: '{}'
        );

        return response()->json([
            'data' => [
                'session' => $session->fresh(),
                'webhook_result' => $result,
            ],
        ]);
    }

    public function paymentWebhook(Request $request, string $provider): JsonResponse
    {
        $data = $request->validate([
            'order_ref' => ['required', 'string', 'max:60'],
            'provider_ref' => ['required', 'string', 'max:120'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'currency' => ['required', 'string', 'size:3'],
            'status' => ['required', 'in:successful,failed'],
        ]);

        $result = $this->gatewayService->handleWebhook(
            $provider,
            (string) $request->header('X-Webhook-Secret', ''),
            $data,
            (string) $request->getContent()
        );

        return response()->json(['data' => $result]);
    }

    public function documents(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $docs = [];
        foreach (CustomerDocument::with('file')->where('customer_id', $c->id)->get() as $cd) {
            if ($cd->file) {
                $docs[] = [
                    'id' => $cd->id,
                    'category' => $cd->type,
                    'name' => $cd->file->file_name,
                    'download_url' => $this->fileService->signedDownloadUrl($cd->file, 300),
                ];
            }
        }
        $bookingIds = Booking::where('customer_id', $c->id)->pluck('id');
        foreach (Voucher::with('file')->whereIn('booking_id', $bookingIds)->get() as $v) {
            if ($v->file) {
                $docs[] = [
                    'id' => $v->id,
                    'category' => 'voucher',
                    'name' => $v->voucher_no,
                    'download_url' => $this->fileService->signedDownloadUrl($v->file, 300),
                ];
            }
        }

        return response()->json(['data' => $docs]);
    }

    public function supportTickets(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        return response()->json([
            'data' => SupportTicket::with('messages')->where('requester_type', 'customer')->where('requester_id', $c->id)->orderByDesc('created_at')->get(),
        ]);
    }

    public function storeSupportTicket(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $data = $request->validate([
            'subject' => ['required', 'string', 'min:3', 'max:200'],
            'category' => ['required', 'in:booking,billing,document,technical,general'],
            'message' => ['required', 'string', 'min:3', 'max:2000'],
        ]);

        $t = SupportTicket::create([
            'company_id' => $c->company_id,
            'ticket_no' => 'TKT-' . strtoupper(Str::random(8)),
            'requester_type' => 'customer',
            'requester_id' => $c->id,
            'subject' => $data['subject'],
            'category' => $data['category'],
            'status' => 'open',
        ]);
        SupportTicketMessage::create([
            'ticket_id' => $t->id,
            'sender_type' => 'customer',
            'sender_id' => $c->id,
            'body' => $data['message'],
        ]);

        return response()->json(['data' => $t->fresh('messages')], 201);
    }

    public function replySupportTicket(Request $request, SupportTicket $ticket): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        if ($ticket->requester_type !== 'customer' || $ticket->requester_id !== $c->id) {
            throw new HttpException(403, 'Forbidden.');
        }
        $data = $request->validate(['body' => ['required', 'string', 'min:1', 'max:2000']]);
        SupportTicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_type' => 'customer',
            'sender_id' => $c->id,
            'body' => $data['body'],
        ]);
        return response()->json(['data' => $ticket->fresh('messages')], 201);
    }

    public function feedback(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        return response()->json(['data' => Feedback::where('customer_id', $c->id)->orderByDesc('created_at')->get()]);
    }

    public function storeFeedback(Request $request): JsonResponse
    {
        $c = $this->resolveCustomer($request->user());
        $data = $request->validate([
            'booking_id' => ['required', 'uuid', 'exists:bookings,id'],
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        $booking = Booking::findOrFail($data['booking_id']);
        if ($booking->customer_id !== $c->id) {
            throw new HttpException(403, 'Forbidden.');
        }

        $fb = Feedback::create([
            'company_id' => $c->company_id,
            'booking_id' => $booking->id,
            'customer_id' => $c->id,
            'rating' => $data['rating'],
            'comment' => $data['comment'] ?? null,
        ]);

        return response()->json(['data' => $fb], 201);
    }
}
