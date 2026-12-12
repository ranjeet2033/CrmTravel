<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\PushSubscription;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PushController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function subscribe(Request $request): JsonResponse
    {
        $data = $request->validate([
            'endpoint' => ['required', 'string', 'max:500'],
            'platform' => ['sometimes', 'in:web,android,ios'],
            'preferences' => ['sometimes', 'array'],
        ]);

        $user = $request->user();
        $sub = PushSubscription::updateOrCreate(
            ['user_id' => $user->id, 'endpoint' => $data['endpoint']],
            [
                'company_id' => Company::active()->id,
                'platform' => $data['platform'] ?? 'web',
                'preferences' => $data['preferences'] ?? ['leads' => true, 'bookings' => true, 'payments' => true, 'opt_out' => false],
                'is_active' => true,
            ]
        );

        $this->auditService->log('push.subscribe', 'push_subscription', $sub->id);
        return response()->json(['data' => $sub], 201);
    }

    public function unsubscribe(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = PushSubscription::where('user_id', $user->id);
        if ($request->filled('endpoint')) {
            $query->where('endpoint', $request->input('endpoint'));
        }
        $count = $query->update(['is_active' => false]);
        $this->auditService->log('push.unsubscribe', 'user', $user->id, null, ['deactivated' => $count]);

        return response()->json(['data' => ['deactivated' => $count]]);
    }

    public function preferences(Request $request): JsonResponse
    {
        return response()->json([
            'data' => PushSubscription::where('user_id', $request->user()->id)->where('is_active', true)->get(),
        ]);
    }
}
