<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 25), 1), 100);
        $query = $this->scopeCompany(AuditLog::with('actor:id,name,email'), $request->user());

        if ($action = $request->string('action')->trim()->toString()) {
            $query->where('action', 'like', "%{$action}%");
        }

        if ($entityType = $request->string('entity_type')->trim()->toString()) {
            $query->where('entity_type', $entityType);
        }

        if ($actorId = $request->string('actor_id')->trim()->toString()) {
            $query->where('actor_id', $actorId);
        }

        if ($from = $request->string('from')->trim()->toString()) {
            $query->where('occurred_at', '>=', $from);
        }

        if ($to = $request->string('to')->trim()->toString()) {
            $query->where('occurred_at', '<=', $to . ' 23:59:59');
        }

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('action', 'like', "%{$search}%")
                    ->orWhere('entity_type', 'like', "%{$search}%")
                    ->orWhere('entity_id', 'like', "%{$search}%")
                    ->orWhere('ip', 'like', "%{$search}%");
            });
        }

        $paginated = $query->orderByDesc('occurred_at')->paginate($perPage);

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

    public function show(Request $request, AuditLog $auditLog): JsonResponse
    {
        $this->ensureSameTenant($auditLog, $request->user());
        return response()->json(['data' => $auditLog->load('actor:id,name,email')]);
    }
}
