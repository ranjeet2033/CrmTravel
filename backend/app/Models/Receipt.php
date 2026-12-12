<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Receipt extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'receipt_no',
        'receipt_date',
        'party_type',
        'party_id',
        'booking_id',
        'amount',
        'unallocated_amount',
        'mode',
        'bank_account_id',
        'gateway_ref',
        'is_advance',
        'status',
        'journal_entry_id',
        'created_by',
    ];

    protected $casts = [
        'receipt_date' => 'date',
        'amount' => 'decimal:2',
        'unallocated_amount' => 'decimal:2',
        'is_advance' => 'boolean',
    ];

    public function allocations(): HasMany
    {
        return $this->hasMany(ReceiptAllocation::class);
    }

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
