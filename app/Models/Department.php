<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Department extends Model
{
    protected $fillable = [
        'department_code',
        'department_name',
        'description',
        'department_head_user_id',
        'department_email',
        'department_phone',
        'is_active',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::creating(function (Department $department): void {
            if (! $department->department_code) {
                $nextId = ((int) static::query()->max('id')) + 1;
                $department->department_code = 'DEP-'.str_pad((string) $nextId, 3, '0', STR_PAD_LEFT);
            }
        });
    }

    public function head(): BelongsTo
    {
        return $this->belongsTo(User::class, 'department_head_user_id');
    }

    public function designations(): HasMany
    {
        return $this->hasMany(Designation::class);
    }
}
