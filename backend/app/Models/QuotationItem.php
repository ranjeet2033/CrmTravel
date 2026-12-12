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
        'service_type',
        'description',
        'qty',
        'unit_rate',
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
            'qty' => 'decimal:2',
            'unit_rate' => 'decimal:2',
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
