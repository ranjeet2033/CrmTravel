<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

abstract class Controller
{
    /**
     * Resolve the active tenant company ID from the authenticated user, falling back to Company::active().
     */
    protected function tenantCompanyId(?User $user = null): ?string
    {
        $user = $user ?? auth()->user() ?? request()->user();
        if ($user && !empty($user->company_id)) {
            return (string) $user->company_id;
        }
        return Company::active()?->id;
    }

    /**
     * Apply company_id tenant filtering to an Eloquent query builder.
     */
    protected function scopeCompany(Builder $query, ?User $user = null, string $column = 'company_id'): Builder
    {
        $companyId = $this->tenantCompanyId($user);
        if ($companyId) {
            $query->where($column, $companyId);
        }
        return $query;
    }

    /**
     * Abort with 403 if a loaded record belongs to a different tenant company.
     */
    protected function ensureSameTenant(string|Model|null $target, ?User $user = null): void
    {
        $user = $user ?? auth()->user() ?? request()->user();
        $userCompanyId = $user?->company_id;
        if (!$userCompanyId) {
            return;
        }

        $targetCompanyId = $target instanceof Model
            ? ($target->getAttribute('company_id') ?? null)
            : $target;

        if (!empty($targetCompanyId) && (string) $targetCompanyId !== (string) $userCompanyId) {
            abort(403, 'Forbidden: record belongs to another organization.');
        }
    }
}
