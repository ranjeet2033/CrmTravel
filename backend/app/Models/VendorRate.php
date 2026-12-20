<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorRate extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'vendor_id',
        'rate_type',
        'hotel_id',
        'room_category',
        'meal_plan',
        'vehicle_category',
        'activity_name',
        'season_name',
        'pricing_unit',
        'service',
        'rate',
        'child_rate',
        'extra_person_rate',
        'child_with_bed_rate',
        'child_without_bed_rate',
        'effective_from',
        'effective_to',
    ];

    protected function casts(): array
    {
        return [
            'rate' => 'decimal:2',
            'child_rate' => 'decimal:2',
            'extra_person_rate' => 'decimal:2',
            'child_with_bed_rate' => 'decimal:2',
            'child_without_bed_rate' => 'decimal:2',
            'effective_from' => 'date',
            'effective_to' => 'date',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }
}
