<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Booking extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'booking_no',
        'booking_type',
        'lead_id',
        'quotation_id',
        'accepted_revision',
        'customer_id',
        'agent_id',
        'booking_date',
        'travel_start',
        'travel_end',
        'pax',
        'selling_value',
        'discount',
        'tax',
        'total',
        'advance_required',
        'advance_received',
        'balance',
        'credit_approved_by',
        'financial_status',
        'operations_status',
        'special_instructions',
        'version',
    ];

    protected function casts(): array
    {
        return [
            'accepted_revision' => 'integer',
            'booking_date' => 'date',
            'travel_start' => 'date',
            'travel_end' => 'date',
            'pax' => 'array',
            'selling_value' => 'decimal:2',
            'discount' => 'decimal:2',
            'tax' => 'decimal:2',
            'total' => 'decimal:2',
            'advance_required' => 'decimal:2',
            'advance_received' => 'decimal:2',
            'balance' => 'decimal:2',
            'version' => 'integer',
        ];
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function quotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function travellers(): HasMany
    {
        return $this->hasMany(BookingTraveller::class);
    }

    public function services(): HasMany
    {
        return $this->hasMany(BookingService::class);
    }

    public function amendments(): HasMany
    {
        return $this->hasMany(BookingAmendment::class)->orderByDesc('amendment_no');
    }

    public function cancellation(): HasOne
    {
        return $this->hasOne(BookingCancellation::class);
    }

    public function paymentSchedules(): HasMany
    {
        return $this->hasMany(BookingPaymentSchedule::class)->orderBy('due_date');
    }

    public function statusHistory(): HasMany
    {
        return $this->hasMany(BookingStatusHistory::class)->orderByDesc('occurred_at');
    }

    public function vouchers(): HasMany
    {
        return $this->hasMany(Voucher::class)->orderByDesc('created_at');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class)->orderByDesc('created_at');
    }

    public function receipts(): HasMany
    {
        return $this->hasMany(Receipt::class)->orderByDesc('receipt_date');
    }

    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class)->orderByDesc('created_at');
    }

    public function expenses(): HasMany
    {
        return $this->hasMany(BookingExpense::class)->orderByDesc('created_at');
    }
}
