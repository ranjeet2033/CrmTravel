<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BookingAmendment extends Model
{
    use HasUuids;

    protected $fillable = [
        'booking_id',
        'amendment_no',
        'reason',
        'old_values',
        'new_values',
        'amount_delta',
        'approval_status',
        'requested_by',
        'approved_by',
    ];

    protected function casts(): array
    {
        return [
            'amendment_no' => 'integer',
            'old_values' => 'array',
            'new_values' => 'array',
            'amount_delta' => 'decimal:2',
        ];
    }
}
