<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CompanyProfile extends Model
{
    protected $fillable = [
        'company_name',
        'legal_company_name',
        'company_code',
        'company_description',
        'company_logo',
        'report_logo',
        'watermark_logo',
        'company_stamp',
        'authorized_signature',
        'phone',
        'mobile',
        'email',
        'support_email',
        'website',
        'address_line_1',
        'address_line_2',
        'city',
        'state',
        'country',
        'postal_code',
        'gst_number',
        'pan_number',
        'cin_number',
        'iec_code',
        'msme_number',
        'tan_number',
        'bank_name',
        'branch_name',
        'account_name',
        'account_number',
        'ifsc_code',
        'swift_code',
        'upi_id',
        'qr_code_image',
        'managing_director',
        'purchase_head',
        'production_head',
        'accounts_head',
        'export_manager',
        'default_currency',
        'financial_year_start',
        'financial_year_end',
        'timezone',
        'language',
        'is_active',
        'created_by',
        'updated_by',
    ];

    protected function casts(): array
    {
        return [
            'financial_year_start' => 'date:Y-m-d',
            'financial_year_end' => 'date:Y-m-d',
            'is_active' => 'boolean',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
