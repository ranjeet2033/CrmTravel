<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BookingCancellation extends Model
{
    use HasUuids;

    protected $fillable = [
        'booking_id',
        'reason',
        'cancelled_at',
        'charges',
        'refund_due',
        'status',
        'cancelled_by',
    ];

    protected function casts(): array
    {
        return [
            'cancelled_at' => 'datetime',
            'charges' => 'decimal:2',
            'refund_due' => 'decimal:2',
        ];
    }
}
