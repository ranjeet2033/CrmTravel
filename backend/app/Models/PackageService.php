<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackageService extends Model
{
    use HasUuids;

    protected $fillable = [
        'package_id',
        'service_type',
        'vendor_id',
        'hotel_id',
        'vendor_rate_id',
        'description',
        'room_category',
        'meal_plan',
        'vehicle_category',
        'season_name',
        'quantity',
        'unit',
        'nights_days',
        'extra_persons',
        'unit_cost',
        'extra_person_rate',
        'children_no_bed',
        'child_count',
        'child_without_bed_rate',
        'child_rate',
        'tax_code_id',
        'taxable_treatment',
        'total_cost',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'decimal:2',
            'nights_days' => 'integer',
            'extra_persons' => 'integer',
            'unit_cost' => 'decimal:2',
            'extra_person_rate' => 'decimal:2',
            'children_no_bed' => 'integer',
            'child_count' => 'integer',
            'child_without_bed_rate' => 'decimal:2',
            'child_rate' => 'decimal:2',
            'total_cost' => 'decimal:2',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }

    public function vendorRate(): BelongsTo
    {
        return $this->belongsTo(VendorRate::class);
    }
}
