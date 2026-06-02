<?php

use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

function productAdmin(): User
{
    $role = Role::query()->create(['role_name' => 'Super Admin', 'is_active' => true]);
    $permission = Permission::query()->create(['module_name' => 'Products', 'permission_name' => 'create']);
    $role->permissions()->sync([$permission->id]);

    return User::factory()->create(['role_id' => $role->id, 'is_active' => true]);
}

it('lists product masters', function () {
    $user = productAdmin();
    DB::table('units')->insert(['unit_code' => 'PCS', 'unit_name' => 'Pieces', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);

    $this->actingAs($user)->getJson('/api/product-management/masters/units')
        ->assertOk()
        ->assertJsonPath('items.data.0.unit_code', 'PCS');
});

it('registers a product with generated product code and sku', function () {
    $user = productAdmin();
    $categoryId = DB::table('product_categories')->insertGetId(['category_code' => 'CAT-001', 'category_name' => 'Furniture', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
    $typeId = DB::table('product_types')->insertGetId(['product_type_code' => 'PTY-001', 'product_type_name' => 'Bed', 'category_id' => $categoryId, 'prefix_code' => 'BED', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);
    $rangeId = DB::table('ranges')->insertGetId(['range_code' => 'RNG-001', 'range_name' => 'Royal Collection', 'is_active' => true, 'created_at' => now(), 'updated_at' => now()]);

    $this->actingAs($user)->postJson('/api/product-management/products', [
        'product_type_id' => $typeId,
        'product_category_id' => $categoryId,
        'product_name' => 'Royal Bed',
        'range_ids' => [$rangeId],
        'dimension_unit' => 'CM',
        'weight_unit' => 'KG',
        'product_status' => 'Draft',
        'lifecycle_status' => 'Development',
    ])->assertCreated()
        ->assertJsonPath('product.product_code', 'BED-001')
        ->assertJsonPath('product.sku', 'BED-ROY-001');

    expect(Product::query()->where('sku', 'BED-ROY-001')->exists())->toBeTrue();
});

it('deletes product media files', function () {
    Storage::fake('public');
    $user = productAdmin();
    $product = Product::query()->create([
        'product_code' => 'BED-001',
        'sku' => 'BED-ROY-001',
        'product_name' => 'Royal Bed',
        'product_status' => 'Draft',
        'lifecycle_status' => 'Development',
    ]);
    Storage::disk('public')->put('products/images/sample.jpg', 'image');
    $image = ProductImage::query()->create([
        'product_id' => $product->id,
        'image_type' => 'master',
        'file_path' => 'products/images/sample.jpg',
    ]);

    $this->actingAs($user)->deleteJson("/api/product-management/products/{$product->id}/images/{$image->id}")
        ->assertOk();

    Storage::disk('public')->assertMissing('products/images/sample.jpg');
    expect(ProductImage::query()->whereKey($image->id)->exists())->toBeFalse();
});
