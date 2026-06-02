<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('product_code')->unique();
            $table->string('sku')->unique();
            $table->string('barcode')->unique()->nullable();
            $table->string('qr_code')->nullable();
            $table->foreignId('product_type_id')->nullable()->constrained('product_types')->nullOnDelete();
            $table->foreignId('product_category_id')->nullable()->constrained('product_categories')->nullOnDelete();
            $table->string('product_name');
            $table->text('description')->nullable();
            $table->string('vendor_code')->nullable();
            $table->string('supplier_code')->nullable();
            $table->foreignId('country_of_origin_id')->nullable()->constrained('countries')->nullOnDelete();
            $table->decimal('length', 12, 3)->nullable();
            $table->decimal('breadth', 12, 3)->nullable();
            $table->decimal('height', 12, 3)->nullable();
            $table->string('dimension_unit', 10)->nullable();
            $table->decimal('cbm_cm', 16, 6)->nullable();
            $table->decimal('cbm_mm', 16, 6)->nullable();
            $table->decimal('cbm_inch', 16, 6)->nullable();
            $table->decimal('net_weight', 12, 3)->nullable();
            $table->decimal('gross_weight', 12, 3)->nullable();
            $table->string('weight_unit', 10)->nullable();
            $table->boolean('assembly_required')->default(false);
            $table->text('material_description')->nullable();
            $table->string('product_status')->default('Draft');
            $table->string('lifecycle_status')->default('Development');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('product_materials', function (Blueprint $table) {
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('material_id')->constrained()->cascadeOnDelete();
            $table->primary(['product_id', 'material_id']);
        });

        Schema::create('product_collections', function (Blueprint $table) {
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('collection_id')->constrained()->cascadeOnDelete();
            $table->primary(['product_id', 'collection_id']);
        });

        Schema::create('product_ranges', function (Blueprint $table) {
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('range_id')->constrained()->cascadeOnDelete();
            $table->primary(['product_id', 'range_id']);
        });

        Schema::create('product_prices', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('currency_id')->constrained()->cascadeOnDelete();
            $table->decimal('price', 14, 2);
            $table->timestamps();
            $table->unique(['product_id', 'currency_id']);
        });

        Schema::create('product_images', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('image_type')->default('master');
            $table->string('file_path');
            $table->unsignedTinyInteger('sort_order')->default(1);
            $table->boolean('is_primary')->default(false);
            $table->timestamps();
        });

        Schema::create('product_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('document_name')->nullable();
            $table->string('file_path');
            $table->timestamps();
        });

        Schema::create('product_videos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->string('video_name')->nullable();
            $table->string('file_path');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        foreach (['product_videos', 'product_documents', 'product_images', 'product_prices', 'product_ranges', 'product_collections', 'product_materials', 'products'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
