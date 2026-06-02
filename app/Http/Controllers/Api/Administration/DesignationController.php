<?php

namespace App\Http\Controllers\Api\Administration;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Administration\DesignationRequest;
use App\Models\Department;
use App\Models\Designation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DesignationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $designations = Designation::query()
            ->with('department:id,department_code,department_name')
            ->when($request->search, function ($query, string $search): void {
                $query->where(function ($inner) use ($search): void {
                    $inner->where('designation_code', 'like', "%{$search}%")
                        ->orWhere('designation_name', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('department_id'), fn ($query) => $query->where('department_id', $request->integer('department_id')))
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->latest('id')
            ->paginate(10);

        return response()->json([
            'designations' => $designations,
            'departments' => Department::query()->where('is_active', true)->orderBy('department_name')->get(['id', 'department_code', 'department_name']),
        ]);
    }

    public function store(DesignationRequest $request): JsonResponse
    {
        $designation = new Designation($this->attributes($request));
        $designation->created_by = $request->user()->id;
        $designation->updated_by = $request->user()->id;
        $designation->save();

        return response()->json(['message' => 'Designation created successfully.', 'designation' => $designation->load('department')], 201);
    }

    public function show(Designation $designation): JsonResponse
    {
        return response()->json(['designation' => $designation->load('department')]);
    }

    public function update(DesignationRequest $request, Designation $designation): JsonResponse
    {
        $designation->fill($this->attributes($request));
        $designation->updated_by = $request->user()->id;
        $designation->save();

        return response()->json(['message' => 'Designation updated successfully.', 'designation' => $designation->load('department')]);
    }

    public function toggle(Designation $designation): JsonResponse
    {
        $designation->update([
            'is_active' => ! $designation->is_active,
            'updated_by' => request()->user()->id,
        ]);

        return response()->json(['message' => 'Designation status updated.', 'designation' => $designation->load('department')]);
    }

    private function attributes(DesignationRequest $request): array
    {
        return [
            'designation_code' => $request->input('designation_code') ?: null,
            'designation_name' => $request->input('designation_name'),
            'department_id' => $request->input('department_id'),
            'description' => $request->input('description'),
            'level' => $request->input('level'),
            'is_active' => $request->boolean('is_active', true),
        ];
    }
}
