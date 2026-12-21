<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\AgentDocument;
use App\Models\AgentRate;
use App\Models\AgentUserLink;
use App\Models\Booking;
use App\Models\BookingService;
use App\Models\BookingStatusHistory;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\QuotationEvent;
use App\Models\Receipt;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Models\User;
use App\Models\Voucher;
use App\Services\AuditService;
use App\Services\FileService;
use App\Services\NumberingService;
use App\Services\QuotationService;
use App\Services\SettlementService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class B2bPortalController extends Controller
{
    public function __construct(
        private readonly NumberingService $numberingService,
        private readonly SettlementService $settlementService,
        private readonly FileService $fileService,
        private readonly AuditService $auditService,
        private readonly QuotationService $quotationService
    ) {}

    public const UNLINKED_AGENT_MESSAGE = 'Your B2B agent account is not linked to an active travel agency. Please contact your administrator to complete account linking.';

    private function resolveAgent(User $user): Agent
    {
        $companyId = (string) $user->company_id;
        $links = $user->agentUserLinks()
            ->where('company_id', $companyId)
            ->with(['agent' => fn ($q) => $q->withTrashed()])
            ->orderByDesc('created_at')
            ->get();

        $activeAgent = $links
            ->map(fn (AgentUserLink $link) => $link->agent)
            ->first(fn (?Agent $agent) => $agent !== null
                && !$agent->trashed()
                && (string) $agent->company_id === $companyId
                && $agent->status === 'active');

        if (!$activeAgent) {
            throw new HttpException(403, self::UNLINKED_AGENT_MESSAGE);
        }

        return $activeAgent;
    }

    private function sanitizeQuotation(Quotation $q): array
    {
        return [
            'id' => $q->id,
            'quotation_no' => $q->quotation_no,
            'revision_no' => $q->revision_no,
            'lead_id' => $q->lead_id,
            'title' => $q->title,
            'destinations_route' => $q->destinations_route,
            'currency' => $q->currency,
            'selected_option' => $q->selected_option,
            'early_bird_offer' => $q->early_bird_offer,
            'issue_date' => $q->issue_date?->toDateString(),
            'valid_until' => $q->valid_until?->toDateString(),
            'status' => $q->status,
            'travel_start' => $q->travel_start?->toDateString(),
            'travel_end' => $q->travel_end?->toDateString(),
            'subtotal' => $q->subtotal,
            'discount_total' => $q->discount_total,
            'taxable_total' => $q->taxable_total,
            'tax_total' => $q->tax_total,
            'grand_total' => $q->grand_total,
            'terms' => $q->terms,
            'inclusions' => $q->inclusions,
            'exclusions' => $q->exclusions,
            'cancellation_policy' => $q->cancellation_policy,
            'accepted_at' => $q->accepted_at,
            'days' => $q->relationLoaded('days') ? $q->days->map(fn ($d) => [
                'day_no' => $d->day_no,
                'day_date' => $d->day_date?->toDateString(),
                'destination_name' => $d->destination_name,
                'title' => $d->title,
                'description' => $d->description,
            ])->values()->all() : [],
            'items' => $q->items->map(fn ($it) => [
                'id' => $it->id,
                'day_no' => $it->day_no,
                'hotel_option' => $it->hotel_option,
                'service_type' => $it->service_type,
                'description' => $it->description,
                'qty' => $it->qty,
                'unit_rate' => $it->unit_rate,
                'discount' => $it->discount,
                'taxable_value' => $it->taxable_value,
                'tax_amount' => $it->tax_amount,
                'total' => $it->total,
                'meal_plan' => $it->meal_plan,
                'room_type' => $it->room_type,
                'star_rating' => $it->star_rating,
                'check_in' => $it->check_in?->toDateString(),
                'check_out' => $it->check_out?->toDateString(),
                'notes' => $it->notes,
                // X-30: cost_snapshot, net_cost, markup_percent intentionally omitted
            ])->values()->all(),
        ];
    }

    private function sanitizeBooking(Booking $b): array
    {
        return [
            'id' => $b->id,
            'booking_no' => $b->booking_no,
            'quotation_id' => $b->quotation_id,
            'booking_date' => $b->booking_date?->toDateString(),
            'travel_start' => $b->travel_start?->toDateString(),
            'travel_end' => $b->travel_end?->toDateString(),
            'pax' => $b->pax,
            'selling_value' => $b->selling_value,
            'discount' => $b->discount,
            'tax' => $b->tax,
            'total' => $b->total,
            'advance_required' => $b->advance_required,
            'advance_received' => $b->advance_received,
            'balance' => $b->balance,
            'financial_status' => $b->financial_status,
            'operations_status' => $b->operations_status,
            'services' => $b->services->map(fn ($s) => [
                'id' => $s->id,
                'service_type' => $s->service_type,
                'description' => $s->description,
                'selling_value' => $s->selling_value,
                // X-30: internal supplier cost omitted
            ])->values()->all(),
        ];
    }

    public function dashboard(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $exposure = $this->settlementService->agentExposure($agent->id);

        return response()->json([
            'data' => [
                'agent' => [
                    'id' => $agent->id,
                    'agent_code' => $agent->agent_code,
                    'trading_name' => $agent->trading_name,
                    'credit_limit' => $agent->credit_limit,
                    'credit_days' => $agent->credit_days,
                    'kyc_status' => $agent->kyc_status,
                ],
                'enquiries_count' => Lead::where('agent_id', $agent->id)->count(),
                'pending_quotations_count' => Quotation::where('agent_id', $agent->id)->whereIn('status', ['sent', 'viewed', 'approved'])->count(),
                'bookings_count' => Booking::where('agent_id', $agent->id)->where('operations_status', '!=', 'cancelled')->count(),
                'open_invoices_count' => Invoice::where('agent_id', $agent->id)->whereIn('status', ['posted', 'partially_paid', 'overdue'])->count(),
                'ledger_exposure' => $exposure,
            ],
        ]);
    }

    public function profile(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rates = AgentRate::where('agent_id', $agent->id)
            ->orderByDesc('effective_from')
            ->get()
            ->map(fn ($r) => [
                'id' => $r->id,
                'rule' => $r->rule,
                'effective_from' => $r->effective_from?->toDateString() ?? (string) $r->effective_from,
                'effective_to' => $r->effective_to?->toDateString() ?? ($r->effective_to ? (string) $r->effective_to : null),
            ]);

        $documents = AgentDocument::with('file')
            ->where('agent_id', $agent->id)
            ->get()
            ->map(fn ($ad) => [
                'id' => $ad->id,
                'type' => $ad->type,
                'verification_status' => $ad->verification_status,
                'file_name' => $ad->file?->file_name ?? 'Document',
                'download_url' => $ad->file ? $this->fileService->signedDownloadUrl($ad->file, 300) : null,
            ]);

        return response()->json([
            'data' => [
                'agent' => [
                    'id' => $agent->id,
                    'agent_code' => $agent->agent_code,
                    'legal_name' => $agent->legal_name,
                    'trading_name' => $agent->trading_name,
                    'contact_name' => $agent->contact_name,
                    'mobile' => $agent->mobile,
                    'email' => $agent->email,
                    'address' => $agent->address,
                    'city' => $agent->city,
                    'state' => $agent->state,
                    'pin' => $agent->pin,
                    'pan' => $agent->pan,
                    'gstin' => $agent->gstin,
                    'category' => $agent->category,
                    'credit_limit' => $agent->credit_limit,
                    'credit_days' => $agent->credit_days,
                    'kyc_status' => $agent->kyc_status,
                    'status' => $agent->status,
                ],
                'rates' => $rates,
                'documents' => $documents,
            ],
        ]);
    }

    public function enquiries(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rows = Lead::where('company_id', $agent->company_id)
            ->where('agent_id', $agent->id)
            ->orderByDesc('created_at')
            ->get();
        return response()->json(['data' => $rows]);
    }

    public function storeEnquiry(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $data = $request->validate([
            'contact_name' => ['required', 'string', 'max:120'],
            'mobile' => ['required', 'string', 'regex:/^[0-9]{10,15}$/'],
            'email' => ['nullable', 'email', 'max:160'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['required', 'integer', 'min:1'],
            'children' => ['sometimes', 'integer', 'min:0'],
            'infants' => ['sometimes', 'integer', 'min:0'],
            'budget' => ['nullable', 'numeric', 'min:0'],
            'special_requirements' => ['nullable', 'string', 'max:1000'],
        ]);

        $companyId = (string) $agent->company_id;
        $leadNo = $this->numberingService->nextNumber($companyId, 'lead');

        // BR-011: agent_id derived strictly from token, client-sent agent_id ignored
        $lead = Lead::create([
            'company_id' => $companyId,
            'lead_no' => $leadNo,
            'lead_type' => 'B2B',
            'agent_id' => $agent->id,
            'contact_name' => $data['contact_name'],
            'mobile' => $data['mobile'],
            'email' => $data['email'] ?? $agent->email,
            'travel_start' => $data['travel_start'] ?? null,
            'travel_end' => $data['travel_end'] ?? null,
            'adults' => $data['adults'],
            'children' => $data['children'] ?? 0,
            'infants' => $data['infants'] ?? 0,
            'budget' => $data['budget'] ?? null,
            'special_requirements' => $data['special_requirements'] ?? null,
            'status' => 'new',
            'version' => 1,
        ]);

        $this->auditService->log('portal.agent.enquiry_create', 'lead', $lead->id);
        return response()->json(['data' => $lead], 201);
    }

    public function quotations(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rows = Quotation::with(['items', 'days'])
            ->where('company_id', $agent->company_id)
            ->where('agent_id', $agent->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Quotation $q) => $this->sanitizeQuotation($q));

        return response()->json(['data' => $rows]);
    }

    public function acceptQuotation(Request $request, Quotation $quotation): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        if ($quotation->agent_id !== $agent->id) {
            throw new HttpException(403, 'Forbidden: quotation does not belong to your organisation.');
        }

        if ($quotation->valid_until && Carbon::parse($quotation->valid_until)->lt(Carbon::now('Asia/Kolkata')->startOfDay())) {
            throw ValidationException::withMessages(['valid_until' => ['Quotation has expired and cannot be accepted without validity extension.']]);
        }
        if (!in_array($quotation->status, ['sent', 'viewed', 'approved'], true)) {
            throw ValidationException::withMessages(['status' => ['Only sent/approved quotations can be accepted.']]);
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
            'metadata' => ['portal' => 'b2b_agent'],
            'occurred_at' => now(),
        ]);

        return response()->json(['data' => $this->sanitizeQuotation($quotation->fresh(['items', 'days']))]);
    }

    public function requestQuotationRevision(Request $request, Quotation $quotation): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        if ($quotation->agent_id !== $agent->id) {
            throw new HttpException(403, 'Forbidden: quotation does not belong to your organisation.');
        }

        $data = $request->validate([
            'comments' => ['required', 'string', 'min:3', 'max:500'],
        ]);

        $quotation->update(['status' => 'revision_requested']);
        QuotationEvent::create([
            'quotation_id' => $quotation->id,
            'event_type' => 'revision_requested',
            'actor_id' => $request->user()->id,
            'metadata' => ['comments' => $data['comments'], 'portal' => 'b2b_agent'],
            'occurred_at' => now(),
        ]);

        return response()->json(['data' => $this->sanitizeQuotation($quotation->fresh(['items', 'days']))]);
    }

    public function bookings(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rows = Booking::with('services')
            ->where('agent_id', $agent->id)
            ->orderByDesc('created_at')
            ->get()
            ->map(fn (Booking $b) => $this->sanitizeBooking($b));

        return response()->json(['data' => $rows]);
    }

    public function storeBookingFromQuotation(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $data = $request->validate([
            'quotation_id' => ['required', 'uuid', 'exists:quotations,id'],
            'special_instructions' => ['nullable', 'string', 'max:500'],
        ]);

        $quotation = Quotation::with('items')->findOrFail($data['quotation_id']);
        if ($quotation->agent_id !== $agent->id) {
            throw new HttpException(403, 'Forbidden: quotation does not belong to your organisation.');
        }
        if ($quotation->status !== 'accepted') {
            throw ValidationException::withMessages(['quotation_id' => ['Only accepted quotations can be converted to a booking.']]);
        }

        $exists = Booking::where('quotation_id', $quotation->id)
            ->where('accepted_revision', $quotation->revision_no)
            ->exists();
        if ($exists) {
            throw ValidationException::withMessages(['quotation_id' => ['A booking already exists for this accepted quotation revision.']]);
        }

        $companyId = (string) $agent->company_id;
        $booking = DB::transaction(function () use ($quotation, $agent, $companyId, $data, $request) {
            $bookingNo = $this->numberingService->nextNumber($companyId, 'booking');
            $bk = Booking::create([
                'company_id' => $companyId,
                'booking_no' => $bookingNo,
                'booking_type' => 'b2b',
                'lead_id' => $quotation->lead_id,
                'quotation_id' => $quotation->id,
                'accepted_revision' => $quotation->revision_no,
                'agent_id' => $agent->id,
                'booking_date' => now('Asia/Kolkata')->toDateString(),
                'travel_start' => $quotation->travel_start,
                'travel_end' => $quotation->travel_end,
                'pax' => $quotation->pax_snapshot,
                'selling_value' => $quotation->taxable_total,
                'discount' => $quotation->discount_total,
                'tax' => $quotation->tax_total,
                'total' => $quotation->grand_total,
                'advance_required' => '0.00',
                'advance_received' => '0.00',
                'balance' => $quotation->grand_total,
                'financial_status' => 'awaiting_advance',
                'operations_status' => 'pending',
                'special_instructions' => $data['special_instructions'] ?? null,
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

            if ($quotation->lead) {
                $quotation->lead->update(['status' => 'converted', 'version' => $quotation->lead->version + 1]);
            }

            BookingStatusHistory::create([
                'booking_id' => $bk->id,
                'status_type' => 'operations',
                'from_status' => null,
                'to_status' => 'pending',
                'actor_id' => $request->user()->id,
                'remarks' => 'Created from B2B Portal',
                'occurred_at' => now(),
            ]);

            return $bk->fresh('services');
        });

        return response()->json(['data' => $this->sanitizeBooking($booking)], 201);
    }

    public function invoices(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rows = Invoice::where('agent_id', $agent->id)->where('status', '!=', 'draft')->orderByDesc('invoice_date')->get();
        return response()->json(['data' => $rows]);
    }

    public function payments(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rows = Receipt::where('party_type', 'agent')->where('party_id', $agent->id)->orderByDesc('receipt_date')->get();
        return response()->json(['data' => $rows]);
    }

    public function ledger(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $invoices = Invoice::where('agent_id', $agent->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $receipts = Receipt::where('party_type', 'agent')->where('party_id', $agent->id)->orderBy('receipt_date')->get();
        $notes = CreditDebitNote::where('party_type', 'agent')->where('party_id', $agent->id)->orderBy('note_date')->get();

        $today = Carbon::now('Asia/Kolkata')->startOfDay();
        $ageing = ['0-30' => '0.00', '31-60' => '0.00', '61-90' => '0.00', '90+' => '0.00'];
        foreach ($invoices as $inv) {
            $open = $this->settlementService->invoiceOpenBalance($inv);
            if (bccomp($open, '0.00', 2) <= 0) continue;
            $days = max(0, Carbon::parse($inv->due_date ?? $inv->invoice_date)->diffInDays($today, false));
            $bucket = $days <= 30 ? '0-30' : ($days <= 60 ? '31-60' : ($days <= 90 ? '61-90' : '90+'));
            $ageing[$bucket] = bcadd($ageing[$bucket], $open, 2);
        }

        return response()->json([
            'data' => [
                'agent_id' => $agent->id,
                'agent_code' => $agent->agent_code,
                'currency_code' => 'INR',
                'invoices' => $invoices,
                'receipts' => $receipts,
                'credit_debit_notes' => $notes,
                'closing_balance' => $this->settlementService->agentExposure($agent->id),
                'ageing' => $ageing,
            ],
        ]);
    }

    public function documents(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $docs = [];

        foreach (AgentDocument::with('file')->where('agent_id', $agent->id)->get() as $ad) {
            if ($ad->file) {
                $docs[] = [
                    'id' => $ad->id,
                    'category' => 'kyc_' . $ad->type,
                    'name' => $ad->file->file_name,
                    'download_url' => $this->fileService->signedDownloadUrl($ad->file, 300),
                    'expires_in_seconds' => 300,
                ];
            }
        }

        $bookingIds = Booking::where('agent_id', $agent->id)->pluck('id');
        foreach (Voucher::with('file')->whereIn('booking_id', $bookingIds)->get() as $v) {
            if ($v->file) {
                $docs[] = [
                    'id' => $v->id,
                    'category' => 'voucher',
                    'name' => $v->voucher_no . ' (' . $v->voucher_type . ')',
                    'download_url' => $this->fileService->signedDownloadUrl($v->file, 300),
                    'expires_in_seconds' => 300,
                ];
            }
        }

        return response()->json(['data' => $docs]);
    }

    public function supportTickets(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $rows = SupportTicket::with('messages')
            ->where('requester_type', 'agent')
            ->where('requester_id', $agent->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['data' => $rows]);
    }

    public function storeSupportTicket(Request $request): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        $data = $request->validate([
            'subject' => ['required', 'string', 'min:3', 'max:200'],
            'category' => ['required', 'in:booking,billing,document,technical,general'],
            'message' => ['required', 'string', 'min:3', 'max:2000'],
        ]);

        $ticket = DB::transaction(function () use ($agent, $data) {
            $t = SupportTicket::create([
                'company_id' => (string) $agent->company_id,
                'ticket_no' => 'TKT-' . strtoupper(Str::random(8)),
                'requester_type' => 'agent',
                'requester_id' => $agent->id,
                'subject' => $data['subject'],
                'category' => $data['category'],
                'status' => 'open',
            ]);
            SupportTicketMessage::create([
                'ticket_id' => $t->id,
                'sender_type' => 'agent',
                'sender_id' => $agent->id,
                'body' => $data['message'],
            ]);
            return $t->fresh('messages');
        });

        return response()->json(['data' => $ticket], 201);
    }

    public function replySupportTicket(Request $request, SupportTicket $ticket): JsonResponse
    {
        $agent = $this->resolveAgent($request->user());
        if ($ticket->requester_type !== 'agent' || $ticket->requester_id !== $agent->id) {
            throw new HttpException(403, 'Forbidden: ticket belongs to another organisation.');
        }

        $data = $request->validate(['body' => ['required', 'string', 'min:1', 'max:2000']]);
        SupportTicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_type' => 'agent',
            'sender_id' => $agent->id,
            'body' => $data['body'],
        ]);

        return response()->json(['data' => $ticket->fresh('messages')], 201);
    }
}
