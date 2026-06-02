<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    protected $fillable = [
        'product_code', 'sku', 'barcode', 'qr_code', 'product_type_id', 'product_category_id',
        'product_name', 'description', 'vendor_code', 'supplier_code', 'country_of_origin_id',
        'length', 'breadth', 'height', 'dimension_unit', 'cbm_cm', 'cbm_mm', 'cbm_inch',
        'net_weight', 'gross_weight', 'weight_unit', 'assembly_required', 'material_description',
        'product_status', 'lifecycle_status', 'is_active', 'created_by', 'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'assembly_required' => 'boolean',
            'is_active' => 'boolean',
            'length' => 'decimal:3',
            'breadth' => 'decimal:3',
            'height' => 'decimal:3',
            'cbm_cm' => 'decimal:6',
            'cbm_mm' => 'decimal:6',
            'cbm_inch' => 'decimal:6',
            'net_weight' => 'decimal:3',
            'gross_weight' => 'decimal:3',
        ];
    }

    public function productType(): BelongsTo
    {
        return $this->belongsTo(ProductType::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ProductCategory::class, 'product_category_id');
    }

    public function countryOfOrigin(): BelongsTo
    {
        return $this->belongsTo(Country::class, 'country_of_origin_id');
    }

    public function materials(): BelongsToMany
    {
        return $this->belongsToMany(Material::class, 'product_materials');
    }

    public function ranges(): BelongsToMany
    {
        return $this->belongsToMany(ProductRange::class, 'product_ranges', 'product_id', 'range_id');
    }

    public function collections(): BelongsToMany
    {
        return $this->belongsToMany(ProductCollection::class, 'product_collections', 'product_id', 'collection_id');
    }

    public function prices(): HasMany
    {
        return $this->hasMany(ProductPrice::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(ProductDocument::class);
    }

    public function videos(): HasMany
    {
        return $this->hasMany(ProductVideo::class);
    }
}
