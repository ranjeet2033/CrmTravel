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
        'title',
        'destinations_route',
        'cover_photo_url',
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
        'pricing_mode',
        'gst_mode',
        'base_markup_percent',
        'extra_markup',
        'cgst_percent',
        'sgst_percent',
        'igst_percent',
        'tcs_percent',
        'currency',
        'selected_option',
        'early_bird_offer',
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
            'base_markup_percent' => 'decimal:2',
            'extra_markup' => 'decimal:2',
            'cgst_percent' => 'decimal:2',
            'sgst_percent' => 'decimal:2',
            'igst_percent' => 'decimal:2',
            'tcs_percent' => 'decimal:2',
            'selected_option' => 'integer',
            'payment_schedule' => 'array',
            'accepted_at' => 'datetime',
            'accepted_revision' => 'integer',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(QuotationItem::class)->orderBy('day_no')->orderBy('created_at');
    }

    public function days(): HasMany
    {
        return $this->hasMany(QuotationDay::class)->orderBy('day_no');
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

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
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
