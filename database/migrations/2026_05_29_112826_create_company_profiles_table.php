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
        Schema::create('company_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('legal_company_name')->nullable();
            $table->string('company_code')->nullable()->unique();
            $table->text('company_description')->nullable();

            $table->string('company_logo')->nullable();
            $table->string('report_logo')->nullable();
            $table->string('watermark_logo')->nullable();
            $table->string('company_stamp')->nullable();
            $table->string('authorized_signature')->nullable();

            $table->string('phone')->nullable();
            $table->string('mobile')->nullable();
            $table->string('email')->nullable();
            $table->string('support_email')->nullable();
            $table->string('website')->nullable();

            $table->string('address_line_1')->nullable();
            $table->string('address_line_2')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('country')->nullable();
            $table->string('postal_code')->nullable();

            $table->string('gst_number')->nullable();
            $table->string('pan_number')->nullable();
            $table->string('cin_number')->nullable();
            $table->string('iec_code')->nullable();
            $table->string('msme_number')->nullable();
            $table->string('tan_number')->nullable();

            $table->string('bank_name')->nullable();
            $table->string('branch_name')->nullable();
            $table->string('account_name')->nullable();
            $table->string('account_number')->nullable();
            $table->string('ifsc_code')->nullable();
            $table->string('swift_code')->nullable();
            $table->string('upi_id')->nullable();
            $table->string('qr_code_image')->nullable();

            $table->string('managing_director')->nullable();
            $table->string('purchase_head')->nullable();
            $table->string('production_head')->nullable();
            $table->string('accounts_head')->nullable();
            $table->string('export_manager')->nullable();

            $table->string('default_currency', 3)->nullable();
            $table->date('financial_year_start')->nullable();
            $table->date('financial_year_end')->nullable();
            $table->string('timezone')->nullable();
            $table->string('language')->nullable();
            $table->boolean('is_active')->default(true);

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('company_profiles');
    }
};
