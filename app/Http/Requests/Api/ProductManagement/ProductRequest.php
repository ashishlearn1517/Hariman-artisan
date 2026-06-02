<?php

namespace App\Http\Requests\Api\ProductManagement;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProductRequest extends FormRequest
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
        $productId = $this->route('product')?->id;

        return [
            'product_type_id' => ['required', 'exists:product_types,id'],
            'product_category_id' => ['nullable', 'exists:product_categories,id'],
            'product_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'vendor_code' => ['nullable', 'string', 'max:100'],
            'supplier_code' => ['nullable', 'string', 'max:100'],
            'country_of_origin_id' => ['nullable', 'exists:countries,id'],
            'range_ids' => ['array'],
            'range_ids.*' => ['integer', 'exists:ranges,id'],
            'collection_ids' => ['array'],
            'collection_ids.*' => ['integer', 'exists:collections,id'],
            'material_ids' => ['array'],
            'material_ids.*' => ['integer', 'exists:materials,id'],
            'length' => ['nullable', 'numeric', 'min:0'],
            'breadth' => ['nullable', 'numeric', 'min:0'],
            'height' => ['nullable', 'numeric', 'min:0'],
            'dimension_unit' => ['nullable', Rule::in(['CM', 'MM', 'INCH'])],
            'net_weight' => ['nullable', 'numeric', 'min:0'],
            'gross_weight' => ['nullable', 'numeric', 'min:0'],
            'weight_unit' => ['nullable', Rule::in(['KG', 'GRAM'])],
            'assembly_required' => ['sometimes', 'boolean'],
            'material_description' => ['nullable', 'string'],
            'product_status' => ['required', Rule::in(['Draft', 'Active', 'Discontinued', 'Archived'])],
            'lifecycle_status' => ['required', Rule::in(['Development', 'Sampling', 'Approved', 'Production', 'Discontinued'])],
            'is_active' => ['sometimes', 'boolean'],
            'prices' => ['array'],
            'prices.*.currency_id' => ['required_with:prices.*.price', 'exists:currencies,id'],
            'prices.*.price' => ['required_with:prices.*.currency_id', 'numeric', 'min:0'],
            'master_images' => ['array', 'max:6'],
            'master_images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'supporting_images' => ['array', 'max:10'],
            'supporting_images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:4096'],
            'documents' => ['array', 'max:3'],
            'documents.*' => ['file', 'mimes:pdf,doc,docx,ppt,pptx', 'max:10240'],
            'videos' => ['array', 'max:2'],
            'videos.*' => ['file', 'mimes:mp4', 'max:51200'],
        ];
    }
}
