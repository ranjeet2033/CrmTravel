<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuotationItem extends Model
{
    use HasUuids;

    protected $fillable = [
        'quotation_id',
        'day_no',
        'event_date',
        'hotel_option',
        'vendor_id',
        'hotel_id',
        'vendor_rate_id',
        'service_type',
        'description',
        'qty',
        'rooms',
        'nights',
        'unit_rate',
        'net_cost',
        'room_rate',
        'extra_persons',
        'adult_count',
        'extra_person_rate',
        'children_no_bed',
        'child_count',
        'child_without_bed_rate',
        'child_rate',
        'markup_percent',
        'meal_plan',
        'room_type',
        'vehicle_category',
        'season_name',
        'star_rating',
        'check_in',
        'check_out',
        'start_time',
        'end_time',
        'notes',
        'discount',
        'taxable_value',
        'tax_code_id',
        'tax_amount',
        'total',
        'cost_snapshot',
    ];

    protected function casts(): array
    {
        return [
            'day_no' => 'integer',
            'event_date' => 'date',
            'hotel_option' => 'integer',
            'qty' => 'decimal:2',
            'rooms' => 'integer',
            'nights' => 'integer',
            'unit_rate' => 'decimal:2',
            'net_cost' => 'decimal:2',
            'room_rate' => 'decimal:2',
            'extra_persons' => 'integer',
            'adult_count' => 'integer',
            'extra_person_rate' => 'decimal:2',
            'children_no_bed' => 'integer',
            'child_count' => 'integer',
            'child_without_bed_rate' => 'decimal:2',
            'child_rate' => 'decimal:2',
            'markup_percent' => 'decimal:2',
            'star_rating' => 'integer',
            'check_in' => 'date',
            'check_out' => 'date',
            'discount' => 'decimal:2',
            'taxable_value' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'total' => 'decimal:2',
            'cost_snapshot' => 'decimal:2',
        ];
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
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
