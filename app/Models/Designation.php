<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Designation extends Model
{
    protected $fillable = [
        'designation_code',
        'designation_name',
        'department_id',
        'description',
        'level',
        'is_active',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'level' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Designation $designation): void {
            if (! $designation->designation_code) {
                $nextId = ((int) static::query()->max('id')) + 1;
                $designation->designation_code = 'DES-'.str_pad((string) $nextId, 3, '0', STR_PAD_LEFT);
            }
        });
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }
}
