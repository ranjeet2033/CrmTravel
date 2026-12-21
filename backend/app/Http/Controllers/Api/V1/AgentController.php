<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\AgentStoreRequest;
use App\Http\Requests\AgentUpdateRequest;
use App\Models\Agent;
use App\Models\AgentDocument;
use App\Models\AgentRate;
use App\Models\AgentUserLink;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Invoice;
use App\Models\Receipt;
use App\Models\Refund;
use App\Models\Role;
use App\Models\User;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\SettlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AgentController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly SettlementService $settlementService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(Agent::query(), $user);

        // BR-011: B2B Agent portal users see only their own linked agent(s)
        if ($user->hasRole('b2b_agent')) {
            $agentIds = AgentUserLink::where('user_id', $user->id)->pluck('agent_id');
            $query->whereIn('id', $agentIds);
        }

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('agent_code', 'like', "%{$search}%")
                    ->orWhere('legal_name', 'like', "%{$search}%")
                    ->orWhere('trading_name', 'like', "%{$search}%")
                    ->orWhere('gstin', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        if ($kyc = $request->string('kyc_status')->trim()->toString()) {
            $query->where('kyc_status', $kyc);
        }

        $sortBy = in_array($request->input('sort_by'), ['agent_code', 'trading_name', 'kyc_status', 'status', 'created_at'], true)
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

    public function store(AgentStoreRequest $request): JsonResponse
    {
        $company = Company::active();
        $data = $request->validated();

        if (Agent::withTrashed()->where('company_id', $company->id)->where('agent_code', $data['agent_code'])->exists()) {
            throw ValidationException::withMessages(['agent_code' => ['Agent code already exists.']]);
        }

        if (!empty($data['gstin']) && Agent::withTrashed()->where('gstin', $data['gstin'])->exists()) {
            throw ValidationException::withMessages(['gstin' => ['GSTIN is already registered to another agent.']]);
        }

        $agent = Agent::create([
            'company_id' => $company->id,
            ...$data,
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
            'email' => $this->authService->normalizeEmail($data['email']),
            'kyc_status' => 'pending',
            'status' => 'active',
        ]);

        $this->auditService->log('agent.create', 'agent', $agent->id, null, $agent->toArray());

        return response()->json(['data' => $agent], 201);
    }

    public function show(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $agent->load(['rates', 'documents.file', 'userLinks.user:id,name,email,status']);
        return response()->json(['data' => $agent]);
    }

    public function update(AgentUpdateRequest $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $data = $request->validated();

        if (!empty($data['gstin']) && $data['gstin'] !== $agent->gstin) {
            if (Agent::withTrashed()->where('gstin', $data['gstin'])->where('id', '!=', $agent->id)->exists()) {
                throw ValidationException::withMessages(['gstin' => ['GSTIN is already registered to another agent.']]);
            }
        }

        $before = $agent->toArray();
        if (isset($data['mobile'])) {
            $data['mobile'] = $this->authService->normalizeMobile($data['mobile']);
        }
        if (isset($data['email'])) {
            $data['email'] = $this->authService->normalizeEmail($data['email']);
        }

        $agent->update($data);
        $after = $agent->fresh()->toArray();
        $this->auditService->log('agent.update', 'agent', $agent->id, $before, $after);

        return response()->json(['data' => $after]);
    }

    public function destroy(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $before = $agent->toArray();
        $agent->delete();
        $this->auditService->log('agent.delete', 'agent', $agent->id, $before, null);
        return response()->json(['data' => ['message' => 'Agent archived.']]);
    }

    public function verify(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $before = ['kyc_status' => $agent->kyc_status];
        $agent->update(['kyc_status' => 'verified']);
        $this->auditService->log('agent.verify', 'agent', $agent->id, $before, ['kyc_status' => 'verified']);
        return response()->json(['data' => $agent->fresh()]);
    }

    public function approve(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $before = ['kyc_status' => $agent->kyc_status];
        $agent->update(['kyc_status' => 'approved', 'status' => 'active']);
        $this->auditService->log('agent.approve', 'agent', $agent->id, $before, ['kyc_status' => 'approved']);
        return response()->json(['data' => $agent->fresh()]);
    }

    public function reject(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $validated = $request->validate(['remarks' => ['nullable', 'string', 'max:500']]);
        $before = ['kyc_status' => $agent->kyc_status];
        $agent->update(['kyc_status' => 'rejected']);
        $this->auditService->log('agent.reject', 'agent', $agent->id, $before, [
            'kyc_status' => 'rejected',
            'remarks' => $validated['remarks'] ?? null,
        ]);
        return response()->json(['data' => $agent->fresh()]);
    }

    public function block(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $before = ['status' => $agent->status];
        DB::transaction(function () use ($agent) {
            $agent->update(['status' => 'blocked']);
            $userIds = AgentUserLink::where('agent_id', $agent->id)->pluck('user_id');
            foreach ($userIds as $uid) {
                $this->authService->revokeAllForUser($uid);
            }
        });
        $this->auditService->log('agent.block', 'agent', $agent->id, $before, ['status' => 'blocked']);
        return response()->json(['data' => $agent->fresh()]);
    }

    public function createLogin(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'email' => ['sometimes', 'email', 'max:191'],
            'mobile' => ['nullable', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
            'portal_role' => ['sometimes', 'string', 'max:40'],
        ]);

        $email = $this->authService->normalizeEmail($validated['email'] ?? $agent->email);
        if (User::withTrashed()->where('email', $email)->exists()) {
            throw ValidationException::withMessages(['email' => ['Email is already registered to a user.']]);
        }

        $b2bRole = Role::where('company_id', $agent->company_id)->where('slug', 'b2b_agent')->first()
            ?? Role::where('slug', 'b2b_agent')->firstOrFail();

        $link = DB::transaction(function () use ($validated, $agent, $email, $b2bRole) {
            $user = User::create([
                'company_id' => $agent->company_id,
                'name' => $validated['name'] ?? $agent->contact_name,
                'email' => $email,
                'mobile' => !empty($validated['mobile']) ? $this->authService->normalizeMobile($validated['mobile']) : null,
                'password_hash' => Hash::make($validated['password']),
                'status' => 'active',
            ]);

            $user->roles()->attach($b2bRole->id, ['is_primary' => true]);

            $link = AgentUserLink::create([
                'company_id' => $agent->company_id,
                'user_id' => $user->id,
                'agent_id' => $agent->id,
                'portal_role' => $validated['portal_role'] ?? 'agent_admin',
            ]);

            $this->auditService->log('agent.create_login', 'agent', $agent->id, null, [
                'user_id' => $user->id,
                'email' => $user->email,
                'portal_role' => $link->portal_role,
            ]);

            return $link->load('user:id,name,email,status');
        });

        return response()->json(['data' => $link], 201);
    }

    public function linkUser(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        if ($agent->status !== 'active') {
            throw ValidationException::withMessages([
                'agent' => ['Cannot link portal users to an inactive or blocked agent organisation.'],
            ]);
        }

        $validated = $request->validate([
            'user_id' => ['required', 'uuid'],
            'portal_role' => ['sometimes', 'string', 'max:40'],
        ]);

        $targetUser = User::where('id', $validated['user_id'])
            ->where('company_id', $agent->company_id)
            ->first();

        if (!$targetUser || !$targetUser->isActive()) {
            throw ValidationException::withMessages([
                'user_id' => ['Selected user must be an active user in the same company.'],
            ]);
        }

        if (AgentUserLink::where('user_id', $targetUser->id)->where('agent_id', $agent->id)->exists()) {
            throw ValidationException::withMessages([
                'user_id' => ['This user is already linked to this agent organisation.'],
            ]);
        }

        $otherActiveLink = AgentUserLink::where('user_id', $targetUser->id)
            ->where('company_id', $agent->company_id)
            ->where('agent_id', '!=', $agent->id)
            ->with('agent')
            ->get()
            ->first(fn (AgentUserLink $l) => $l->agent && !$l->agent->trashed() && $l->agent->status === 'active');

        if ($otherActiveLink) {
            throw ValidationException::withMessages([
                'user_id' => ["This user is already linked to active agency {$otherActiveLink->agent->agent_code}. Unlink first before reassigning."],
            ]);
        }

        $b2bRole = Role::where('company_id', $agent->company_id)->where('slug', 'b2b_agent')->first()
            ?? Role::where('slug', 'b2b_agent')->firstOrFail();

        $link = DB::transaction(function () use ($agent, $targetUser, $b2bRole, $validated) {
            if (!$targetUser->roles()->where('roles.id', $b2bRole->id)->exists()) {
                $targetUser->roles()->attach($b2bRole->id, [
                    'is_primary' => !$targetUser->roles()->exists(),
                ]);
            }

            $link = AgentUserLink::create([
                'company_id' => $agent->company_id,
                'user_id' => $targetUser->id,
                'agent_id' => $agent->id,
                'portal_role' => $validated['portal_role'] ?? 'agent_admin',
            ]);

            $this->auditService->log('agent.link_user', 'agent', $agent->id, null, [
                'user_id' => $targetUser->id,
                'email' => $targetUser->email,
                'portal_role' => $link->portal_role,
            ]);

            return $link->load('user:id,name,email,status');
        });

        return response()->json(['data' => $link], 201);
    }

    public function unlinkUser(Request $request, Agent $agent, AgentUserLink $link): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        if ($link->agent_id !== $agent->id || (string) $link->company_id !== (string) $agent->company_id) {
            throw new HttpException(404, 'User link not found for this agent organisation.');
        }

        $before = $link->toArray();
        $link->delete();
        $this->auditService->log('agent.unlink_user', 'agent', $agent->id, $before, null);

        return response()->json(['data' => ['message' => 'User unlinked from agent organisation.']]);
    }

    public function addRate(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $validated = $request->validate([
            'rule' => ['required', 'array'],
            'effective_from' => ['required', 'date'],
            'effective_to' => ['nullable', 'date', 'after_or_equal:effective_from'],
        ]);

        $rate = AgentRate::create([
            'company_id' => $agent->company_id,
            'agent_id' => $agent->id,
            'rule' => $validated['rule'],
            'effective_from' => $validated['effective_from'],
            'effective_to' => $validated['effective_to'] ?? null,
        ]);

        $this->auditService->log('agent.rate_create', 'agent_rate', $rate->id, null, $rate->toArray());

        return response()->json(['data' => $rate], 201);
    }

    public function addDocument(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);
        $validated = $request->validate([
            'file_id' => ['required', 'uuid', 'exists:files,id'],
            'type' => ['required', 'string', 'max:60'],
            'remarks' => ['nullable', 'string', 'max:500'],
        ]);

        $doc = AgentDocument::create([
            'company_id' => $agent->company_id,
            'agent_id' => $agent->id,
            'file_id' => $validated['file_id'],
            'type' => $validated['type'],
            'verification_status' => 'pending',
            'remarks' => $validated['remarks'] ?? null,
        ]);

        $this->auditService->log('agent.document_add', 'agent_document', $doc->id, null, $doc->toArray());

        return response()->json(['data' => $doc->load('file')], 201);
    }

    public function ledger(Request $request, Agent $agent): JsonResponse
    {
        $this->authorizeAgentAccess($request->user(), $agent);

        $invoices = Invoice::where('agent_id', $agent->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $receipts = Receipt::where('party_type', 'agent')->where('party_id', $agent->id)->orderBy('receipt_date')->get();
        $notes = CreditDebitNote::where('party_type', 'agent')->where('party_id', $agent->id)->orderBy('note_date')->get();
        $refunds = Refund::where('party_type', 'agent')->where('party_id', $agent->id)->where('status', 'approved')->get();
        $closing = $this->settlementService->agentExposure($agent->id);

        return response()->json([
            'data' => [
                'agent_id' => $agent->id,
                'agent_code' => $agent->agent_code,
                'currency_code' => 'INR',
                'opening_balance' => '0.00',
                'invoices' => $invoices,
                'receipts' => $receipts,
                'credit_debit_notes' => $notes,
                'refunds' => $refunds,
                'closing_balance' => $closing,
            ],
        ]);
    }

    private function authorizeAgentAccess(User $user, Agent $agent): void
    {
        $this->ensureSameTenant($agent, $user);
        if ($user->hasRole('b2b_agent')) {
            $linked = AgentUserLink::where('user_id', $user->id)
                ->where('agent_id', $agent->id)
                ->exists();
            if (!$linked) {
                throw new HttpException(403, 'Forbidden: cannot access another agent organisation.');
            }
        }
    }
}
