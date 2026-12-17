<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\NotificationRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);

        $query = NotificationRecord::where('recipient_user_id', $user->id);

        if ($request->boolean('unread_only')) {
            $query->whereNull('read_at');
        }

        $unreadCount = NotificationRecord::where('recipient_user_id', $user->id)
            ->whereNull('read_at')
            ->count();

        $paginated = $query->orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
                'unread_count' => $unreadCount,
            ],
        ]);
    }

    public function markRead(Request $request, NotificationRecord $notification): JsonResponse
    {
        if ($notification->recipient_user_id !== $request->user()->id) {
            throw new HttpException(403, 'Forbidden: cannot access another user notification.');
        }

        if ($notification->read_at === null) {
            $notification->update([
                'read_at' => now(),
                'status' => 'read',
            ]);
        }

        return response()->json(['data' => $notification->fresh()]);
    }

    public function markAllRead(Request $request): JsonResponse
    {
        $updated = NotificationRecord::where('recipient_user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update([
                'read_at' => now(),
                'status' => 'read',
            ]);

        return response()->json(['data' => ['marked_count' => $updated]]);
    }
}
