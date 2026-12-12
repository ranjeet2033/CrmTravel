<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\Company;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Request;

class AuditService
{
    public function log(
        string $action,
        string $entityType,
        ?string $entityId = null,
        ?array $before = null,
        ?array $after = null,
        ?User $actor = null,
        ?string $companyId = null
    ): AuditLog {
        $resolvedActor = $actor ?? Auth::user();
        $resolvedCompanyId = $companyId
            ?? $resolvedActor?->company_id
            ?? Company::active()?->id;

        return AuditLog::create([
            'company_id' => $resolvedCompanyId,
            'actor_id' => $resolvedActor?->id,
            'action' => $action,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'before_json' => $before,
            'after_json' => $after,
            'ip' => Request::ip(),
            'user_agent' => substr((string) Request::userAgent(), 0, 255),
            'request_id' => Request::header('X-Request-Id'),
            'occurred_at' => now(),
        ]);
    }
}
