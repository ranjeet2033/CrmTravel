<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, HasUuids, Notifiable, SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'email',
        'mobile',
        'password_hash',
        'status',
        'is_platform_admin',
        'mfa_enabled',
        'last_login_at',
    ];

    protected $hidden = [
        'password_hash',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'is_platform_admin' => 'boolean',
            'mfa_enabled' => 'boolean',
            'last_login_at' => 'datetime',
        ];
    }

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'user_roles')
            ->withPivot('is_primary')
            ->withTimestamps();
    }

    public function employee(): HasOne
    {
        return $this->hasOne(Employee::class);
    }

    public function assignedLeads(): HasMany
    {
        return $this->hasMany(Lead::class, 'owner_user_id');
    }

    public function agentUserLinks(): HasMany
    {
        return $this->hasMany(AgentUserLink::class);
    }

    public function isActive(): bool
    {
        return $this->status === 'active' && !$this->trashed();
    }

    public function hasRole(string $slugOrName): bool
    {
        return $this->roles()
            ->where(function ($q) use ($slugOrName) {
                $q->where('slug', $slugOrName)->orWhere('name', $slugOrName);
            })
            ->exists();
    }

    /**
     * Deny-by-default permission check.
     * Supports scope hierarchy: all > team > own.
     */
    public function hasPermission(string $module, string $action, ?string $requiredScope = null): bool
    {
        if (!$this->isActive()) {
            return false;
        }

        $permissions = Permission::query()
            ->join('role_permissions', 'permissions.id', '=', 'role_permissions.permission_id')
            ->join('user_roles', 'role_permissions.role_id', '=', 'user_roles.role_id')
            ->where('user_roles.user_id', $this->id)
            ->where('permissions.module', $module)
            ->where('permissions.action', $action)
            ->pluck('permissions.scope');

        if ($permissions->isEmpty()) {
            return false;
        }

        if ($requiredScope === null) {
            return true;
        }

        $rank = ['own' => 1, 'team' => 2, 'all' => 3];
        $needed = $rank[$requiredScope] ?? 3;

        foreach ($permissions as $scope) {
            if (($rank[$scope] ?? 0) >= $needed) {
                return true;
            }
        }

        return false;
    }

    public function permissionScope(string $module, string $action): ?string
    {
        if (!$this->isActive()) {
            return null;
        }

        $scopes = Permission::query()
            ->join('role_permissions', 'permissions.id', '=', 'role_permissions.permission_id')
            ->join('user_roles', 'role_permissions.role_id', '=', 'user_roles.role_id')
            ->where('user_roles.user_id', $this->id)
            ->where('permissions.module', $module)
            ->where('permissions.action', $action)
            ->pluck('permissions.scope')
            ->all();

        if (in_array('all', $scopes, true)) return 'all';
        if (in_array('team', $scopes, true)) return 'team';
        if (in_array('own', $scopes, true)) return 'own';
        return null;
    }

    /**
     * Return effective permissions map: module -> array of {action, scope}
     */
    public function effectivePermissions(): array
    {
        $rows = Permission::query()
            ->join('role_permissions', 'permissions.id', '=', 'role_permissions.permission_id')
            ->join('user_roles', 'role_permissions.role_id', '=', 'user_roles.role_id')
            ->where('user_roles.user_id', $this->id)
            ->select('permissions.module', 'permissions.action', 'permissions.scope')
            ->get();

        $rank = ['own' => 1, 'team' => 2, 'all' => 3];
        $map = [];

        foreach ($rows as $row) {
            $mod = $row->module;
            $act = $row->action;
            if (!isset($map[$mod][$act]) || ($rank[$row->scope] ?? 0) > ($rank[$map[$mod][$act]] ?? 0)) {
                $map[$mod][$act] = $row->scope;
            }
        }

        return $map;
    }
}
