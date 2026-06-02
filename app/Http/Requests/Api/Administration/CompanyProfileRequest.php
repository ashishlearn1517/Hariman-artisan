<?php

namespace App\Http\Requests\Api\Administration;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CompanyProfileRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>|string>
     */
    public function rules(): array
    {
        $profileId = $this->route('companyProfile')?->id;
        $fileRule = ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:4096'];

        return [
            'company_name' => ['required', 'string', 'max:255'],
            'legal_company_name' => ['nullable', 'string', 'max:255'],
            'company_code' => ['nullable', 'string', 'max:100', Rule::unique('company_profiles', 'company_code')->ignore($profileId)],
            'company_description' => ['nullable', 'string', 'max:5000'],
            'company_logo' => $fileRule,
            'report_logo' => $fileRule,
            'watermark_logo' => $fileRule,
            'company_stamp' => $fileRule,
            'authorized_signature' => $fileRule,
            'phone' => ['nullable', 'string', 'max:50'],
            'mobile' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'support_email' => ['nullable', 'email', 'max:255'],
            'website' => ['nullable', 'url', 'max:255'],
            'address_line_1' => ['nullable', 'string', 'max:255'],
            'address_line_2' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'gst_number' => ['nullable', 'string', 'max:50'],
            'pan_number' => ['nullable', 'string', 'max:50'],
            'cin_number' => ['nullable', 'string', 'max:50'],
            'iec_code' => ['nullable', 'string', 'max:50'],
            'msme_number' => ['nullable', 'string', 'max:50'],
            'tan_number' => ['nullable', 'string', 'max:50'],
            'bank_name' => ['nullable', 'string', 'max:255'],
            'branch_name' => ['nullable', 'string', 'max:255'],
            'account_name' => ['nullable', 'string', 'max:255'],
            'account_number' => ['nullable', 'string', 'max:100'],
            'ifsc_code' => ['nullable', 'string', 'max:50'],
            'swift_code' => ['nullable', 'string', 'max:50'],
            'upi_id' => ['nullable', 'string', 'max:100'],
            'qr_code_image' => $fileRule,
            'managing_director' => ['nullable', 'string', 'max:255'],
            'purchase_head' => ['nullable', 'string', 'max:255'],
            'production_head' => ['nullable', 'string', 'max:255'],
            'accounts_head' => ['nullable', 'string', 'max:255'],
            'export_manager' => ['nullable', 'string', 'max:255'],
            'default_currency' => ['nullable', 'string', 'size:3'],
            'financial_year_start' => ['nullable', 'date'],
            'financial_year_end' => ['nullable', 'date', 'after_or_equal:financial_year_start'],
            'timezone' => ['nullable', 'string', 'max:100'],
            'language' => ['nullable', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
