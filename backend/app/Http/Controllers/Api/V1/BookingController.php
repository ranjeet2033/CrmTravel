<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Agent;
use App\Models\Booking;
use App\Models\BookingAmendment;
use App\Models\BookingCancellation;
use App\Models\BookingPaymentSchedule;
use App\Models\BookingService;
use App\Models\BookingStatusHistory;
use App\Models\BookingTraveller;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\Refund;
use App\Models\User;
use App\Services\AuditService;
use App\Services\CommunicationService;
use App\Services\NumberingService;
use App\Services\QuotationService;
use App\Services\SettlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class BookingController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly NumberingService $numberingService,
        private readonly SettlementService $settlementService,
        private readonly CommunicationService $commService,
        private readonly QuotationService $quotationService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopedQuery($request->user())
            ->with(['customer:id,name', 'agent:id,trading_name', 'quotation:id,quotation_no,revision_no']);

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where('booking_no', 'like', "%{$search}%");
        }
        if ($fin = $request->string('financial_status')->trim()->toString()) {
            $query->where('financial_status', $fin);
        }
        if ($ops = $request->string('operations_status')->trim()->toString()) {
            $query->where('operations_status', $ops);
        }

        $paginated = $query->orderByDesc('created_at')->paginate($perPage);

        $rows = collect($paginated->items())->map(function (Booking $b) {
            $arr = $b->toArray();
            $arr['financial_summary'] = $this->settlementService->bookingFinancialSummary($b);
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

    public function store(Request $request): JsonResponse
    {
        if ($request->exists('booking_type') && $request->input('booking_type') !== null) {
            $request->merge([
                'booking_type' => Lead::normalizeLeadType((string) $request->input('booking_type')),
            ]);
        }

        $data = $request->validate([
            'quotation_id' => ['nullable', 'uuid', 'exists:quotations,id'],
            'approved_exception' => ['sometimes', 'boolean'],
            'booking_type' => ['sometimes', 'in:B2B,B2C'],
            'customer_id' => ['nullable', 'uuid', 'exists:customers,id'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id'],
            'booking_date' => ['sometimes', 'date'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'advance_required' => ['sometimes', 'numeric', 'min:0'],
            'advance_received' => ['sometimes', 'numeric', 'min:0'],
            'special_instructions' => ['nullable', 'string', 'max:2000'],
        ]);

        $user = $request->user();
        $company = Company::active();
        $quotation = null;

        if (!empty($data['quotation_id'])) {
            $quotation = Quotation::with(['items', 'lead'])->findOrFail($data['quotation_id']);
            if ($quotation->status !== 'accepted') {
                throw ValidationException::withMessages([
                    'quotation_id' => ['Only an accepted quotation revision can be converted to a booking.'],
                ]);
            }

            // X-12: One accepted revision creates at most one booking
            $rev = $quotation->accepted_revision ?? $quotation->revision_no;
            if (Booking::where('quotation_id', $quotation->id)->where('accepted_revision', $rev)->exists()) {
                throw new HttpException(409, 'A booking already exists for this accepted quotation revision.');
            }
        } elseif (!($data['approved_exception'] ?? false) || !$user->hasPermission('bookings', 'approve')) {
            throw ValidationException::withMessages([
                'quotation_id' => ['Booking requires an accepted quotation or an authorised exception.'],
            ]);
        }

        $booking = DB::transaction(function () use ($data, $company, $quotation, $user) {
            $bookingNo = $this->numberingService->nextNumber($company->id, 'booking');

            $lead = $quotation?->lead;
            $agentId = $data['agent_id'] ?? $quotation?->agent_id ?? $lead?->agent_id;
            $customerId = $data['customer_id'] ?? $quotation?->customer_id ?? $lead?->customer_id;
            $bookingType = $data['booking_type'] ?? ($agentId ? 'B2B' : 'B2C');

            if ($bookingType === 'B2C' && !$agentId && !$customerId && $lead && !empty($lead->contact_name)) {
                $existingCustomer = Customer::where('company_id', $company->id)
                    ->where(function ($q) use ($lead) {
                        if (!empty($lead->mobile)) {
                            $q->where('mobile', $lead->mobile);
                        }
                        if (!empty($lead->email)) {
                            $q->orWhere('email', $lead->email);
                        }
                    })
                    ->first();

                if ($existingCustomer) {
                    $customerId = $existingCustomer->id;
                } else {
                    $createdCustomer = Customer::create([
                        'company_id' => $company->id,
                        'customer_code' => 'CUST-' . strtoupper(Str::random(6)),
                        'name' => $lead->contact_name,
                        'mobile' => $lead->mobile,
                        'email' => $lead->email,
                        'status' => 'active',
                    ]);
                    $customerId = $createdCustomer->id;
                }

                if (!$lead->customer_id) {
                    $lead->update(['customer_id' => $customerId]);
                }
            }
            if ($quotation && $customerId && !$quotation->customer_id) {
                $quotation->update(['customer_id' => $customerId]);
            }

            $selling = $quotation ? (string) $quotation->subtotal : '0.00';
            $discount = $quotation ? (string) $quotation->discount_total : '0.00';
            $tax = $quotation ? (string) $quotation->tax_total : '0.00';
            $total = $quotation ? (string) $quotation->grand_total : '0.00';

            $advReq = number_format((float) ($data['advance_required'] ?? 0), 2, '.', '');
            $advRec = number_format((float) ($data['advance_received'] ?? 0), 2, '.', '');
            $balance = bcsub($total, $advRec, 2);
            if (bccomp($balance, '0.00', 2) < 0) {
                $balance = '0.00';
            }

            $finStatus = 'awaiting_advance';
            if (bccomp($total, '0.00', 2) > 0 && bccomp($advRec, $total, 2) >= 0) {
                $finStatus = 'fully_paid';
            } elseif (bccomp($advRec, '0.00', 2) > 0) {
                $finStatus = 'partially_paid';
            }

            $booking = Booking::create([
                'company_id' => $company->id,
                'booking_no' => $bookingNo,
                'booking_type' => $bookingType,
                'lead_id' => $quotation?->lead_id,
                'quotation_id' => $quotation?->id,
                'accepted_revision' => $quotation ? ($quotation->accepted_revision ?? $quotation->revision_no) : null,
                'customer_id' => $customerId,
                'agent_id' => $agentId,
                'booking_date' => $data['booking_date'] ?? now('Asia/Kolkata')->toDateString(),
                'travel_start' => $data['travel_start'] ?? $quotation?->travel_start,
                'travel_end' => $data['travel_end'] ?? $quotation?->travel_end,
                'pax' => $quotation?->pax_snapshot,
                'selling_value' => $selling,
                'discount' => $discount,
                'tax' => $tax,
                'total' => $total,
                'advance_required' => $advReq,
                'advance_received' => $advRec,
                'balance' => $balance,
                'financial_status' => $finStatus,
                'operations_status' => 'pending',
                'special_instructions' => $data['special_instructions'] ?? null,
                'version' => 1,
            ]);

            if ($quotation) {
                foreach ($this->quotationService->selectedItemsForBooking($quotation) as $item) {
                    BookingService::create([
                        'booking_id' => $booking->id,
                        'service_type' => $item->service_type,
                        'description' => $item->description,
                        'cost' => $item->cost_snapshot,
                        'selling_value' => $item->total,
                    ]);
                }
            }

            BookingStatusHistory::create([
                'booking_id' => $booking->id,
                'status_type' => 'operations',
                'from_status' => null,
                'to_status' => 'pending',
                'actor_id' => $user->id,
                'remarks' => 'Booking created',
                'occurred_at' => now(),
            ]);

            $this->auditService->log('booking.create', 'booking', $booking->id, null, $booking->toArray());

            return $booking;
        });

        return response()->json([
            'data' => $booking->fresh(['services', 'customer', 'agent', 'quotation']),
        ], 201);
    }

    public function show(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);

        $booking->load([
            'customer',
            'agent',
            'quotation',
            'travellers',
            'services.supplier:id,name',
            'amendments',
            'cancellation',
            'paymentSchedules',
            'statusHistory',
        ]);

        $data = $booking->toArray();
        $data['financial_summary'] = $this->settlementService->bookingFinancialSummary($booking);

        return response()->json(['data' => $data]);
    }

    public function confirm(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cancelled booking cannot be confirmed.');
        }

        // BR-003/BR-004: requires recorded advance >= advance_required OR credit approved
        $hasAdvance = bccomp((string) $booking->advance_received, (string) $booking->advance_required, 2) >= 0;
        $hasCredit = $booking->credit_approved_by !== null;

        if (!$hasAdvance && !$hasCredit) {
            throw ValidationException::withMessages([
                'advance_received' => ['Confirmation requires recorded advance payment or approved credit override.'],
            ]);
        }

        // X-22: Agent credit-limit breach blocks confirmation without override
        if ($booking->agent_id && !$hasCredit) {
            $agent = Agent::find($booking->agent_id);
            if ($agent && bccomp((string) $agent->credit_limit, '0.00', 2) > 0) {
                $exposure = $this->settlementService->agentExposure($agent->id);
                $invoicedForBooking = Invoice::where('booking_id', $booking->id)->where('status', '!=', 'draft')->exists();
                $projected = $invoicedForBooking ? $exposure : bcadd($exposure, (string) $booking->balance, 2);
                if (bccomp($projected, (string) $agent->credit_limit, 2) > 0) {
                    throw ValidationException::withMessages([
                        'credit_limit' => ["Agent credit limit ({$agent->credit_limit}) breached (projected exposure {$projected}). Authorised credit override required."],
                    ]);
                }
            }
        }

        $old = $booking->operations_status;
        $booking->update([
            'operations_status' => 'confirmed',
            'version' => $booking->version + 1,
        ]);

        BookingStatusHistory::create([
            'booking_id' => $booking->id,
            'status_type' => 'operations',
            'from_status' => $old,
            'to_status' => 'confirmed',
            'actor_id' => $request->user()->id,
            'remarks' => 'Booking confirmed',
            'occurred_at' => now(),
        ]);

        $this->auditService->log('booking.confirm', 'booking', $booking->id, ['operations_status' => $old], ['operations_status' => 'confirmed']);

        return response()->json(['data' => $booking->fresh()]);
    }

    public function approveCredit(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cannot approve credit on a cancelled booking.');
        }

        $booking->update([
            'credit_approved_by' => $request->user()->id,
            'version' => $booking->version + 1,
        ]);

        $this->auditService->log('booking.approve_credit', 'booking', $booking->id, null, [
            'credit_approved_by' => $request->user()->id,
        ]);

        return response()->json(['data' => $booking->fresh()]);
    }

    public function addAmendment(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cancelled booking is read-only and cannot be amended.');
        }

        $data = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:1000'],
            'new_values' => ['required', 'array'],
            'amount_delta' => ['required', 'numeric'],
        ]);

        $oldValues = [
            'travel_start' => $booking->travel_start?->toDateString(),
            'travel_end' => $booking->travel_end?->toDateString(),
            'total' => $booking->total,
            'special_instructions' => $booking->special_instructions,
        ];

        $nextNo = (int) $booking->amendments()->max('amendment_no') + 1;

        $amendment = BookingAmendment::create([
            'booking_id' => $booking->id,
            'amendment_no' => $nextNo,
            'reason' => $data['reason'],
            'old_values' => $oldValues,
            'new_values' => $data['new_values'],
            'amount_delta' => number_format((float) $data['amount_delta'], 2, '.', ''),
            'approval_status' => 'pending',
            'requested_by' => $request->user()->id,
        ]);

        $this->auditService->log('booking.amendment_request', 'booking_amendment', $amendment->id, null, $amendment->toArray());

        return response()->json(['data' => $amendment], 201);
    }

    public function approveAmendment(Request $request, BookingAmendment $amendment): JsonResponse
    {
        if ($amendment->approval_status !== 'pending') {
            throw new HttpException(400, 'Amendment already processed.');
        }

        $booking = Booking::findOrFail($amendment->booking_id);
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cannot approve amendment on a cancelled booking.');
        }

        DB::transaction(function () use ($request, $amendment, $booking) {
            $newTotal = bcadd((string) $booking->total, (string) $amendment->amount_delta, 2);
            if (bccomp($newTotal, '0.00', 2) < 0) {
                $newTotal = '0.00';
            }
            $newBalance = bcsub($newTotal, (string) $booking->advance_received, 2);
            if (bccomp($newBalance, '0.00', 2) < 0) {
                $newBalance = '0.00';
            }

            $updates = [
                'total' => $newTotal,
                'balance' => $newBalance,
                'version' => $booking->version + 1,
            ];

            if (!empty($amendment->new_values['travel_start'])) {
                $updates['travel_start'] = $amendment->new_values['travel_start'];
            }
            if (!empty($amendment->new_values['travel_end'])) {
                $updates['travel_end'] = $amendment->new_values['travel_end'];
            }
            if (array_key_exists('special_instructions', $amendment->new_values)) {
                $updates['special_instructions'] = $amendment->new_values['special_instructions'];
            }

            $booking->update($updates);
            $amendment->update([
                'approval_status' => 'approved',
                'approved_by' => $request->user()->id,
            ]);

            $this->auditService->log('booking.amendment_approve', 'booking_amendment', $amendment->id, null, [
                'new_total' => $newTotal,
            ]);
        });

        return response()->json(['data' => $amendment->fresh()]);
    }

    public function rejectAmendment(Request $request, BookingAmendment $amendment): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), Booking::findOrFail($amendment->booking_id));
        if ($amendment->approval_status !== 'pending') {
            throw new HttpException(400, 'Amendment already processed.');
        }

        $amendment->update([
            'approval_status' => 'rejected',
            'approved_by' => $request->user()->id,
        ]);

        $this->auditService->log('booking.amendment_reject', 'booking_amendment', $amendment->id);

        return response()->json(['data' => $amendment->fresh()]);
    }

    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Booking is already cancelled.');
        }

        $data = $request->validate([
            'reason' => ['required', 'string', 'min:3', 'max:1000'],
            'charges' => ['required', 'numeric', 'min:0'],
            'issue_credit_note' => ['sometimes', 'boolean'],
        ]);

        // Step 12 / TC-015 full: Posted invoice requires credit note on cancellation
        $postedInvoices = Invoice::where('booking_id', $booking->id)
            ->whereIn('status', ['posted', 'partially_paid', 'paid', 'overdue'])
            ->get();

        foreach ($postedInvoices as $inv) {
            $hasNote = CreditDebitNote::where('original_invoice_id', $inv->id)->where('note_type', 'credit_note')->exists();
            if (!$hasNote && !($data['issue_credit_note'] ?? false)) {
                throw ValidationException::withMessages([
                    'issue_credit_note' => ["Booking has posted invoice {$inv->invoice_no}; credit note is required for cancellation."],
                ]);
            }
        }

        $charges = number_format((float) $data['charges'], 2, '.', '');
        $refundDue = bcsub((string) $booking->advance_received, $charges, 2);
        if (bccomp($refundDue, '0.00', 2) < 0) {
            $refundDue = '0.00';
        }

        DB::transaction(function () use ($request, $booking, $data, $charges, $refundDue, $postedInvoices) {
            foreach ($postedInvoices as $inv) {
                $hasNote = CreditDebitNote::where('original_invoice_id', $inv->id)->where('note_type', 'credit_note')->exists();
                if (!$hasNote) {
                    $this->settlementService->createCreditNote([
                        'original_invoice_id' => $inv->id,
                        'note_date' => now('Asia/Kolkata')->toDateString(),
                        'taxable_value' => (string) $inv->taxable_total,
                        'reason' => "Booking cancellation: {$data['reason']}",
                    ], $request->user());
                }
            }

            if (bccomp($refundDue, '0.00', 2) > 0) {
                Refund::create([
                    'company_id' => $booking->company_id,
                    'booking_id' => $booking->id,
                    'party_type' => $booking->agent_id ? 'agent' : 'customer',
                    'party_id' => $booking->agent_id ?? $booking->customer_id,
                    'amount' => $refundDue,
                    'reason' => $data['reason'],
                    'mode' => 'bank_transfer',
                    'status' => 'pending',
                    'requested_by' => $request->user()->id,
                ]);
            }
            BookingCancellation::create([
                'booking_id' => $booking->id,
                'reason' => $data['reason'],
                'cancelled_at' => now(),
                'charges' => $charges,
                'refund_due' => $refundDue,
                'status' => 'processed',
                'cancelled_by' => $request->user()->id,
            ]);

            $oldOps = $booking->operations_status;
            $newFin = bccomp($refundDue, '0.00', 2) > 0 ? 'refund_due' : $booking->financial_status;

            $booking->update([
                'operations_status' => 'cancelled',
                'financial_status' => $newFin,
                'version' => $booking->version + 1,
            ]);

            BookingStatusHistory::create([
                'booking_id' => $booking->id,
                'status_type' => 'operations',
                'from_status' => $oldOps,
                'to_status' => 'cancelled',
                'actor_id' => $request->user()->id,
                'remarks' => $data['reason'],
                'occurred_at' => now(),
            ]);

            $this->auditService->log('booking.cancel', 'booking', $booking->id, ['operations_status' => $oldOps], [
                'operations_status' => 'cancelled',
                'charges' => $charges,
                'refund_due' => $refundDue,
            ]);
        });

        return response()->json(['data' => $booking->fresh(['cancellation', 'statusHistory'])]);
    }

    public function paymentSchedule(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cancelled booking cannot be modified.');
        }

        $data = $request->validate([
            'mode' => ['sometimes', 'in:replace,append'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.due_date' => ['required', 'date'],
            'items.*.amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $mode = $data['mode'] ?? 'replace';

        DB::transaction(function () use ($booking, $data, $mode) {
            if ($mode === 'replace') {
                $booking->paymentSchedules()->delete();
            }
            foreach ($data['items'] as $item) {
                BookingPaymentSchedule::create([
                    'booking_id' => $booking->id,
                    'due_date' => $item['due_date'],
                    'amount' => number_format((float) $item['amount'], 2, '.', ''),
                    'status' => 'pending',
                ]);
            }
        });

        $this->auditService->log('booking.payment_schedule_' . $mode, 'booking', $booking->id, null, [
            'mode' => $mode,
            'added_count' => count($data['items']),
        ]);

        return response()->json(['data' => $booking->paymentSchedules()->orderBy('due_date')->get()]);
    }

    public function deletePaymentSchedule(Request $request, Booking $booking, BookingPaymentSchedule $schedule): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cancelled booking cannot be modified.');
        }
        if ((string) $schedule->booking_id !== (string) $booking->id) {
            throw new HttpException(404, 'Payment schedule installment not found for this booking.');
        }
        if ($schedule->status === 'paid') {
            throw new HttpException(409, 'Paid payment schedule installment cannot be deleted.');
        }

        $before = $schedule->toArray();
        $schedule->delete();
        $this->auditService->log('booking.payment_schedule_delete', 'booking', $booking->id, $before, null);

        return response()->json(['data' => $booking->paymentSchedules()->orderBy('due_date')->get()]);
    }

    public function complete(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        if ($booking->operations_status === 'cancelled') {
            throw new HttpException(400, 'Cancelled booking cannot be completed.');
        }

        $old = $booking->operations_status;
        $booking->update(['operations_status' => 'completed', 'version' => $booking->version + 1]);
        BookingStatusHistory::create([
            'booking_id' => $booking->id,
            'status_type' => 'operations',
            'from_status' => $old,
            'to_status' => 'completed',
            'actor_id' => $request->user()->id,
            'occurred_at' => now(),
        ]);

        return response()->json(['data' => $booking->fresh()]);
    }

    public function sendConfirmation(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        $channel = $request->validate(['channel' => ['sometimes', 'in:email,whatsapp,sms']])['channel'] ?? 'email';
        $recipient = in_array($channel, ['whatsapp', 'sms'], true)
            ? ($booking->customer?->mobile ?? $booking->agent?->mobile ?? $booking->lead?->mobile)
            : ($booking->customer?->email ?? $booking->agent?->email ?? $booking->lead?->email);
        $msg = null;
        if ($recipient) {
            $msg = $this->commService->dispatchMessage([
                'recipient' => $recipient,
                'channel' => $channel,
                'body' => "Booking {$booking->booking_no} confirmed. Travel: {$booking->travel_start} to {$booking->travel_end}.",
                'related_type' => $booking->agent_id ? 'agent' : 'customer',
                'related_id' => $booking->agent_id ?? $booking->customer_id,
            ], $request->user());
        }
        $this->auditService->log('booking.send_confirmation', 'booking', $booking->id);
        return response()->json(['data' => ['status' => $msg?->status ?? 'queued', 'message_id' => $msg?->message_id]]);
    }

    public function generateDocuments(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        $services = $booking->services()->get(['service_type', 'description']);
        $docs = ['confirmation_voucher', 'itinerary_summary'];
        $seen = [];
        foreach ($services as $svc) {
            $type = strtolower($svc->service_type ?? '');
            $hay = $type . ' ' . strtolower($svc->description ?? '');
            if (preg_match('/\b(flight|air|airline|airfare)\b/', $type)) {
                $seen['flight_voucher'] = true;
            } elseif (preg_match('/\b(hotel|accommodation)\b/', $type)) {
                $seen['hotel_voucher'] = true;
            } elseif (preg_match('/\b(transport|transportation|vehicle|cab|transfer)\b/', $type)) {
                $seen['vehicle_voucher'] = true;
            } elseif (preg_match('/\b(activity|excursion|sightseeing|guide|event)\b/', $type)) {
                $seen['activity_voucher'] = true;
            } elseif (preg_match('/\b(flight|airfare|airline|pnr|boarding|aviation)\b/', $hay)) {
                $seen['flight_voucher'] = true;
            } elseif (preg_match('/\b(candle\s*light|room\s*decoration|bed\s*decoration|conference|musical\s*concert|concert|gala\s*dinner|bonfire|gondola|shikara|rafting|safari|sightseeing|excursion)\b/', $hay)) {
                $seen['activity_voucher'] = true;
            } elseif (preg_match('/\b(hotel|accommodation|room|resort|stay|houseboat|villa|lodge|camp)\b/', $hay)) {
                $seen['hotel_voucher'] = true;
            } elseif (preg_match('/\b(transport|vehicle|cab|car|transfer|bus|coach|tempo|innova|ertiga|dzire|driver|sedan|suv|urbania)\b/', $hay)) {
                $seen['vehicle_voucher'] = true;
            } else {
                $seen['activity_voucher'] = true;
            }
        }
        foreach (['flight_voucher', 'hotel_voucher', 'vehicle_voucher', 'activity_voucher'] as $key) {
            if (!empty($seen[$key])) {
                $docs[] = $key;
            }
        }

        $this->auditService->log('booking.generate_documents', 'booking', $booking->id, null, ['documents' => $docs]);
        return response()->json([
            'data' => [
                'booking_no' => $booking->booking_no,
                'documents' => $docs,
            ],
        ]);
    }

    public function generateInvoice(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        $company = Company::active();
        $activeTaxCodes = \App\Models\TaxCode::where('company_id', $company->id)->where('is_active', true)->get();
        $taxCode = $activeTaxCodes->first();
        if (!$taxCode) {
            throw new HttpException(422, 'No active tax code configured.');
        }

        $booking->loadMissing(['quotation', 'lead']);
        $customerId = $booking->customer_id ?? $booking->lead?->customer_id;
        if ($customerId && !$booking->customer_id) {
            $booking->update(['customer_id' => $customerId]);
        }

        $grandTotal = number_format((float) $booking->total, 2, '.', '');
        $bookingTax = number_format((float) $booking->tax, 2, '.', '');
        $hasTax = bccomp($bookingTax, '0.00', 2) > 0 && bccomp($grandTotal, $bookingTax, 2) > 0;
        $taxableTotal = $hasTax ? bcsub($grandTotal, $bookingTax, 2) : $grandTotal;
        $taxTotal = $hasTax ? $bookingTax : '0.00';

        $cgst = '0.00';
        $sgst = '0.00';
        $igst = '0.00';
        if ($hasTax) {
            $q = $booking->quotation;
            $qCgst = number_format((float) ($q?->cgst_total ?? 0), 2, '.', '');
            $qSgst = number_format((float) ($q?->sgst_total ?? 0), 2, '.', '');
            $qIgst = number_format((float) ($q?->igst_total ?? 0), 2, '.', '');
            if ($q && bccomp(bcadd(bcadd($qCgst, $qSgst, 2), $qIgst, 2), $taxTotal, 2) === 0) {
                $cgst = $qCgst;
                $sgst = $qSgst;
                $igst = $qIgst;
            } else {
                $cgst = number_format(round((float) $taxTotal / 2, 2), 2, '.', '');
                $sgst = bcsub($taxTotal, $cgst, 2);
            }

            if ((float) $taxableTotal > 0) {
                $impliedRate = round(((float) $taxTotal / (float) $taxableTotal) * 100, 2);
                $matched = $activeTaxCodes->sortBy(fn ($tc) => abs((float) $tc->rate - $impliedRate))->first();
                if ($matched && abs((float) $matched->rate - $impliedRate) < 0.25) {
                    $taxCode = $matched;
                }
            }
        } else {
            $nonGstCode = $activeTaxCodes->first(fn ($tc) => $tc->code === 'NON-GST' || (float) $tc->rate === 0.0);
            if (!$nonGstCode) {
                $nonGstCode = \App\Models\TaxCode::firstOrCreate(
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
            $taxCode = $nonGstCode;
        }

        $inv = \App\Models\Invoice::create([
            'company_id' => $company->id,
            'invoice_type' => $hasTax ? 'tax_invoice' : 'non_gst',
            'invoice_date' => now('Asia/Kolkata')->toDateString(),
            'customer_id' => $customerId,
            'agent_id' => $booking->agent_id,
            'booking_id' => $booking->id,
            'place_of_supply' => $company->state_code ?? '27',
            'taxable_total' => $taxableTotal,
            'tax_total' => $taxTotal,
            'grand_total' => $grandTotal,
            'status' => 'draft',
        ]);
        \App\Models\InvoiceItem::create([
            'invoice_id' => $inv->id,
            'description' => "Booking {$booking->booking_no}",
            'sac' => $taxCode->sac,
            'qty' => '1.00',
            'rate' => $taxableTotal,
            'taxable_value' => $taxableTotal,
            'tax_code_id' => $taxCode->id,
            'cgst' => $cgst,
            'sgst' => $sgst,
            'igst' => $igst,
            'cess' => '0.00',
            'total' => $grandTotal,
        ]);
        return response()->json(['data' => $inv->fresh('items')], 201);
    }

    public function addTraveller(Request $request, Booking $booking): JsonResponse
    {
        $this->authorizeBookingAccess($request->user(), $booking);
        $data = $request->validate([
            'full_name' => ['required', 'string', 'min:2', 'max:180'],
            'dob' => ['nullable', 'date'],
            'nationality' => ['nullable', 'string', 'max:80'],
            'document_ref_masked' => ['nullable', 'string', 'max:60'],
        ]);

        $traveller = BookingTraveller::create([
            'booking_id' => $booking->id,
            'full_name' => trim($data['full_name']),
            'dob' => $data['dob'] ?? null,
            'nationality' => $data['nationality'] ?? 'Indian',
            'document_ref_masked' => $data['document_ref_masked'] ?? null,
        ]);

        $this->auditService->log('booking.add_traveller', 'booking', $booking->id, null, $traveller->toArray());

        return response()->json(['data' => $traveller], 201);
    }

    private function scopedQuery(User $user)
    {
        $query = $this->scopeCompany(Booking::query(), $user);
        $scope = $user->permissionScope('bookings', 'view');

        if ($scope === 'own') {
            $query->where(function ($q) use ($user) {
                $q->whereHas('lead', fn ($lq) => $lq->where('owner_user_id', $user->id))
                    ->orWhereHas('quotation', fn ($qq) => $qq->where('prepared_by', $user->id));
            });
        } elseif ($scope === 'team') {
            $team = $user->employee?->department;
            $query->where(function ($q) use ($user, $team) {
                $q->whereHas('lead', function ($lq) use ($user, $team) {
                    $lq->where('owner_user_id', $user->id);
                    if ($team) {
                        $lq->orWhere('team', $team);
                    }
                })->orWhereHas('quotation', fn ($qq) => $qq->where('prepared_by', $user->id));
            });
        }

        return $query;
    }

    private function authorizeBookingAccess(User $user, Booking $booking): void
    {
        $this->ensureSameTenant($booking, $user);
        $scope = $user->permissionScope('bookings', 'view');

        if ($scope === 'own') {
            $isLeadOwner = $booking->lead && $booking->lead->owner_user_id === $user->id;
            $isQuotePreparer = $booking->quotation && $booking->quotation->prepared_by === $user->id;
            if (!$isLeadOwner && !$isQuotePreparer) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s booking.');
            }
        } elseif ($scope === 'team') {
            $team = $user->employee?->department;
            $isLeadOwner = $booking->lead && $booking->lead->owner_user_id === $user->id;
            $isQuotePreparer = $booking->quotation && $booking->quotation->prepared_by === $user->id;
            $isTeam = $team && $booking->lead && $booking->lead->team === $team;
            if (!$isLeadOwner && !$isQuotePreparer && !$isTeam) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s booking.');
            }
        }
    }

    public function destroy(Request $request, Booking $booking): JsonResponse
    {
        $this->ensureSameTenant($booking, $request->user());
        if (\App\Models\Invoice::where('booking_id', $booking->id)->where('status', 'posted')->exists()) {
            throw ValidationException::withMessages([
                'booking' => ['Cannot delete a booking that has posted GST invoices.'],
            ]);
        }
        $before = $booking->toArray();
        $booking->delete();
        $this->auditService->log('booking.delete', 'booking', $booking->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }
}
