<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BookingPaymentSchedule extends Model
{
    use HasUuids;

    protected $fillable = [
        'booking_id',
        'due_date',
        'amount',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'due_date' => 'date',
            'amount' => 'decimal:2',
        ];
    }
}
