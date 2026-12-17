<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserStoreRequest;
use App\Http\Requests\UserUpdateRequest;
use App\Models\Company;
use App\Models\Employee;
use App\Models\User;
use App\Services\AuditService;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    public function __construct(
        private readonly AuthService $authService,
        private readonly AuditService $auditService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(User::with(['roles', 'employee']), $request->user());

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('mobile', 'like', "%{$search}%");
            });
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        if ($roleId = $request->string('role_id')->trim()->toString()) {
            $query->whereHas('roles', fn ($q) => $q->where('roles.id', $roleId));
        }

        $sortBy = in_array($request->input('sort_by'), ['name', 'email', 'status', 'last_login_at', 'created_at'], true)
            ? $request->input('sort_by')
            : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';

        $paginated = $query->orderBy($sortBy, $sortDir)->paginate($perPage);

        return response()->json([
            'data' => $paginated->getCollection()->map(fn (User $u) => $this->formatUser($u)),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function store(UserStoreRequest $request): JsonResponse
    {
        $company = Company::active();
        $email = $this->authService->normalizeEmail($request->input('email'));
        $mobile = $request->filled('mobile') ? $this->authService->normalizeMobile($request->input('mobile')) : null;

        if (User::withTrashed()->where('email', $email)->exists()) {
            throw ValidationException::withMessages(['email' => ['Email is already registered.']]);
        }
        if ($mobile && User::withTrashed()->where('mobile', $mobile)->exists()) {
            throw ValidationException::withMessages(['mobile' => ['Mobile number is already registered.']]);
        }

        $user = DB::transaction(function () use ($request, $company, $email, $mobile) {
            $user = User::create([
                'company_id' => $company->id,
                'name' => $request->input('name'),
                'email' => $email,
                'mobile' => $mobile,
                'password_hash' => Hash::make($request->input('password')),
                'status' => $request->input('status', 'active'),
                'mfa_enabled' => $request->boolean('mfa_enabled', false),
            ]);

            $primaryId = $request->input('primary_role_id') ?? $request->input('role_ids')[0];
            $syncData = [];
            foreach ($request->input('role_ids') as $roleId) {
                $syncData[$roleId] = ['is_primary' => $roleId === $primaryId];
            }
            $user->roles()->sync($syncData);

            if ($request->filled('employee_code')) {
                Employee::create([
                    'company_id' => $company->id,
                    'user_id' => $user->id,
                    'employee_code' => $request->input('employee_code'),
                    'department' => $request->input('department'),
                    'designation' => $request->input('designation'),
                    'status' => 'active',
                ]);
            }

            $this->auditService->log('user.create', 'user', $user->id, null, $this->formatUser($user->fresh(['roles', 'employee'])));

            return $user;
        });

        return response()->json(['data' => $this->formatUser($user->fresh(['roles', 'employee']))], 201);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json(['data' => $this->formatUser($user->load(['roles', 'employee']))]);
    }

    public function update(UserUpdateRequest $request, User $user): JsonResponse
    {
        $before = $this->formatUser($user->load(['roles', 'employee']));

        $email = $request->filled('email') ? $this->authService->normalizeEmail($request->input('email')) : $user->email;
        $mobile = $request->has('mobile')
            ? ($request->filled('mobile') ? $this->authService->normalizeMobile($request->input('mobile')) : null)
            : $user->mobile;

        if ($email !== $user->email && User::withTrashed()->where('email', $email)->where('id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages(['email' => ['Email is already registered.']]);
        }
        if ($mobile && $mobile !== $user->mobile && User::withTrashed()->where('mobile', $mobile)->where('id', '!=', $user->id)->exists()) {
            throw ValidationException::withMessages(['mobile' => ['Mobile number is already registered.']]);
        }

        DB::transaction(function () use ($request, $user, $email, $mobile) {
            $wasActive = $user->status === 'active';
            $newStatus = $request->input('status', $user->status);

            $user->update([
                'name' => $request->input('name', $user->name),
                'email' => $email,
                'mobile' => $mobile,
                'status' => $newStatus,
                'mfa_enabled' => $request->has('mfa_enabled') ? $request->boolean('mfa_enabled') : $user->mfa_enabled,
            ]);

            if ($wasActive && $newStatus !== 'active') {
                $this->authService->revokeAllForUser($user->id);
            }

            if ($request->has('role_ids')) {
                $roleIds = $request->input('role_ids');
                $primaryId = $request->input('primary_role_id') ?? $roleIds[0];
                $syncData = [];
                foreach ($roleIds as $roleId) {
                    $syncData[$roleId] = ['is_primary' => $roleId === $primaryId];
                }
                $user->roles()->sync($syncData);
            }

            if ($user->employee && ($request->has('department') || $request->has('designation'))) {
                $user->employee->update([
                    'department' => $request->input('department', $user->employee->department),
                    'designation' => $request->input('designation', $user->employee->designation),
                ]);
            }
        });

        $after = $this->formatUser($user->fresh(['roles', 'employee']));
        $this->auditService->log('user.update', 'user', $user->id, $before, $after);

        return response()->json(['data' => $after]);
    }

    public function deactivate(Request $request, User $user): JsonResponse
    {
        $this->ensureSameTenant($user, $request->user());
        $before = ['status' => $user->status];

        DB::transaction(function () use ($user) {
            $user->update(['status' => 'inactive']);
            $revoked = $this->authService->revokeAllForUser($user->id);
            $this->auditService->log('user.deactivate', 'user', $user->id, ['status' => 'active'], [
                'status' => 'inactive',
                'revoked_tokens' => $revoked,
            ]);
        });

        return response()->json(['data' => $this->formatUser($user->fresh(['roles', 'employee']))]);
    }

    public function resetPassword(Request $request, User $user): JsonResponse
    {
        $this->ensureSameTenant($user, $request->user());
        $validated = $request->validate([
            'password' => ['required', 'string', 'min:8', 'max:128'],
        ]);

        DB::transaction(function () use ($user, $validated) {
            $user->update(['password_hash' => Hash::make($validated['password'])]);
            $this->authService->revokeAllForUser($user->id);
            $this->auditService->log('user.admin_reset_password', 'user', $user->id);
        });

        return response()->json(['data' => ['message' => 'User password reset and sessions revoked.']]);
    }

    public function revokeSessions(Request $request, User $user): JsonResponse
    {
        $this->ensureSameTenant($user, $request->user());
        $count = $this->authService->revokeAllForUser($user->id);
        $this->auditService->log('user.revoke_sessions', 'user', $user->id, null, ['revoked_count' => $count]);

        return response()->json(['data' => ['revoked_count' => $count]]);
    }

    private function formatUser(User $u): array
    {
        return [
            'id' => $u->id,
            'company_id' => $u->company_id,
            'name' => $u->name,
            'email' => $u->email,
            'mobile' => $u->mobile,
            'status' => $u->status,
            'mfa_enabled' => $u->mfa_enabled,
            'last_login_at' => $u->last_login_at?->toIso8601String(),
            'created_at' => $u->created_at?->toIso8601String(),
            'roles' => $u->roles->map(fn ($r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
                'is_primary' => (bool) $r->pivot->is_primary,
            ])->values(),
            'employee' => $u->employee ? [
                'id' => $u->employee->id,
                'employee_code' => $u->employee->employee_code,
                'department' => $u->employee->department,
                'designation' => $u->employee->designation,
            ] : null,
        ];
    }
}
