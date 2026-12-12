<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TaxTransaction extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'source_type',
        'source_id',
        'tax_code_id',
        'taxable_value',
        'cgst',
        'sgst',
        'igst',
        'cess',
        'itc_eligible',
        'reversal_amount',
    ];

    protected function casts(): array
    {
        return [
            'taxable_value' => 'decimal:2',
            'cgst' => 'decimal:2',
            'sgst' => 'decimal:2',
            'igst' => 'decimal:2',
            'cess' => 'decimal:2',
            'itc_eligible' => 'boolean',
            'reversal_amount' => 'decimal:2',
        ];
    }

    public function taxCode(): BelongsTo
    {
        return $this->belongsTo(TaxCode::class);
    }
}
