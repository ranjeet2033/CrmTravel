<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class TaxCode extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'code',
        'sac',
        'rate',
        'component_rule',
        'supply_category',
        'effective_from',
        'effective_to',
        'ca_approved',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'rate' => 'decimal:2',
            'effective_from' => 'date',
            'effective_to' => 'date',
            'ca_approved' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
