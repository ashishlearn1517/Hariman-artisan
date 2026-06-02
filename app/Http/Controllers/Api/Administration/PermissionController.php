<?php

namespace App\Http\Controllers\Api\Administration;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Http\JsonResponse;

class PermissionController extends Controller
{
    public function index(): JsonResponse
    {
        $permissions = Permission::query()
            ->orderBy('module_name')
            ->orderBy('permission_name')
            ->get()
            ->groupBy('module_name')
            ->map(fn ($items) => $items->values());

        return response()->json(['permissions' => $permissions]);
    }
}
