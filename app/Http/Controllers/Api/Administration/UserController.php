<?php

namespace App\Http\Controllers\Api\Administration;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Administration\UserRequest;
use App\Models\Department;
use App\Models\Designation;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $users = User::query()
            ->with('role:id,role_name', 'department:id,department_name', 'designationMaster:id,designation_name')
            ->when($request->search, function ($query, string $search): void {
                $query->where(function ($inner) use ($search): void {
                    $inner->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('employee_code', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('role_id'), fn ($query) => $query->where('role_id', $request->integer('role_id')))
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->latest('id')
            ->paginate(20);

        return response()->json([
            'users' => $users,
            'roles' => Role::query()->where('is_active', true)->orderBy('role_name')->get(['id', 'role_name']),
            'departments' => Department::query()->where('is_active', true)->orderBy('department_name')->get(['id', 'department_name']),
            'designations' => Designation::query()->where('is_active', true)->orderBy('designation_name')->get(['id', 'designation_name', 'department_id']),
        ]);
    }

    public function store(UserRequest $request): JsonResponse
    {
        $user = new User($this->attributes($request));
        $user->name = trim($request->first_name.' '.$request->last_name);
        $user->created_by = $request->user()->id;
        $user->updated_by = $request->user()->id;
        $this->storePhoto($request, $user);
        $user->save();

        return response()->json(['message' => 'User created successfully.', 'user' => $user->load('role')], 201);
    }

    public function update(UserRequest $request, User $user): JsonResponse
    {
        $user->fill($this->attributes($request));
        $user->name = trim($request->first_name.' '.$request->last_name);
        $user->updated_by = $request->user()->id;
        $this->storePhoto($request, $user);
        $user->save();

        return response()->json(['message' => 'User updated successfully.', 'user' => $user->load('role')]);
    }

    public function toggle(User $user): JsonResponse
    {
        $user->update(['is_active' => ! $user->is_active, 'updated_by' => request()->user()->id]);

        return response()->json(['message' => 'User status updated.', 'user' => $user->load('role')]);
    }

    private function attributes(UserRequest $request): array
    {
        $data = $request->validated();
        unset($data['profile_photo']);

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $data['is_active'] = $request->boolean('is_active', true);

        return $data;
    }

    private function storePhoto(UserRequest $request, User $user): void
    {
        if (! $request->hasFile('profile_photo')) {
            return;
        }

        if ($user->profile_photo) {
            Storage::disk('public')->delete($user->profile_photo);
        }

        $user->profile_photo = $request->file('profile_photo')->store('user-profiles', 'public');
    }
}
