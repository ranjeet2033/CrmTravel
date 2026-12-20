<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Followup;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadAssignment;
use App\Models\LeadNote;
use App\Models\Message;
use App\Models\NotificationRecord;
use App\Models\User;
use App\Models\Vendor;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\CommunicationService;
use App\Services\NumberingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class LeadController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly NumberingService $numberingService,
        private readonly CommunicationService $commService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopedQuery($user)->with([
            'owner:id,name,email',
            'source:id,name',
            'agent:id,agent_code,trading_name,legal_name,gstin',
            'customer:id,name',
            'destinations:id,name',
            'quotations:id,lead_id,quotation_no,revision_no,status,grand_total,valid_until,package_id',
            'quotations.package:id,name',
            'notes' => fn ($q) => $q->latest()->limit(1),
            'followups' => fn ($q) => $q->whereNull('completed_at')->orderBy('due_at'),
        ]);

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('lead_no', 'like', "%{$search}%")
                    ->orWhere('contact_name', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('destination_name', 'like', "%{$search}%")
                    ->orWhereHas('agent', fn ($aq) => $aq->where('trading_name', 'like', "%{$search}%")->orWhere('legal_name', 'like', "%{$search}%"));
            });
        }

        if ($type = $request->string('lead_type')->trim()->toString()) {
            $query->where('lead_type', Lead::normalizeLeadType($type) ?? $type);
        }
        if ($ownerId = $request->string('owner_user_id')->trim()->toString()) {
            $query->where('owner_user_id', $ownerId);
        }
        if ($sourceId = $request->string('source_id')->trim()->toString()) {
            $query->where('source_id', $sourceId);
        }
        if ($from = $request->string('from')->trim()->toString()) {
            $query->whereDate('created_at', '>=', $from);
        }
        if ($to = $request->string('to')->trim()->toString()) {
            $query->whereDate('created_at', '<=', $to);
        }

        // Compute status counts before applying status filter so summary bar stays populated
        $countsQuery = clone $query;
        $statusCounts = $countsQuery
            ->selectRaw('status, COUNT(*) as cnt')
            ->groupBy('status')
            ->pluck('cnt', 'status')
            ->map(fn ($v) => (int) $v)
            ->toArray();
        $totalAll = array_sum($statusCounts);

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        $sortBy = in_array($request->input('sort_by'), ['lead_no', 'contact_name', 'status', 'priority', 'travel_start', 'created_at'], true)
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
                'total_all' => $totalAll,
                'status_counts' => $statusCounts,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->normalizeRequestLeadType($request);
        $data = $request->validate([
            'lead_type' => ['required', 'in:B2B,B2C'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id', 'required_if:lead_type,B2B'],
            'customer_id' => ['nullable', 'uuid', 'exists:customers,id'],
            'source_id' => ['nullable', 'uuid', 'exists:lead_sources,id'],
            'campaign' => ['nullable', 'string', 'max:120'],
            'salutation' => ['nullable', 'string', 'max:20'],
            'contact_name' => ['required', 'string', 'max:180'],
            'mobile' => ['required', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'destination_name' => ['nullable', 'string', 'max:180'],
            'travel_month' => ['nullable', 'string', 'max:20'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['required', 'integer', 'min:1', 'max:100'],
            'children' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'infants' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'rooms' => ['nullable', 'integer', 'min:1', 'max:100'],
            'hotel_category' => ['nullable', 'string', 'max:60'],
            'transport' => ['nullable', 'string', 'max:80'],
            'service_type' => ['nullable', 'string', 'max:60'],
            'budget' => ['nullable', 'numeric', 'min:0', 'max:999999999.99'],
            'special_requirements' => ['nullable', 'string', 'max:2000'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
            'owner_user_id' => ['nullable', 'uuid', 'exists:users,id'],
            'team' => ['nullable', 'string', 'max:80'],
            'destination_ids' => ['nullable', 'array'],
            'destination_ids.*' => ['uuid', 'exists:destinations,id'],
        ]);

        $company = Company::active();
        $mobile = $this->authService->normalizeMobile($data['mobile']);
        $email = !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null;

        $duplicates = $this->findDuplicates($mobile, $email);
        $ownerId = $data['owner_user_id'] ?? $user->id;

        $lead = DB::transaction(function () use ($data, $company, $mobile, $email, $ownerId, $user) {
            $leadNo = $this->numberingService->nextNumber($company->id, 'lead');

            $lead = Lead::create([
                'company_id' => $company->id,
                'lead_no' => $leadNo,
                'lead_type' => $data['lead_type'],
                'agent_id' => $data['agent_id'] ?? null,
                'customer_id' => $data['customer_id'] ?? null,
                'source_id' => $data['source_id'] ?? null,
                'campaign' => $data['campaign'] ?? null,
                'salutation' => $data['salutation'] ?? null,
                'contact_name' => $data['contact_name'],
                'mobile' => $mobile,
                'email' => $email,
                'destination_name' => $data['destination_name'] ?? null,
                'travel_month' => $data['travel_month'] ?? null,
                'travel_start' => $data['travel_start'] ?? null,
                'travel_end' => $data['travel_end'] ?? null,
                'adults' => $data['adults'],
                'children' => $data['children'] ?? 0,
                'infants' => $data['infants'] ?? 0,
                'rooms' => $data['rooms'] ?? null,
                'hotel_category' => $data['hotel_category'] ?? null,
                'transport' => $data['transport'] ?? null,
                'service_type' => $data['service_type'] ?? null,
                'budget' => $data['budget'] ?? null,
                'special_requirements' => $data['special_requirements'] ?? null,
                'priority' => $data['priority'] ?? 'medium',
                'status' => 'assigned',
                'owner_user_id' => $ownerId,
                'team' => $data['team'] ?? $user->employee?->department,
                'version' => 1,
            ]);

            if (!empty($data['destination_ids'])) {
                $lead->destinations()->sync($data['destination_ids']);
            }

            LeadAssignment::create([
                'lead_id' => $lead->id,
                'assigned_to' => $ownerId,
                'assigned_by' => $user->id,
                'assigned_at' => now(),
                'reason' => 'Initial lead ownership',
            ]);

            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $user->id,
                'type' => 'lead.created',
                'description' => "Lead {$leadNo} created",
                'occurred_at' => now(),
            ]);

            $this->auditService->log('lead.create', 'lead', $lead->id, null, $lead->toArray());

            return $lead;
        });

        return response()->json([
            'data' => $lead->load(['owner:id,name,email', 'source:id,name', 'destinations']),
            'meta' => [
                'duplicate_warning' => $duplicates->count() > 0,
                'duplicates' => $duplicates,
            ],
        ], 201);
    }

    public function show(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);
        $lead->load([
            'owner:id,name,email',
            'source:id,name',
            'agent:id,agent_code,legal_name,trading_name,contact_name,mobile,email,gstin,credit_limit,credit_days,status',
            'customer:id,customer_code,name,mobile,email',
            'destinations',
            'assignments.assignee:id,name',
            'followups.owner:id,name',
            'activities.actor:id,name',
            'notes.author:id,name',
            'quotations.package:id,package_code,name,duration_nights,duration_days',
            'quotations.items',
            'bookings.services',
            'bookings.travellers',
            'bookings.vouchers.reservation.hotel:id,name,address',
            'bookings.vouchers.reservation.supplier:id,name,mobile',
            'bookings.invoices.items',
            'bookings.receipts',
            'bookings.reservations.supplier:id,name',
            'bookings.reservations.hotel:id,name',
            'bookings.expenses',
        ]);

        $messages = Message::with('template:id,template_name,channel')
            ->where('related_type', 'lead')
            ->where('related_id', $lead->id)
            ->orderByDesc('created_at')
            ->limit(100)
            ->get();

        return response()->json([
            'data' => $lead,
            'meta' => [
                'messages' => $messages,
            ],
        ]);
    }

    public function update(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);
        $this->normalizeRequestLeadType($request);

        $data = $request->validate([
            'version' => ['required', 'integer', 'min:1'],
            'lead_type' => ['sometimes', 'in:B2B,B2C'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id'],
            'source_id' => ['nullable', 'uuid', 'exists:lead_sources,id'],
            'salutation' => ['nullable', 'string', 'max:20'],
            'contact_name' => ['sometimes', 'string', 'max:180'],
            'mobile' => ['sometimes', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'destination_name' => ['nullable', 'string', 'max:180'],
            'travel_month' => ['nullable', 'string', 'max:20'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'children' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'infants' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'rooms' => ['nullable', 'integer', 'min:1', 'max:100'],
            'hotel_category' => ['nullable', 'string', 'max:60'],
            'transport' => ['nullable', 'string', 'max:80'],
            'service_type' => ['nullable', 'string', 'max:60'],
            'budget' => ['nullable', 'numeric', 'min:0', 'max:999999999.99'],
            'special_requirements' => ['nullable', 'string', 'max:2000'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
            'owner_user_id' => ['nullable', 'uuid', 'exists:users,id'],
            'status' => ['sometimes', 'in:new,assigned,contacted,requirement_captured,quotation_in_progress,quoted,follow_up,converted,lost,closed,no_response,pipelined,invalid,postponed'],
            'destination_ids' => ['nullable', 'array'],
            'destination_ids.*' => ['uuid', 'exists:destinations,id'],
        ]);

        // X-07: Optimistic concurrency version check
        if ((int) $data['version'] !== (int) $lead->version) {
            throw new HttpException(409, 'Conflict: lead was modified by another user. Please refresh.');
        }

        if (($data['status'] ?? null) === 'lost' && empty($lead->lost_reason)) {
            throw ValidationException::withMessages(['lost_reason' => ['Lost reason is required when marking a lead lost.']]);
        }

        $before = $lead->toArray();
        $destinationIds = $data['destination_ids'] ?? null;
        $hasDestinationIds = array_key_exists('destination_ids', $data);
        unset($data['version'], $data['destination_ids']);

        if (isset($data['mobile'])) {
            $data['mobile'] = $this->authService->normalizeMobile($data['mobile']);
        }
        if (array_key_exists('email', $data)) {
            $data['email'] = !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null;
        }

        $lead->update([
            ...$data,
            'version' => $lead->version + 1,
        ]);

        if ($hasDestinationIds) {
            $lead->destinations()->sync($destinationIds ?? []);
        }

        LeadActivity::create([
            'lead_id' => $lead->id,
            'actor_id' => $request->user()->id,
            'type' => 'lead.updated',
            'description' => 'Lead details updated',
            'occurred_at' => now(),
        ]);

        $this->auditService->log('lead.update', 'lead', $lead->id, $before, $lead->fresh()->toArray());

        return response()->json(['data' => $lead->fresh(['owner:id,name,email', 'source:id,name', 'destinations'])]);
    }

    public function assign(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'assigned_user_id' => ['required', 'uuid', 'exists:users,id'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $before = ['owner_user_id' => $lead->owner_user_id, 'status' => $lead->status];

        DB::transaction(function () use ($request, $lead, $data) {
            $nextStatus = $lead->status === 'new' ? 'assigned' : $lead->status;
            $lead->update([
                'owner_user_id' => $data['assigned_user_id'],
                'status' => $nextStatus,
                'version' => $lead->version + 1,
            ]);

            LeadAssignment::create([
                'lead_id' => $lead->id,
                'assigned_to' => $data['assigned_user_id'],
                'assigned_by' => $request->user()->id,
                'assigned_at' => now(),
                'reason' => $data['reason'] ?? null,
            ]);

            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $request->user()->id,
                'type' => 'lead.assigned',
                'description' => 'Lead assigned to new owner',
                'meta_json' => ['assigned_to' => $data['assigned_user_id'], 'reason' => $data['reason'] ?? null],
                'occurred_at' => now(),
            ]);

            NotificationRecord::create([
                'company_id' => $lead->company_id,
                'recipient_user_id' => $data['assigned_user_id'],
                'channel' => 'in_app',
                'title' => "Lead Assigned: {$lead->lead_no}",
                'message' => "You have been assigned enquiry {$lead->lead_no} ({$lead->contact_name}).",
                'related_type' => 'lead',
                'related_id' => $lead->id,
                'status' => 'unread',
            ]);
        });

        $this->auditService->log('lead.assign', 'lead', $lead->id, $before, [
            'owner_user_id' => $data['assigned_user_id'],
            'reason' => $data['reason'] ?? null,
        ]);

        return response()->json(['data' => $lead->fresh(['owner:id,name,email'])]);
    }

    public function addFollowup(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'due_at' => ['required', 'date'],
            'channel' => ['required', 'in:phone,whatsapp,email,meeting'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $followup = DB::transaction(function () use ($request, $lead, $data) {
            $followup = Followup::create([
                'company_id' => $lead->company_id,
                'lead_id' => $lead->id,
                'owner_id' => $lead->owner_user_id ?? $request->user()->id,
                'due_at' => $data['due_at'],
                'channel' => $data['channel'],
                'notes' => $data['notes'] ?? null,
            ]);

            $lead->update([
                'next_followup_at' => $data['due_at'],
                'status' => in_array($lead->status, ['new', 'assigned'], true) ? 'follow_up' : $lead->status,
                'version' => $lead->version + 1,
            ]);

            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $request->user()->id,
                'type' => 'followup.scheduled',
                'description' => "Follow-up scheduled via {$data['channel']}",
                'occurred_at' => now(),
            ]);

            return $followup;
        });

        $this->auditService->log('lead.followup_create', 'followup', $followup->id, null, $followup->toArray());

        return response()->json(['data' => $followup], 201);
    }

    public function completeFollowup(Request $request, Followup $followup): JsonResponse
    {
        $lead = $followup->lead;
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'outcome' => ['required', 'string', 'max:500'],
        ]);

        $followup->update([
            'outcome' => $data['outcome'],
            'completed_at' => now(),
        ]);

        LeadActivity::create([
            'lead_id' => $lead->id,
            'actor_id' => $request->user()->id,
            'type' => 'followup.completed',
            'description' => "Follow-up completed: {$data['outcome']}",
            'occurred_at' => now(),
        ]);

        $this->auditService->log('lead.followup_complete', 'followup', $followup->id, null, $followup->fresh()->toArray());

        return response()->json(['data' => $followup->fresh()]);
    }

    public function convert(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        if ($lead->status === 'converted') {
            throw new HttpException(400, 'Lead is already converted.');
        }

        $before = $lead->toArray();

        DB::transaction(function () use ($request, $lead) {
            $customerId = $lead->customer_id;

            if (Lead::normalizeLeadType($lead->lead_type) === 'B2C' && !$customerId) {
                $customer = Customer::create([
                    'company_id' => $lead->company_id,
                    'customer_code' => 'CUST-' . strtoupper(Str::random(6)),
                    'name' => $lead->contact_name,
                    'mobile' => $lead->mobile,
                    'email' => $lead->email,
                    'status' => 'active',
                ]);
                $customerId = $customer->id;
            }

            $lead->update([
                'customer_id' => $customerId,
                'status' => 'converted',
                'version' => $lead->version + 1,
            ]);

            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $request->user()->id,
                'type' => 'lead.converted',
                'description' => "Lead {$lead->lead_no} converted",
                'meta_json' => ['customer_id' => $customerId],
                'occurred_at' => now(),
            ]);
        });

        $after = $lead->fresh()->toArray();
        $this->auditService->log('lead.convert', 'lead', $lead->id, $before, $after);

        return response()->json(['data' => $lead->fresh(['customer:id,customer_code,name', 'agent:id,agent_code,trading_name'])]);
    }

    public function markLost(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'lost_reason' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        $before = ['status' => $lead->status];
        $lead->update([
            'status' => 'lost',
            'lost_reason' => $data['lost_reason'],
            'version' => $lead->version + 1,
        ]);

        LeadActivity::create([
            'lead_id' => $lead->id,
            'actor_id' => $request->user()->id,
            'type' => 'lead.marked_lost',
            'description' => "Lead marked lost: {$data['lost_reason']}",
            'occurred_at' => now(),
        ]);

        $this->auditService->log('lead.mark_lost', 'lead', $lead->id, $before, [
            'status' => 'lost',
            'lost_reason' => $data['lost_reason'],
        ]);

        return response()->json(['data' => $lead->fresh()]);
    }

    public function duplicates(Request $request): JsonResponse
    {
        $mobile = $request->filled('mobile') ? $this->authService->normalizeMobile($request->input('mobile')) : null;
        $email = $request->filled('email') ? $this->authService->normalizeEmail($request->input('email')) : null;

        return response()->json([
            'data' => $this->findDuplicates($mobile, $email),
        ]);
    }

    public function export(Request $request): JsonResponse
    {
        $leads = $this->scopedQuery($request->user())
            ->with(['owner:id,name', 'source:id,name'])
            ->orderByDesc('created_at')
            ->limit(1000)
            ->get();

        return response()->json(['data' => $leads]);
    }

    public function addNote(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'body' => ['required', 'string', 'min:1', 'max:2000'],
        ]);

        $note = DB::transaction(function () use ($request, $lead, $data) {
            $note = LeadNote::create([
                'lead_id' => $lead->id,
                'author_id' => $request->user()->id,
                'body' => trim($data['body']),
            ]);

            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $request->user()->id,
                'type' => 'lead.note_added',
                'description' => 'Note added: ' . Str::limit(trim($data['body']), 120),
                'occurred_at' => now(),
            ]);

            return $note;
        });

        $this->auditService->log('lead.note_create', 'lead_note', $note->id, null, $note->toArray());

        return response()->json(['data' => $note->load('author:id,name')], 201);
    }

    public function updateStatus(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'status' => ['required', 'in:new,assigned,contacted,requirement_captured,quotation_in_progress,quoted,follow_up,converted,lost,closed,no_response,pipelined,invalid,postponed'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);

        if (in_array($data['status'], ['lost', 'invalid'], true) && empty(trim((string) ($data['note'] ?? ''))) && empty($lead->lost_reason)) {
            throw ValidationException::withMessages(['note' => ['Please enter a note/reason for marking this query ' . $data['status'] . '.']]);
        }

        $before = ['status' => $lead->status];
        $noteText = trim((string) ($data['note'] ?? ''));

        DB::transaction(function () use ($request, $lead, $data, $noteText) {
            $updates = [
                'status' => $data['status'],
                'version' => $lead->version + 1,
            ];
            if (in_array($data['status'], ['lost', 'invalid'], true) && $noteText !== '') {
                $updates['lost_reason'] = $noteText;
            }
            $lead->update($updates);

            if ($noteText !== '') {
                LeadNote::create([
                    'lead_id' => $lead->id,
                    'author_id' => $request->user()->id,
                    'body' => "[Status → {$data['status']}] {$noteText}",
                ]);
            }

            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $request->user()->id,
                'type' => 'lead.status_changed',
                'description' => "Query status changed to {$data['status']}" . ($noteText !== '' ? ": {$noteText}" : ''),
                'occurred_at' => now(),
            ]);
        });

        $this->auditService->log('lead.status_change', 'lead', $lead->id, $before, ['status' => $data['status']]);

        return response()->json(['data' => $lead->fresh()]);
    }

    public function bulkAssign(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lead_ids' => ['required', 'array', 'min:1', 'max:100'],
            'lead_ids.*' => ['uuid', 'exists:leads,id'],
            'assigned_user_id' => ['required', 'uuid', 'exists:users,id'],
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        $user = $request->user();
        $leads = $this->scopedQuery($user)->whereIn('id', $data['lead_ids'])->get();

        DB::transaction(function () use ($leads, $data, $user) {
            foreach ($leads as $lead) {
                $nextStatus = $lead->status === 'new' ? 'assigned' : $lead->status;
                $lead->update([
                    'owner_user_id' => $data['assigned_user_id'],
                    'status' => $nextStatus,
                    'version' => $lead->version + 1,
                ]);
                LeadAssignment::create([
                    'lead_id' => $lead->id,
                    'assigned_to' => $data['assigned_user_id'],
                    'assigned_by' => $user->id,
                    'assigned_at' => now(),
                    'reason' => $data['reason'] ?? 'Bulk assignment',
                ]);
                LeadActivity::create([
                    'lead_id' => $lead->id,
                    'actor_id' => $user->id,
                    'type' => 'lead.assigned',
                    'description' => 'Lead bulk-assigned to new owner',
                    'occurred_at' => now(),
                ]);
                NotificationRecord::create([
                    'company_id' => $lead->company_id,
                    'recipient_user_id' => $data['assigned_user_id'],
                    'channel' => 'in_app',
                    'title' => "Lead Assigned: {$lead->lead_no}",
                    'message' => "You have been assigned enquiry {$lead->lead_no} ({$lead->contact_name}).",
                    'related_type' => 'lead',
                    'related_id' => $lead->id,
                    'status' => 'unread',
                ]);
            }
        });

        return response()->json(['data' => ['updated' => $leads->count()]]);
    }

    public function bulkDelete(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lead_ids' => ['required', 'array', 'min:1', 'max:100'],
            'lead_ids.*' => ['uuid', 'exists:leads,id'],
        ]);

        $leads = $this->scopedQuery($request->user())->whereIn('id', $data['lead_ids'])->get();
        $deleted = 0;
        DB::transaction(function () use ($leads, &$deleted) {
            foreach ($leads as $lead) {
                if ($lead->quotations()->exists() || $lead->bookings()->exists()) {
                    continue;
                }
                $lead->delete();
                $deleted++;
            }
        });

        return response()->json(['data' => ['deleted' => $deleted]]);
    }

    public function sendSupplierEnquiry(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'vendor_ids' => ['required', 'array', 'min:1', 'max:30'],
            'vendor_ids.*' => ['uuid', 'exists:vendors,id'],
            'subject' => ['required', 'string', 'max:200'],
            'body' => ['required', 'string', 'max:4000'],
        ]);

        $vendors = Vendor::where('company_id', $lead->company_id)->whereIn('id', $data['vendor_ids'])->get();
        $sent = [];

        foreach ($vendors as $vendor) {
            $channel = $vendor->email ? 'email' : ($vendor->mobile ? 'whatsapp' : null);
            $recipient = $vendor->email ?: $vendor->mobile;
            if (!$recipient || !$channel) {
                continue;
            }
            $msg = $this->commService->dispatchMessage([
                'recipient' => $recipient,
                'channel' => $channel,
                'body' => "[SUPPLIER ENQUIRY · {$vendor->name} · Subject: {$data['subject']}]\n\n{$data['body']}",
                'related_type' => 'lead',
                'related_id' => $lead->id,
            ], $request->user());
            $sent[] = $msg->id;
        }

        if (count($sent) > 0) {
            LeadActivity::create([
                'lead_id' => $lead->id,
                'actor_id' => $request->user()->id,
                'type' => 'lead.supplier_enquiry',
                'description' => 'Sent rate enquiry to ' . count($sent) . ' supplier(s): ' . $vendors->pluck('name')->implode(', '),
                'occurred_at' => now(),
            ]);
        }

        return response()->json(['data' => ['sent_count' => count($sent), 'message_ids' => $sent]], 201);
    }

    private function findDuplicates(?string $mobile, ?string $email)
    {
        if (!$mobile && !$email) {
            return collect();
        }

        return $this->scopeCompany(Lead::query())
            ->where(function ($q) use ($mobile, $email) {
                if ($mobile) {
                    $q->orWhere('mobile', $mobile);
                }
                if ($email) {
                    $q->orWhere('email', $email);
                }
            })
            ->select('id', 'lead_no', 'contact_name', 'mobile', 'email', 'status', 'created_at')
            ->limit(10)
            ->get();
    }

    private function scopedQuery(User $user)
    {
        $query = $this->scopeCompany(Lead::query(), $user);
        $scope = $user->permissionScope('leads', 'view');

        if ($scope === 'own') {
            $query->where('owner_user_id', $user->id);
        } elseif ($scope === 'team') {
            $team = $user->employee?->department;
            $query->where(function ($q) use ($user, $team) {
                $q->where('owner_user_id', $user->id);
                if ($team) {
                    $q->orWhere('team', $team);
                }
            });
        }

        return $query;
    }

    private function normalizeRequestLeadType(Request $request): void
    {
        if ($request->exists('lead_type') && $request->input('lead_type') !== null) {
            $request->merge([
                'lead_type' => Lead::normalizeLeadType((string) $request->input('lead_type')),
            ]);
        }
    }

    private function authorizeLeadAccess(User $user, Lead $lead): void
    {
        $this->ensureSameTenant($lead, $user);
        $scope = $user->permissionScope('leads', 'view');

        if ($scope === 'own') {
            if ($lead->owner_user_id !== $user->id) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s lead.');
            }
        } elseif ($scope === 'team') {
            $team = $user->employee?->department;
            $isOwn = $lead->owner_user_id === $user->id;
            $isTeam = $team && $lead->team === $team;
            if (!$isOwn && !$isTeam) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s lead.');
            }
        }
    }
}
