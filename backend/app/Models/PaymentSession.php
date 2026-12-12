<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentSession extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'order_ref',
        'customer_id',
        'booking_id',
        'invoice_id',
        'amount',
        'currency',
        'provider',
        'provider_ref',
        'status',
        'checkout_url',
        'receipt_id',
        'raw_metadata',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'raw_metadata' => 'array',
    ];

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
