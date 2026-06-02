<?php

use App\Models\Department;
use App\Models\Designation;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;

function superAdmin(): User
{
    $role = Role::query()->create(['role_name' => 'Super Admin', 'is_active' => true]);
    $permission = Permission::query()->create(['module_name' => 'Departments', 'permission_name' => 'view']);
    $role->permissions()->sync([$permission->id]);

    return User::factory()->create(['role_id' => $role->id, 'is_active' => true]);
}

it('creates a department with an auto generated code', function () {
    $user = superAdmin();

    $response = $this->actingAs($user)->postJson('/api/administration/departments', [
        'department_name' => 'Design Studio',
    ]);

    $response
        ->assertCreated()
        ->assertJsonPath('department.department_code', 'DEP-001')
        ->assertJsonPath('department.department_name', 'Design Studio');
});

it('creates a designation with an auto generated code', function () {
    $user = superAdmin();
    $department = Department::query()->create(['department_name' => 'Production']);

    $response = $this->actingAs($user)->postJson('/api/administration/designations', [
        'designation_name' => 'Line Supervisor',
        'department_id' => $department->id,
        'level' => 3,
    ]);

    $response
        ->assertCreated()
        ->assertJsonPath('designation.designation_code', 'DES-001')
        ->assertJsonPath('designation.level', 3);
});

it('toggles department and designation status', function () {
    $user = superAdmin();
    $department = Department::query()->create(['department_name' => 'Warehouse']);
    $designation = Designation::query()->create(['designation_name' => 'Store Keeper', 'department_id' => $department->id]);

    $this->actingAs($user)->postJson("/api/administration/departments/{$department->id}/toggle")
        ->assertOk()
        ->assertJsonPath('department.is_active', false);

    $this->actingAs($user)->postJson("/api/administration/designations/{$designation->id}/toggle")
        ->assertOk()
        ->assertJsonPath('designation.is_active', false);
});
