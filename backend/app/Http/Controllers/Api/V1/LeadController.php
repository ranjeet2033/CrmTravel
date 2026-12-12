<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Followup;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadAssignment;
use App\Models\NotificationRecord;
use App\Models\User;
use App\Services\AuditService;
use App\Services\AuthService;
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
        private readonly NumberingService $numberingService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopedQuery($user)->with(['owner:id,name,email', 'source:id,name', 'agent:id,trading_name', 'customer:id,name']);

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('lead_no', 'like', "%{$search}%")
                    ->orWhere('contact_name', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($type = $request->string('lead_type')->trim()->toString()) {
            $query->where('lead_type', $type);
        }
        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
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
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validate([
            'lead_type' => ['required', 'in:B2B,B2C'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id', 'required_if:lead_type,B2B'],
            'customer_id' => ['nullable', 'uuid', 'exists:customers,id'],
            'source_id' => ['nullable', 'uuid', 'exists:lead_sources,id'],
            'campaign' => ['nullable', 'string', 'max:120'],
            'contact_name' => ['required', 'string', 'max:180'],
            'mobile' => ['required', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['required', 'integer', 'min:1', 'max:100'],
            'children' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'infants' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'rooms' => ['nullable', 'integer', 'min:1', 'max:100'],
            'hotel_category' => ['nullable', 'string', 'max:60'],
            'transport' => ['nullable', 'string', 'max:80'],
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
                'contact_name' => $data['contact_name'],
                'mobile' => $mobile,
                'email' => $email,
                'travel_start' => $data['travel_start'] ?? null,
                'travel_end' => $data['travel_end'] ?? null,
                'adults' => $data['adults'],
                'children' => $data['children'] ?? 0,
                'infants' => $data['infants'] ?? 0,
                'rooms' => $data['rooms'] ?? null,
                'hotel_category' => $data['hotel_category'] ?? null,
                'transport' => $data['transport'] ?? null,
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
            'agent:id,agent_code,trading_name',
            'customer:id,customer_code,name',
            'destinations',
            'assignments.assignee:id,name',
            'followups.owner:id,name',
            'activities.actor:id,name',
        ]);

        return response()->json(['data' => $lead]);
    }

    public function update(Request $request, Lead $lead): JsonResponse
    {
        $this->authorizeLeadAccess($request->user(), $lead);

        $data = $request->validate([
            'version' => ['required', 'integer', 'min:1'],
            'contact_name' => ['sometimes', 'string', 'max:180'],
            'mobile' => ['sometimes', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'children' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'infants' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'rooms' => ['nullable', 'integer', 'min:1', 'max:100'],
            'hotel_category' => ['nullable', 'string', 'max:60'],
            'transport' => ['nullable', 'string', 'max:80'],
            'budget' => ['nullable', 'numeric', 'min:0', 'max:999999999.99'],
            'special_requirements' => ['nullable', 'string', 'max:2000'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
            'status' => ['sometimes', 'in:new,assigned,contacted,requirement_captured,quotation_in_progress,quoted,follow_up,converted,lost,closed'],
        ]);

        // X-07: Optimistic concurrency version check
        if ((int) $data['version'] !== (int) $lead->version) {
            throw new HttpException(409, 'Conflict: lead was modified by another user. Please refresh.');
        }

        if (($data['status'] ?? null) === 'lost' && empty($lead->lost_reason)) {
            throw ValidationException::withMessages(['lost_reason' => ['Lost reason is required when marking a lead lost.']]);
        }

        $before = $lead->toArray();
        unset($data['version']);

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

            if ($lead->lead_type === 'B2C' && !$customerId) {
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

    private function findDuplicates(?string $mobile, ?string $email)
    {
        if (!$mobile && !$email) {
            return collect();
        }

        return Lead::query()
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
        $query = Lead::query();

        // X-08 / BR-011: Sales Executive sees only own or team leads
        if ($user->hasRole('sales_executive')) {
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

    private function authorizeLeadAccess(User $user, Lead $lead): void
    {
        if ($user->hasRole('sales_executive')) {
            $team = $user->employee?->department;
            $isOwn = $lead->owner_user_id === $user->id;
            $isTeam = $team && $lead->team === $team;
            if (!$isOwn && !$isTeam) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s lead.');
            }
        }
    }
}
