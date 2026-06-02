<?php

namespace App\Http\Controllers\Api\ProductManagement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\ProductManagement\ProductMasterRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProductMasterController extends Controller
{
    private array $masters = [
        'units' => ['table' => 'units', 'code' => 'unit_code', 'name' => 'unit_name', 'prefix' => 'UNT', 'fields' => ['unit_code', 'unit_name', 'description', 'is_active']],
        'material-categories' => ['table' => 'material_categories', 'code' => 'material_category_code', 'name' => 'material_category_name', 'prefix' => 'MCAT', 'fields' => ['material_category_code', 'material_category_name', 'description', 'is_active']],
        'materials' => ['table' => 'materials', 'code' => 'material_code', 'name' => 'material_name', 'prefix' => 'MAT', 'fields' => ['material_code', 'material_name', 'material_category_id', 'description', 'is_active']],
        'product-categories' => ['table' => 'product_categories', 'code' => 'category_code', 'name' => 'category_name', 'prefix' => 'CAT', 'fields' => ['category_code', 'category_name', 'description', 'is_active']],
        'product-types' => ['table' => 'product_types', 'code' => 'product_type_code', 'name' => 'product_type_name', 'prefix' => 'PTY', 'fields' => ['product_type_code', 'product_type_name', 'category_id', 'prefix_code', 'description', 'is_active']],
        'ranges' => ['table' => 'ranges', 'code' => 'range_code', 'name' => 'range_name', 'prefix' => 'RNG', 'fields' => ['range_code', 'range_name', 'description', 'is_active']],
        'collections' => ['table' => 'collections', 'code' => 'collection_code', 'name' => 'collection_name', 'prefix' => 'COL', 'fields' => ['collection_code', 'collection_name', 'description', 'is_active']],
        'currencies' => ['table' => 'currencies', 'code' => 'currency_code', 'name' => 'currency_name', 'prefix' => 'CUR', 'fields' => ['currency_code', 'currency_name', 'currency_symbol', 'exchange_rate', 'is_default', 'is_active']],
        'countries' => ['table' => 'countries', 'code' => 'country_code', 'name' => 'country_name', 'prefix' => 'CTR', 'fields' => ['country_code', 'country_name', 'is_active']],
        'payment-terms' => ['table' => 'payment_terms', 'code' => 'payment_term_code', 'name' => 'payment_term_name', 'prefix' => 'PAY', 'fields' => ['payment_term_code', 'payment_term_name', 'credit_days', 'description', 'is_active']],
        'shipping-methods' => ['table' => 'shipping_methods', 'code' => 'shipping_method_code', 'name' => 'shipping_method_name', 'prefix' => 'SHP', 'fields' => ['shipping_method_code', 'shipping_method_name', 'description', 'is_active']],
        'ports' => ['table' => 'ports', 'code' => 'port_code', 'name' => 'port_name', 'prefix' => 'PRT', 'fields' => ['port_code', 'port_name', 'country_id', 'is_active']],
        'warehouses' => ['table' => 'warehouses', 'code' => 'warehouse_code', 'name' => 'warehouse_name', 'prefix' => 'WH', 'fields' => ['warehouse_code', 'warehouse_name', 'location', 'address', 'is_active']],
        'suppliers' => ['table' => 'suppliers', 'code' => 'supplier_code', 'name' => 'supplier_name', 'prefix' => 'SUP', 'fields' => ['supplier_code', 'supplier_name', 'contact_person', 'email', 'phone', 'address', 'is_active']],
        'customers' => ['table' => 'customers', 'code' => 'customer_code', 'name' => 'customer_name', 'prefix' => 'CUS', 'fields' => ['customer_code', 'customer_name', 'contact_person', 'email', 'phone', 'address', 'is_active']],
    ];

    public function index(Request $request, string $master): JsonResponse
    {
        $config = $this->config($master);
        $items = DB::table($config['table'])
            ->when($request->search, fn ($query, string $search) => $query->where(function ($inner) use ($config, $search): void {
                $inner->where($config['code'], 'like', "%{$search}%")->orWhere($config['name'], 'like', "%{$search}%");
            }))
            ->latest('id')
            ->paginate(10);

        return response()->json(['items' => $items, 'config' => $config, 'lookups' => $this->lookups()]);
    }

    public function store(ProductMasterRequest $request, string $master): JsonResponse
    {
        $config = $this->config($master);
        $data = $this->validatedData($request, $config);
        $data[$config['code']] = $data[$config['code']] ?? $this->nextCode($config);
        $data['created_at'] = now();
        $data['updated_at'] = now();
        $id = DB::table($config['table'])->insertGetId($data);

        return response()->json(['message' => 'Master record created successfully.', 'item' => DB::table($config['table'])->find($id)], 201);
    }

    public function update(ProductMasterRequest $request, string $master, int $id): JsonResponse
    {
        $config = $this->config($master);
        $data = $this->validatedData($request, $config, $id);
        $data['updated_at'] = now();
        DB::table($config['table'])->where('id', $id)->update($data);

        return response()->json(['message' => 'Master record updated successfully.', 'item' => DB::table($config['table'])->find($id)]);
    }

    public function toggle(string $master, int $id): JsonResponse
    {
        $config = $this->config($master);
        $item = DB::table($config['table'])->find($id);
        DB::table($config['table'])->where('id', $id)->update(['is_active' => ! $item->is_active, 'updated_at' => now()]);

        return response()->json(['message' => 'Master status updated.', 'item' => DB::table($config['table'])->find($id)]);
    }

    private function config(string $master): array
    {
        abort_unless(isset($this->masters[$master]), 404, 'Unknown product master.');

        return $this->masters[$master];
    }

    private function validatedData(ProductMasterRequest $request, array $config, ?int $id = null): array
    {
        $rules = [];
        foreach ($config['fields'] as $field) {
            $rules[$field] = ['nullable'];
        }
        $rules[$config['name']] = ['required', 'string', 'max:255'];
        $rules[$config['code']] = ['nullable', 'string', 'max:50', Rule::unique($config['table'], $config['code'])->ignore($id)];
        $rules['email'] = ['nullable', 'email', 'max:255'];
        $rules['exchange_rate'] = ['nullable', 'numeric', 'min:0'];
        $rules['credit_days'] = ['nullable', 'integer', 'min:0'];
        $rules['is_active'] = ['sometimes', 'boolean'];
        $rules['is_default'] = ['sometimes', 'boolean'];

        $validated = validator($request->all(), $rules)->validate();
        $data = array_intersect_key($validated, array_flip($config['fields']));
        $data['is_active'] = $request->boolean('is_active', true);
        if (in_array('is_default', $config['fields'], true)) {
            $data['is_default'] = $request->boolean('is_default');
        }

        return $data;
    }

    private function nextCode(array $config): string
    {
        $nextId = ((int) DB::table($config['table'])->max('id')) + 1;

        return $config['prefix'].'-'.str_pad((string) $nextId, 3, '0', STR_PAD_LEFT);
    }

    private function lookups(): array
    {
        return [
            'material_categories' => DB::table('material_categories')->where('is_active', true)->get(['id', 'material_category_name']),
            'product_categories' => DB::table('product_categories')->where('is_active', true)->get(['id', 'category_name']),
            'countries' => DB::table('countries')->where('is_active', true)->get(['id', 'country_name']),
        ];
    }
}
