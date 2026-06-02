<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Department;
use App\Models\Designation;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $permissions = [
            'Projects' => ['view', 'create', 'edit', 'delete', 'approve'],
            'Suppliers' => ['view', 'create', 'edit', 'delete'],
            'Purchase Orders' => ['view', 'create', 'edit', 'approve', 'print'],
            'Inventory' => ['view', 'create', 'edit'],
            'Work Orders' => ['view', 'create', 'edit', 'close'],
            'Finance' => ['view', 'create', 'approve'],
            'Chat' => ['view', 'create', 'manage_groups'],
            'Users' => ['view', 'create', 'edit', 'disable'],
            'Roles' => ['view', 'create', 'edit'],
            'Permissions' => ['view', 'edit'],
            'Company Settings' => ['view', 'edit'],
            'Procurement' => ['view', 'create', 'edit', 'approve'],
            'Production' => ['view', 'create', 'edit', 'close'],
            'Warehouse' => ['view', 'create', 'edit'],
            'Export' => ['view', 'create', 'edit', 'approve'],
            'Packing List' => ['view', 'create', 'edit', 'print'],
            'Shipment Tracking' => ['view', 'create', 'edit'],
        ];

        foreach ($permissions as $module => $actions) {
            foreach ($actions as $action) {
                Permission::query()->firstOrCreate([
                    'module_name' => $module,
                    'permission_name' => $action,
                ]);
            }
        }

        $superAdminRole = Role::query()->updateOrCreate(
            ['role_name' => 'Super Admin'],
            ['description' => 'Full access to all ERP modules and system settings.', 'is_active' => true],
        );
        $superAdminRole->permissions()->sync(Permission::query()->pluck('id'));

        $departmentNames = [
            'Administration',
            'Purchase',
            'Warehouse',
            'Production',
            'Quality Control',
            'Export',
            'Sales',
            'Accounts',
            'Human Resources',
            'IT',
            'Management',
        ];

        foreach ($departmentNames as $index => $departmentName) {
            Department::query()->firstOrCreate(
                ['department_name' => $departmentName],
                [
                    'department_code' => 'DEP-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT),
                    'is_active' => true,
                ],
            );
        }

        User::query()->updateOrCreate([
            'email' => 'aditi@hariman.com',
        ], [
            'name' => 'Aditi',
            'first_name' => 'Aditi',
            'last_name' => '',
            'password' => 'Admin@123',
            'role_id' => $superAdminRole->id,
            'is_active' => true,
        ]);

        $designationNames = [
            'Managing Director' => ['Management', 7],
            'General Manager' => ['Management', 6],
            'Purchase Manager' => ['Purchase', 4],
            'Purchase Executive' => ['Purchase', 1],
            'Warehouse Manager' => ['Warehouse', 4],
            'Store Keeper' => ['Warehouse', 1],
            'Production Manager' => ['Production', 4],
            'Production Supervisor' => ['Production', 3],
            'QC Inspector' => ['Quality Control', 3],
            'Export Manager' => ['Export', 4],
            'Accountant' => ['Accounts', 2],
            'Sales Executive' => ['Sales', 1],
        ];

        $designationIndex = 1;
        foreach ($designationNames as $designationName => [$departmentName, $level]) {
            $department = Department::query()->where('department_name', $departmentName)->first();
            Designation::query()->firstOrCreate(
                ['designation_name' => $designationName, 'department_id' => $department?->id],
                [
                    'designation_code' => 'DES-'.str_pad((string) $designationIndex, 3, '0', STR_PAD_LEFT),
                    'level' => $level,
                    'is_active' => true,
                ],
            );
            $designationIndex++;
        }

        foreach (['PCS', 'SET', 'BOX', 'KG', 'MTR', 'CBM'] as $unit) {
            DB::table('units')->updateOrInsert(['unit_code' => $unit], ['unit_name' => $unit, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        foreach (['Wood', 'Metal', 'Stone', 'Fabric', 'Leather', 'Glass'] as $index => $name) {
            DB::table('material_categories')->updateOrInsert(['material_category_name' => $name], ['material_category_code' => 'MCAT-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT), 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        foreach (['Furniture', 'Home Decor', 'Lighting', 'Accessories'] as $index => $name) {
            DB::table('product_categories')->updateOrInsert(['category_name' => $name], ['category_code' => 'CAT-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT), 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        $furnitureId = DB::table('product_categories')->where('category_name', 'Furniture')->value('id');
        foreach ([['Bed', 'BED'], ['Chair', 'CHA'], ['Dining Table', 'DIN'], ['Coffee Table', 'COF']] as $index => [$name, $prefix]) {
            DB::table('product_types')->updateOrInsert(['product_type_name' => $name], ['product_type_code' => 'PTY-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT), 'category_id' => $furnitureId, 'prefix_code' => $prefix, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        foreach (['Royal Collection', 'Vintage Collection', 'Modern Collection', 'Industrial Collection'] as $index => $name) {
            DB::table('ranges')->updateOrInsert(['range_name' => $name], ['range_code' => 'RNG-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT), 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        foreach (['Summer 2026', 'Winter 2026', 'USA Collection', 'Dubai Collection'] as $index => $name) {
            DB::table('collections')->updateOrInsert(['collection_name' => $name], ['collection_code' => 'COL-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT), 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        foreach ([['USD', 'US Dollar', '$', 1], ['EUR', 'Euro', '€', 0], ['INR', 'Indian Rupee', '₹', 0]] as [$code, $name, $symbol, $default]) {
            DB::table('currencies')->updateOrInsert(['currency_code' => $code], ['currency_name' => $name, 'currency_symbol' => $symbol, 'exchange_rate' => 1, 'is_default' => $default, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        foreach ([['IN', 'India'], ['US', 'United States'], ['AE', 'United Arab Emirates'], ['GB', 'United Kingdom']] as [$code, $name]) {
            DB::table('countries')->updateOrInsert(['country_code' => $code], ['country_name' => $name, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }

        $woodId = DB::table('material_categories')->where('material_category_name', 'Wood')->value('id');
        $metalId = DB::table('material_categories')->where('material_category_name', 'Metal')->value('id');
        $stoneId = DB::table('material_categories')->where('material_category_name', 'Stone')->value('id');
        foreach ([['Mango Wood', $woodId], ['Sheesham Wood', $woodId], ['Acacia Wood', $woodId], ['Iron', $metalId], ['Brass', $metalId], ['Marble', $stoneId]] as $index => [$name, $categoryId]) {
            DB::table('materials')->updateOrInsert(['material_name' => $name], ['material_code' => 'MAT-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT), 'material_category_id' => $categoryId, 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
        }
    }
}
