<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'employee_code',
        'first_name',
        'last_name',
        'email',
        'mobile',
        'password',
        'department_id',
        'designation_id',
        'designation',
        'profile_photo',
        'role_id',
        'is_active',
        'created_by',
        'updated_by',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function designationMaster(): BelongsTo
    {
        return $this->belongsTo(Designation::class, 'designation_id');
    }

    public function customPermissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'user_permissions')
            ->withPivot('is_allowed');
    }

    public function isSuperAdmin(): bool
    {
        return $this->role?->role_name === 'Super Admin';
    }

    public function hasPermission(string $module, string $permission): bool
    {
        if ($this->isSuperAdmin()) {
            return true;
        }

        $custom = $this->customPermissions()
            ->where('module_name', $module)
            ->where('permission_name', $permission)
            ->first();

        if ($custom) {
            return (bool) $custom->pivot->is_allowed;
        }

        return (bool) $this->role?->permissions()
            ->where('module_name', $module)
            ->where('permission_name', $permission)
            ->exists();
    }
}
