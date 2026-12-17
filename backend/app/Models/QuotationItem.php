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
        'service_type',
        'description',
        'qty',
        'unit_rate',
        'net_cost',
        'markup_percent',
        'meal_plan',
        'room_type',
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
            'unit_rate' => 'decimal:2',
            'net_cost' => 'decimal:2',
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
}
