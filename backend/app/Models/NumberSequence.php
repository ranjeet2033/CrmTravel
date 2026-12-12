<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NumberSequence extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'type',
        'financial_year',
        'prefix',
        'next_value',
        'padding',
    ];

    protected function casts(): array
    {
        return [
            'next_value' => 'integer',
            'padding' => 'integer',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }
}
