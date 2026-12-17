<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Company;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class SystemHealthController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $dbStatus = 'ok';
        $dbLatencyMs = 0;
        try {
            $start = microtime(true);
            DB::select('SELECT 1');
            $dbLatencyMs = round((microtime(true) - $start) * 1000, 2);
        } catch (Throwable) {
            $dbStatus = 'error';
        }

        $storageWritable = is_writable(storage_path('app'));

        return response()->json([
            'data' => [
                'status' => ($dbStatus === 'ok' && $storageWritable) ? 'healthy' : 'degraded',
                'timestamp_utc' => now('UTC')->toIso8601String(),
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
                'database' => [
                    'driver' => DB::connection()->getDriverName(),
                    'status' => $dbStatus,
                    'latency_ms' => $dbLatencyMs,
                ],
                'storage' => [
                    'disk' => config('filesystems.default'),
                    'writable' => $storageWritable,
                ],
                'cache_driver' => config('cache.default'),
                'queue_driver' => config('queue.default'),
                'metrics' => [
                    'active_company' => Company::active()?->trade_name,
                    'users_count' => $this->scopeCompany(User::query(), $request->user())->count(),
                    'audit_logs_count' => $this->scopeCompany(AuditLog::query(), $request->user())->count(),
                ],
            ],
        ]);
    }
}
