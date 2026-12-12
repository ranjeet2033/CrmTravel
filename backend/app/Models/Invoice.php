<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use LogicException;

class Invoice extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'invoice_no',
        'invoice_type',
        'invoice_date',
        'customer_id',
        'agent_id',
        'booking_id',
        'place_of_supply',
        'taxable_total',
        'tax_total',
        'grand_total',
        'due_date',
        'status',
        'journal_entry_id',
        'posted_at',
    ];

    protected function casts(): array
    {
        return [
            'invoice_date' => 'date',
            'due_date' => 'date',
            'taxable_total' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'posted_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::deleting(function (Invoice $inv) {
            if ($inv->getOriginal('status') !== 'draft') {
                throw new LogicException('Posted invoices are immutable and cannot be deleted.');
            }
        });
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
