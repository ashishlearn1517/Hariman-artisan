<?php

namespace App\Http\Controllers\Api\Administration;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Administration\DepartmentRequest;
use App\Models\Department;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $departments = Department::query()
            ->with('head:id,name,email,first_name,last_name')
            ->when($request->search, function ($query, string $search): void {
                $query->where(function ($inner) use ($search): void {
                    $inner->where('department_code', 'like', "%{$search}%")
                        ->orWhere('department_name', 'like', "%{$search}%")
                        ->orWhere('department_email', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->latest('id')
            ->paginate(10);

        return response()->json([
            'departments' => $departments,
            'head_users' => User::query()->where('is_active', true)->orderBy('name')->get(['id', 'name', 'email', 'first_name', 'last_name']),
        ]);
    }

    public function store(DepartmentRequest $request): JsonResponse
    {
        $department = new Department($this->attributes($request));
        $department->created_by = $request->user()->id;
        $department->updated_by = $request->user()->id;
        $department->save();

        return response()->json(['message' => 'Department created successfully.', 'department' => $department->load('head')], 201);
    }

    public function show(Department $department): JsonResponse
    {
        return response()->json(['department' => $department->load('head')]);
    }

    public function update(DepartmentRequest $request, Department $department): JsonResponse
    {
        $department->fill($this->attributes($request));
        $department->updated_by = $request->user()->id;
        $department->save();

        return response()->json(['message' => 'Department updated successfully.', 'department' => $department->load('head')]);
    }

    public function toggle(Department $department): JsonResponse
    {
        $department->update([
            'is_active' => ! $department->is_active,
            'updated_by' => request()->user()->id,
        ]);

        return response()->json(['message' => 'Department status updated.', 'department' => $department->load('head')]);
    }

    private function attributes(DepartmentRequest $request): array
    {
        return [
            'department_code' => $request->input('department_code') ?: null,
            'department_name' => $request->input('department_name'),
            'description' => $request->input('description'),
            'department_head_user_id' => $request->input('department_head_user_id'),
            'department_email' => $request->input('department_email'),
            'department_phone' => $request->input('department_phone'),
            'is_active' => $request->boolean('is_active', true),
        ];
    }
}
