<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingExpense;
use App\Models\BookingStatusHistory;
use App\Models\Company;
use App\Models\OperationTask;
use App\Models\Reservation;
use App\Models\TourCompletion;
use App\Models\TransportAssignment;
use App\Models\Voucher;
use App\Services\AuditService;
use App\Services\NumberingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OperationsController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly NumberingService $numberingService
    ) {}

    // Reservations
    public function indexReservations(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(
            Reservation::with(['booking:id,booking_no', 'supplier:id,name', 'hotel:id,name']),
            $request->user()
        );
        if ($bookingId = $request->input('booking_id')) {
            $query->where('booking_id', $bookingId);
        }
        return response()->json(['data' => $query->orderByDesc('created_at')->get()]);
    }

    public function storeReservation(Request $request, Booking $booking): JsonResponse
    {
        $data = $request->validate([
            'booking_service_id' => ['nullable', 'uuid', 'exists:booking_services,id'],
            'supplier_id' => ['nullable', 'uuid', 'exists:vendors,id'],
            'hotel_id' => ['nullable', 'uuid', 'exists:hotels,id'],
            'room_type' => ['nullable', 'string', 'max:100'],
            'check_in' => ['required', 'date'],
            'check_out' => ['required', 'date', 'after:check_in'], // X-15
            'rooms' => ['sometimes', 'integer', 'min:1'],
            'meal_plan' => ['nullable', 'string', 'max:40'],
            'guest_names' => ['nullable', 'array'],
            'rate' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'in:draft,requested'],
        ]);

        $res = Reservation::create([
            'company_id' => $booking->company_id,
            'booking_id' => $booking->id,
            ...$data,
            'status' => $data['status'] ?? 'requested',
        ]);

        $this->auditService->log('reservation.create', 'reservation', $res->id, null, $res->toArray());

        return response()->json(['data' => $res], 201);
    }

    public function updateReservation(Request $request, Reservation $reservation): JsonResponse
    {
        $this->ensureSameTenant($reservation, $request->user());
        $data = $request->validate([
            'room_type' => ['sometimes', 'string', 'max:100'],
            'check_in' => ['sometimes', 'date'],
            'check_out' => ['sometimes', 'date', 'after:check_in'],
            'rooms' => ['sometimes', 'integer', 'min:1'],
            'rate' => ['sometimes', 'numeric', 'min:0'],
        ]);
        $reservation->update($data);
        return response()->json(['data' => $reservation->fresh()]);
    }

    public function confirmReservation(Request $request, Reservation $reservation): JsonResponse
    {
        $this->ensureSameTenant($reservation, $request->user());
        $data = $request->validate([
            'confirmation_no' => ['required', 'string', 'min:2', 'max:80'],
        ]);

        DB::transaction(function () use ($request, $reservation, $data) {
            $reservation->update([
                'confirmation_no' => $data['confirmation_no'],
                'status' => 'confirmed',
                'confirmed_at' => now(),
            ]);

            $booking = $reservation->booking;
            if (in_array($booking->operations_status, ['pending', 'confirmed'], true)) {
                $old = $booking->operations_status;
                $booking->update(['operations_status' => 'in_operations']);
                BookingStatusHistory::create([
                    'booking_id' => $booking->id,
                    'status_type' => 'operations',
                    'from_status' => $old,
                    'to_status' => 'in_operations',
                    'actor_id' => $request->user()->id,
                    'remarks' => "Reservation {$data['confirmation_no']} confirmed",
                    'occurred_at' => now(),
                ]);
            }

            $this->auditService->log('reservation.confirm', 'reservation', $reservation->id, null, [
                'confirmation_no' => $data['confirmation_no'],
            ]);
        });

        return response()->json(['data' => $reservation->fresh('booking')]);
    }

    public function rejectReservation(Reservation $reservation): JsonResponse
    {
        $reservation->update(['status' => 'rejected']);
        $this->auditService->log('reservation.reject', 'reservation', $reservation->id);
        return response()->json(['data' => $reservation->fresh()]);
    }

    public function cancelReservation(Reservation $reservation): JsonResponse
    {
        $reservation->update(['status' => 'cancelled']);
        $this->auditService->log('reservation.cancel', 'reservation', $reservation->id);
        return response()->json(['data' => $reservation->fresh()]);
    }

    // Transport Assignments
    public function indexTransport(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(
            TransportAssignment::with(['booking:id,booking_no', 'driver:id,name,mobile', 'vehicle:id,registration_no,category']),
            $request->user()
        );
        if ($bookingId = $request->input('booking_id')) {
            $query->where('booking_id', $bookingId);
        }
        return response()->json(['data' => $query->orderBy('start_at')->get()]);
    }

    public function assignTransport(Request $request, Booking $booking): JsonResponse
    {
        $data = $request->validate([
            'vehicle_category' => ['required', 'string', 'max:60'],
            'vehicle_id' => ['nullable', 'uuid', 'exists:vehicles,id'],
            'driver_id' => ['nullable', 'uuid', 'exists:drivers,id'],
            'supplier_id' => ['nullable', 'uuid', 'exists:vendors,id'],
            'pickup' => ['required', 'string', 'max:200'],
            'drop' => ['required', 'string', 'max:200'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'agreed_cost' => ['sometimes', 'numeric', 'min:0'],
        ]);

        // X-14: Flag overlapping driver/vehicle assignments (only when driver or vehicle specified)
        $conflicts = collect();
        if (!empty($data['driver_id']) || !empty($data['vehicle_id'])) {
            $conflicts = TransportAssignment::query()
                ->where('company_id', $booking->company_id)
                ->where('start_at', '<', $data['end_at'])
                ->where('end_at', '>', $data['start_at'])
                ->where(function ($q) use ($data) {
                    if (!empty($data['driver_id'])) {
                        $q->orWhere('driver_id', $data['driver_id']);
                    }
                    if (!empty($data['vehicle_id'])) {
                        $q->orWhere('vehicle_id', $data['vehicle_id']);
                    }
                })
                ->with(['booking:id,booking_no'])
                ->get();
        }

        $assignment = TransportAssignment::create([
            'company_id' => $booking->company_id,
            'booking_id' => $booking->id,
            ...$data,
        ]);

        $this->auditService->log('transport.assign', 'transport_assignment', $assignment->id, null, [
            'has_conflict' => $conflicts->count() > 0,
        ]);

        return response()->json([
            'data' => $assignment->load(['driver:id,name', 'vehicle:id,registration_no']),
            'meta' => [
                'has_conflict' => $conflicts->count() > 0,
                'conflicts' => $conflicts,
            ],
        ], 201);
    }

    // Operation Tasks
    public function indexTasks(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(OperationTask::with(['booking:id,booking_no', 'assignee:id,name']), $request->user());
        if ($bookingId = $request->input('booking_id')) {
            $query->where('booking_id', $bookingId);
        }
        return response()->json(['data' => $query->orderBy('due_at')->get()]);
    }

    public function storeTask(Request $request): JsonResponse
    {
        $data = $request->validate([
            'booking_id' => ['required', 'uuid', 'exists:bookings,id'],
            'assigned_to' => ['nullable', 'uuid', 'exists:users,id'],
            'task' => ['required', 'string', 'max:200'],
            'due_at' => ['nullable', 'date'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $task = OperationTask::create([
            'company_id' => Company::active()->id,
            ...$data,
            'status' => 'pending',
        ]);

        $this->auditService->log('operation_task.create', 'operation_task', $task->id, null, $task->toArray());

        return response()->json(['data' => $task->load(['booking:id,booking_no', 'assignee:id,name'])], 201);
    }

    public function updateTask(Request $request, OperationTask $task): JsonResponse
    {
        $this->ensureSameTenant($task, $request->user());
        $data = $request->validate([
            'status' => ['required', 'in:pending,in_progress,completed,cancelled'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);
        $task->update($data);
        return response()->json(['data' => $task->fresh()]);
    }

    private const VOUCHER_RELATIONS = [
        'booking:id,booking_no,booking_type,travel_start,travel_end,pax,customer_id,agent_id',
        'booking.customer:id,name,mobile',
        'booking.agent:id,trading_name',
        'booking.travellers:id,booking_id,full_name,nationality,document_ref_masked',
        'booking.services:id,booking_id,service_type,description',
        'reservation:id,confirmation_no,check_in,check_out,rooms,room_type,hotel_id,supplier_id',
        'reservation.hotel:id,name,address,category',
        'reservation.supplier:id,name,mobile',
    ];

    // Vouchers
    public function indexVouchers(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(
            Voucher::with(self::VOUCHER_RELATIONS),
            $request->user()
        );
        if ($bookingId = $request->input('booking_id')) {
            $query->where('booking_id', $bookingId);
        }
        return response()->json(['data' => $query->orderByDesc('issued_at')->get()]);
    }

    public function generateVoucher(Request $request, Booking $booking): JsonResponse
    {
        $data = $request->validate([
            'reservation_id' => ['nullable', 'uuid', 'exists:reservations,id'],
            'voucher_type' => ['required', 'in:hotel,transport,activity,package'],
        ]);

        $voucherNo = $this->numberingService->nextNumber($booking->company_id, 'voucher');

        $voucher = Voucher::create([
            'company_id' => $booking->company_id,
            'booking_id' => $booking->id,
            'reservation_id' => $data['reservation_id'] ?? null,
            'voucher_no' => $voucherNo,
            'voucher_type' => $data['voucher_type'],
            'issued_at' => now(),
            'status' => 'issued',
        ]);

        $this->auditService->log('voucher.generate', 'voucher', $voucher->id, null, $voucher->toArray());

        return response()->json(['data' => $voucher->load(self::VOUCHER_RELATIONS)], 201);
    }

    public function voucherPdf(Request $request, Voucher $voucher): JsonResponse
    {
        $this->ensureSameTenant($voucher, $request->user());
        $voucher->load(self::VOUCHER_RELATIONS);
        return response()->json(['data' => $voucher]);
    }

    // Booking Expenses (X-16)
    public function indexExpenses(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(BookingExpense::with(['booking:id,booking_no', 'vendor:id,name']), $request->user());
        if ($bookingId = $request->input('booking_id')) {
            $query->where('booking_id', $bookingId);
        }
        return response()->json(['data' => $query->orderByDesc('created_at')->get()]);
    }

    public function storeExpense(Request $request, Booking $booking): JsonResponse
    {
        return $this->createExpenseRecord($request, $booking->id);
    }

    public function storeGeneralExpense(Request $request): JsonResponse
    {
        return $this->createExpenseRecord($request, $request->input('booking_id'));
    }

    private function createExpenseRecord(Request $request, ?string $bookingId): JsonResponse
    {
        $data = $request->validate([
            'overhead_account' => ['nullable', 'string', 'max:80'],
            'vendor_id' => ['nullable', 'uuid', 'exists:vendors,id'],
            'expense_type' => ['required', 'string', 'max:80'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'attachment_id' => ['nullable', 'uuid', 'exists:files,id'],
        ]);

        // X-16: Must link to valid booking OR approved overhead account
        if (empty($bookingId) && empty($data['overhead_account'])) {
            throw ValidationException::withMessages([
                'booking_id' => ['Expense must link to a booking or an approved overhead account.'],
            ]);
        }

        $expense = BookingExpense::create([
            'company_id' => Company::active()->id,
            'booking_id' => $bookingId,
            'overhead_account' => $data['overhead_account'] ?? null,
            'vendor_id' => $data['vendor_id'] ?? null,
            'expense_type' => $data['expense_type'],
            'amount' => number_format((float) $data['amount'], 2, '.', ''),
            'attachment_id' => $data['attachment_id'] ?? null,
            'itc_review_status' => 'pending',
        ]);

        $this->auditService->log('booking_expense.create', 'booking_expense', $expense->id, null, $expense->toArray());

        return response()->json(['data' => $expense], 201);
    }

    // Complete Tour
    public function completeTour(Request $request, Booking $booking): JsonResponse
    {
        $pendingRes = Reservation::where('booking_id', $booking->id)
            ->whereIn('status', ['draft', 'requested'])
            ->exists();

        if ($pendingRes) {
            throw ValidationException::withMessages([
                'reservations' => ['All reservations must be confirmed or closed before completing the tour.'],
            ]);
        }

        $pendingTasks = OperationTask::where('booking_id', $booking->id)
            ->whereIn('status', ['pending', 'in_progress'])
            ->exists();

        if ($pendingTasks) {
            throw ValidationException::withMessages([
                'tasks' => ['All operation tasks must be completed or cancelled before completing the tour.'],
            ]);
        }

        $data = $request->validate([
            'remarks' => ['nullable', 'string', 'max:1000'],
            'checks' => ['nullable', 'array'],
        ]);

        $completion = DB::transaction(function () use ($request, $booking, $data) {
            $completion = TourCompletion::create([
                'booking_id' => $booking->id,
                'remarks' => $data['remarks'] ?? null,
                'checks' => $data['checks'] ?? null,
                'completed_by' => $request->user()->id,
                'completed_at' => now(),
            ]);

            $old = $booking->operations_status;
            $booking->update([
                'operations_status' => 'completed',
                'version' => $booking->version + 1,
            ]);

            BookingStatusHistory::create([
                'booking_id' => $booking->id,
                'status_type' => 'operations',
                'from_status' => $old,
                'to_status' => 'completed',
                'actor_id' => $request->user()->id,
                'remarks' => $data['remarks'] ?? 'Tour completed',
                'occurred_at' => now(),
            ]);

            $this->auditService->log('booking.tour_complete', 'tour_completion', $completion->id);

            return $completion;
        });

        return response()->json(['data' => $completion]);
    }
}
