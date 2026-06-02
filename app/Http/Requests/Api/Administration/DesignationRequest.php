<?php

namespace App\Http\Requests\Api\Administration;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DesignationRequest extends FormRequest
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
        $designationId = $this->route('designation')?->id;

        return [
            'designation_name' => ['required', 'string', 'max:255'],
            'designation_code' => ['nullable', 'string', 'max:50', Rule::unique('designations', 'designation_code')->ignore($designationId)],
            'department_id' => ['nullable', 'exists:departments,id'],
            'description' => ['nullable', 'string', 'max:2000'],
            'level' => ['nullable', 'integer', 'min:1', 'max:7'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
