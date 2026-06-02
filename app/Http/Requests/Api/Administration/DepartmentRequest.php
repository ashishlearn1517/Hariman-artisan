<?php

namespace App\Http\Requests\Api\Administration;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DepartmentRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->isSuperAdmin() || $this->user()?->role?->role_name === 'Admin';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        $departmentId = $this->route('department')?->id;

        return [
            'department_name' => ['required', 'string', 'max:255'],
            'department_code' => ['nullable', 'string', 'max:50', Rule::unique('departments', 'department_code')->ignore($departmentId)],
            'description' => ['nullable', 'string', 'max:2000'],
            'department_head_user_id' => ['nullable', 'exists:users,id'],
            'department_email' => ['nullable', 'email', 'max:255'],
            'department_phone' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
