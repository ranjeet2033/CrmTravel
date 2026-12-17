<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Role;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class RoleController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $roles = $this->scopeCompany(Role::withCount(['users', 'permissions']), $request->user())
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $roles->map(fn (Role $r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
                'description' => $r->description,
                'is_system' => $r->is_system,
                'users_count' => $r->users_count,
                'permissions_count' => $r->permissions_count,
                'created_at' => $r->created_at?->toIso8601String(),
            ]),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $company = Company::active();
        $slug = Str::slug($validated['name'], '_');

        if (Role::where('company_id', $company->id)->where('slug', $slug)->exists()) {
            throw new HttpException(409, 'Role with this name already exists.');
        }

        $role = Role::create([
            'company_id' => $company->id,
            'name' => $validated['name'],
            'slug' => $slug,
            'description' => $validated['description'] ?? null,
            'is_system' => false,
        ]);

        $this->auditService->log('role.create', 'role', $role->id, null, $role->toArray());

        return response()->json(['data' => $role], 201);
    }

    public function show(Request $request, Role $role): JsonResponse
    {
        $this->ensureSameTenant($role, $request->user());
        $role->load('permissions');

        return response()->json([
            'data' => [
                'id' => $role->id,
                'name' => $role->name,
                'slug' => $role->slug,
                'description' => $role->description,
                'is_system' => $role->is_system,
                'permissions' => $role->permissions->map(fn ($p) => [
                    'id' => $p->id,
                    'module' => $p->module,
                    'action' => $p->action,
                    'scope' => $p->scope,
                ]),
            ],
        ]);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $this->ensureSameTenant($role, $request->user());
        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
        ]);

        $before = $role->toArray();
        $role->update($validated);
        $this->auditService->log('role.update', 'role', $role->id, $before, $role->fresh()->toArray());

        return response()->json(['data' => $role->fresh()]);
    }

    public function destroy(Request $request, Role $role): JsonResponse
    {
        $this->ensureSameTenant($role, $request->user());
        if ($role->is_system) {
            throw new HttpException(403, 'System roles cannot be deleted.');
        }

        $before = $role->toArray();
        $role->delete();
        $this->auditService->log('role.delete', 'role', $role->id, $before, null);

        return response()->json(['data' => ['message' => 'Role deleted.']]);
    }

    public function syncPermissions(Request $request, Role $role): JsonResponse
    {
        $this->ensureSameTenant($role, $request->user());
        $validated = $request->validate([
            'permission_ids' => ['required', 'array'],
            'permission_ids.*' => ['uuid', 'exists:permissions,id'],
        ]);

        $before = $role->permissions()->pluck('permissions.id')->all();
        $role->permissions()->sync($validated['permission_ids']);
        $after = $role->permissions()->pluck('permissions.id')->all();

        $this->auditService->log('role.permissions_sync', 'role', $role->id, ['permission_ids' => $before], ['permission_ids' => $after]);

        return response()->json([
            'data' => [
                'role_id' => $role->id,
                'permissions_count' => count($after),
            ],
        ]);
    }
}
