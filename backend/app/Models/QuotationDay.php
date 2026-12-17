<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class QuotationDay extends Model
{
    use HasUuids;

    protected $fillable = [
        'quotation_id',
        'day_no',
        'day_date',
        'destination_name',
        'title',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'day_no' => 'integer',
            'day_date' => 'date',
        ];
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }
}
