<?php

namespace App\Http\Controllers\Api\ProductManagement;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\ProductManagement\ProductRequest;
use App\Models\Currency;
use App\Models\Product;
use App\Models\ProductType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $products = Product::query()
            ->with('productType:id,product_type_name,prefix_code', 'category:id,category_name', 'images')
            ->when($request->search, fn ($query, string $search) => $query->where(function ($inner) use ($search): void {
                $inner->where('product_code', 'like', "%{$search}%")
                    ->orWhere('sku', 'like', "%{$search}%")
                    ->orWhere('product_name', 'like', "%{$search}%");
            }))
            ->when($request->filled('product_status'), fn ($query) => $query->where('product_status', $request->product_status))
            ->when($request->filled('is_active'), fn ($query) => $query->where('is_active', $request->boolean('is_active')))
            ->latest('id')
            ->paginate(12);

        return response()->json(['products' => $products, 'lookups' => $this->lookups()]);
    }

    public function store(ProductRequest $request): JsonResponse
    {
        $product = DB::transaction(function () use ($request): Product {
            $type = ProductType::query()->findOrFail($request->product_type_id);
            $codes = $this->generateCodes($type, $request->input('range_ids', []), $request->product_name);

            $product = new Product($this->attributes($request));
            $product->product_code = $codes['product_code'];
            $product->sku = $codes['sku'];
            $product->barcode = $codes['barcode'];
            $product->created_by = $request->user()->id;
            $product->updated_by = $request->user()->id;
            $product->save();

            $product->qr_code = $this->storeQrSvg($product);
            $product->save();
            $this->syncChildren($request, $product);

            return $product->refresh();
        });

        return response()->json(['message' => 'Product registered successfully.', 'product' => $this->serialize($product)], 201);
    }

    public function show(Product $product): JsonResponse
    {
        return response()->json(['product' => $this->serialize($product)]);
    }

    public function update(ProductRequest $request, Product $product): JsonResponse
    {
        DB::transaction(function () use ($request, $product): void {
            $product->fill($this->attributes($request));
            $product->updated_by = $request->user()->id;
            $product->save();
            $this->syncChildren($request, $product);
        });

        return response()->json(['message' => 'Product updated successfully.', 'product' => $this->serialize($product->refresh())]);
    }

    public function toggle(Product $product): JsonResponse
    {
        $product->update([
            'is_active' => ! $product->is_active,
            'updated_by' => request()->user()->id,
        ]);

        return response()->json(['message' => 'Product status updated.', 'product' => $this->serialize($product->refresh())]);
    }

    public function destroy(Product $product): JsonResponse
    {
        $product->delete();

        return response()->json(['message' => 'Product deleted successfully.']);
    }

    public function destroyImage(Product $product, int $imageId): JsonResponse
    {
        $image = $product->images()->whereKey($imageId)->firstOrFail();
        Storage::disk('public')->delete($image->file_path);
        $image->delete();

        return response()->json(['message' => 'Product image deleted successfully.', 'product' => $this->serialize($product->refresh())]);
    }

    public function destroyDocument(Product $product, int $documentId): JsonResponse
    {
        $document = $product->documents()->whereKey($documentId)->firstOrFail();
        Storage::disk('public')->delete($document->file_path);
        $document->delete();

        return response()->json(['message' => 'Product document deleted successfully.', 'product' => $this->serialize($product->refresh())]);
    }

    public function destroyVideo(Product $product, int $videoId): JsonResponse
    {
        $video = $product->videos()->whereKey($videoId)->firstOrFail();
        Storage::disk('public')->delete($video->file_path);
        $video->delete();

        return response()->json(['message' => 'Product video deleted successfully.', 'product' => $this->serialize($product->refresh())]);
    }

    private function attributes(ProductRequest $request): array
    {
        $length = (float) $request->input('length', 0);
        $breadth = (float) $request->input('breadth', 0);
        $height = (float) $request->input('height', 0);
        $volume = $length * $breadth * $height;

        return [
            ...$request->safe()->except(['range_ids', 'collection_ids', 'material_ids', 'prices', 'master_images', 'supporting_images', 'documents', 'videos']),
            'assembly_required' => $request->boolean('assembly_required'),
            'is_active' => $request->boolean('is_active', true),
            'cbm_cm' => $volume ? $volume / 1000000 : null,
            'cbm_mm' => $volume ? $volume / 1000000000 : null,
            'cbm_inch' => $volume ? $volume / 61023.744 : null,
        ];
    }

    private function syncChildren(ProductRequest $request, Product $product): void
    {
        $product->ranges()->sync($request->input('range_ids', []));
        $product->collections()->sync($request->input('collection_ids', []));
        $product->materials()->sync($request->input('material_ids', []));

        $product->prices()->delete();
        foreach ($request->input('prices', []) as $price) {
            if (! empty($price['currency_id']) && isset($price['price'])) {
                $product->prices()->create($price);
            }
        }

        $this->storeMedia($request, $product, 'master_images', 'master', 6);
        $this->storeMedia($request, $product, 'supporting_images', 'supporting', 10);
        foreach ($request->file('documents', []) as $file) {
            $product->documents()->create(['document_name' => $file->getClientOriginalName(), 'file_path' => $file->store('products/documents', 'public')]);
        }
        foreach ($request->file('videos', []) as $file) {
            $product->videos()->create(['video_name' => $file->getClientOriginalName(), 'file_path' => $file->store('products/videos', 'public')]);
        }
    }

    private function storeMedia(ProductRequest $request, Product $product, string $field, string $type, int $max): void
    {
        $existing = $product->images()->where('image_type', $type)->count();
        foreach (array_slice($request->file($field, []), 0, max(0, $max - $existing)) as $index => $file) {
            $product->images()->create([
                'image_type' => $type,
                'file_path' => $file->store('products/images', 'public'),
                'sort_order' => $existing + $index + 1,
                'is_primary' => $type === 'master' && $existing === 0 && $index === 0,
            ]);
        }
    }

    private function generateCodes(ProductType $type, array $rangeIds, string $productName): array
    {
        $prefix = strtoupper($type->prefix_code);
        $sequence = Product::query()->where('product_code', 'like', "{$prefix}-%")->count() + 1;
        $number = str_pad((string) $sequence, 3, '0', STR_PAD_LEFT);
        $rangeCode = 'GEN';
        if ($rangeIds) {
            $range = DB::table('ranges')->where('id', $rangeIds[0])->first();
            $rangeCode = strtoupper(substr(preg_replace('/[^A-Za-z]/', '', $range?->range_name ?? 'GEN'), 0, 3)) ?: 'GEN';
        }

        return [
            'product_code' => "{$prefix}-{$number}",
            'sku' => "{$prefix}-{$rangeCode}-{$number}",
            'barcode' => strtoupper($prefix).date('ymd').$number,
        ];
    }

    private function storeQrSvg(Product $product): string
    {
        $payload = "{$product->product_code}\n{$product->sku}\n{$product->product_name}";
        $safe = e($payload);
        $svg = "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"240\" height=\"240\"><rect width=\"240\" height=\"240\" fill=\"white\"/><rect x=\"20\" y=\"20\" width=\"200\" height=\"200\" fill=\"none\" stroke=\"black\" stroke-width=\"4\"/><text x=\"120\" y=\"112\" text-anchor=\"middle\" font-size=\"16\" font-family=\"Arial\">{$safe}</text></svg>";
        $path = 'products/qr/'.Str::slug($product->product_code).'.svg';
        Storage::disk('public')->put($path, $svg);

        return $path;
    }

    private function serialize(Product $product): array
    {
        $product->load('productType', 'category', 'countryOfOrigin', 'materials', 'ranges', 'collections', 'prices.currency', 'images', 'documents', 'videos');
        $data = $product->toArray();
        $data['qr_code_url'] = $product->qr_code ? Storage::disk('public')->url($product->qr_code) : null;

        foreach (['images', 'documents', 'videos'] as $relation) {
            $data[$relation] = collect($data[$relation])->map(function ($item) {
                $item['file_url'] = Storage::disk('public')->url($item['file_path']);
                return $item;
            })->all();
        }

        return $data;
    }

    private function lookups(): array
    {
        return [
            'product_types' => DB::table('product_types')->where('is_active', true)->get(),
            'product_categories' => DB::table('product_categories')->where('is_active', true)->get(),
            'ranges' => DB::table('ranges')->where('is_active', true)->get(),
            'collections' => DB::table('collections')->where('is_active', true)->get(),
            'materials' => DB::table('materials')->where('is_active', true)->get(),
            'currencies' => Currency::query()->where('is_active', true)->get(),
            'countries' => DB::table('countries')->where('is_active', true)->get(),
        ];
    }
}
