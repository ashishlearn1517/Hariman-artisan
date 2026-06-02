<?php

namespace App\Http\Controllers\Api\Administration;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Administration\RoleRequest;
use App\Models\Role;
use Illuminate\Http\JsonResponse;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'roles' => Role::query()
                ->with('permissions:id,module_name,permission_name')
                ->withCount('users')
                ->orderBy('role_name')
                ->get(),
        ]);
    }

    public function store(RoleRequest $request): JsonResponse
    {
        $role = Role::query()->create($this->attributes($request));
        $role->permissions()->sync($request->input('permission_ids', []));

        return response()->json(['message' => 'Role created successfully.', 'role' => $role->load('permissions')], 201);
    }

    public function update(RoleRequest $request, Role $role): JsonResponse
    {
        $role->update($this->attributes($request));
        $role->permissions()->sync($request->input('permission_ids', []));

        return response()->json(['message' => 'Role updated successfully.', 'role' => $role->load('permissions')]);
    }

    private function attributes(RoleRequest $request): array
    {
        return [
            'role_name' => $request->string('role_name')->toString(),
            'description' => $request->input('description'),
            'is_active' => $request->boolean('is_active', true),
        ];
    }
}
