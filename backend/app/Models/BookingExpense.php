<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingExpense extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'booking_id',
        'overhead_account',
        'vendor_id',
        'expense_type',
        'amount',
        'tax_code_id',
        'attachment_id',
        'itc_review_status',
    ];

    protected function casts(): array
    {
        return ['amount' => 'decimal:2'];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }
}
