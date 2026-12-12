<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Database\Seeders\FoundationSeeder;
use Illuminate\Http\JsonResponse;

class PermissionController extends Controller
{
    public function index(): JsonResponse
    {
        $permissions = Permission::orderBy('module')->orderBy('action')->orderBy('scope')->get();

        return response()->json([
            'data' => [
                'modules' => FoundationSeeder::MODULES,
                'actions' => FoundationSeeder::ACTIONS,
                'scopes' => FoundationSeeder::SCOPES,
                'permissions' => $permissions,
            ],
        ]);
    }
}
