<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProductRange extends Model
{
    protected $table = 'ranges';

    protected $fillable = ['range_code', 'range_name', 'description', 'is_active'];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
