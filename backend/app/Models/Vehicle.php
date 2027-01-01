<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vehicle extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'vendor_id',
        'vehicle_code',
        'category',
        'make_model',
        'registration_no',
        'capacity',
        'fuel_type',
        'ownership_type',
        'purchase_date',
        'purchase_value',
        'assigned_driver_id',
        'insurance_expiry',
        'fitness_expiry',
        'permit_expiry',
        'puc_expiry',
        'token_tax_expiry',
        'current_odometer',
        'loan_lender',
        'loan_emi_amount',
        'monthly_fixed_cost',
        'monthly_depreciation',
        'notes',
        'photo_file_id',
        'documents_json',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'capacity' => 'integer',
            'current_odometer' => 'integer',
            'purchase_date' => 'date',
            'insurance_expiry' => 'date',
            'fitness_expiry' => 'date',
            'permit_expiry' => 'date',
            'puc_expiry' => 'date',
            'token_tax_expiry' => 'date',
            'purchase_value' => 'decimal:2',
            'loan_emi_amount' => 'decimal:2',
            'monthly_fixed_cost' => 'decimal:2',
            'monthly_depreciation' => 'decimal:2',
            'documents_json' => 'array',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function assignedDriver(): BelongsTo
    {
        return $this->belongsTo(Driver::class, 'assigned_driver_id');
    }
}
