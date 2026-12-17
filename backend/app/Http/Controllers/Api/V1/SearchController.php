<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = $request->string('q')->trim()->toString();
        $user = $request->user();

        if ($q === '') {
            return response()->json([
                'data' => [
                    'query' => '',
                    'leads' => [],
                    'agents' => [],
                    'customers' => [],
                    'bookings' => [],
                ],
            ]);
        }

        $results = [
            'query' => $q,
            'leads' => [],
            'agents' => [],
            'customers' => [],
            'bookings' => [],
        ];

        // Permission & scope aware; entities not built yet safely return []
        if ($user->hasPermission('leads', 'view') && Schema::hasTable('leads')) {
            $leadQ = DB::table('leads')
                ->where('company_id', $user->company_id)
                ->whereNull('deleted_at')
                ->where(function ($query) use ($q) {
                    $query->where('lead_no', 'like', "%{$q}%")
                        ->orWhere('contact_name', 'like', "%{$q}%")
                        ->orWhere('mobile', 'like', "%{$q}%");
                });
            if ($user->permissionScope('leads', 'view') === 'own') {
                $leadQ->where('owner_user_id', $user->id);
            }
            $results['leads'] = $leadQ->select('id', 'lead_no as code', 'contact_name as name')->limit(5)->get();
        }

        if ($user->hasPermission('agents', 'view') && Schema::hasTable('agents')) {
            $results['agents'] = DB::table('agents')
                ->where('company_id', $user->company_id)
                ->whereNull('deleted_at')
                ->where(function ($query) use ($q) {
                    $query->where('trading_name', 'like', "%{$q}%")
                        ->orWhere('legal_name', 'like', "%{$q}%")
                        ->orWhere('agent_code', 'like', "%{$q}%");
                })
                ->select('id', 'agent_code as code', 'trading_name as name')
                ->limit(5)
                ->get();
        }

        if ($user->hasPermission('customers', 'view') && Schema::hasTable('customers')) {
            $results['customers'] = DB::table('customers')
                ->where('company_id', $user->company_id)
                ->whereNull('deleted_at')
                ->where(function ($query) use ($q) {
                    $query->where('name', 'like', "%{$q}%")
                        ->orWhere('customer_code', 'like', "%{$q}%")
                        ->orWhere('mobile', 'like', "%{$q}%");
                })
                ->select('id', 'customer_code as code', 'name')
                ->limit(5)
                ->get();
        }

        if ($user->hasPermission('bookings', 'view') && Schema::hasTable('bookings')) {
            $results['bookings'] = DB::table('bookings')
                ->where('company_id', $user->company_id)
                ->whereNull('deleted_at')
                ->where('booking_no', 'like', "%{$q}%")
                ->select('id', 'booking_no as code', 'operations_status as name')
                ->limit(5)
                ->get();
        }

        return response()->json(['data' => $results]);
    }
}
