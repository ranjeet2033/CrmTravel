<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Quotation extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'quotation_no',
        'revision_no',
        'lead_id',
        'customer_id',
        'agent_id',
        'package_id',
        'issue_date',
        'valid_until',
        'status',
        'travel_start',
        'travel_end',
        'pax_snapshot',
        'subtotal',
        'discount_total',
        'taxable_total',
        'tax_total',
        'grand_total',
        'terms',
        'inclusions',
        'exclusions',
        'payment_schedule',
        'cancellation_policy',
        'prepared_by',
        'approver_id',
        'accepted_at',
        'accepted_revision',
    ];

    protected function casts(): array
    {
        return [
            'revision_no' => 'integer',
            'issue_date' => 'date',
            'valid_until' => 'date',
            'travel_start' => 'date',
            'travel_end' => 'date',
            'pax_snapshot' => 'array',
            'subtotal' => 'decimal:2',
            'discount_total' => 'decimal:2',
            'taxable_total' => 'decimal:2',
            'tax_total' => 'decimal:2',
            'grand_total' => 'decimal:2',
            'payment_schedule' => 'array',
            'accepted_at' => 'datetime',
            'accepted_revision' => 'integer',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class);
    }

    public function approvals(): HasMany
    {
        return $this->hasMany(QuotationApproval::class)->orderByDesc('created_at');
    }

    public function events(): HasMany
    {
        return $this->hasMany(QuotationEvent::class)->orderByDesc('occurred_at');
    }

    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function preparer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'prepared_by');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approver_id');
    }
}
