<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Lead extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'lead_no',
        'lead_type',
        'agent_id',
        'customer_id',
        'source_id',
        'external_lead_id',
        'campaign',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'salutation',
        'contact_name',
        'mobile',
        'email',
        'destination_name',
        'travel_month',
        'travel_start',
        'travel_end',
        'adults',
        'children',
        'infants',
        'rooms',
        'hotel_category',
        'transport',
        'service_type',
        'budget',
        'special_requirements',
        'priority',
        'status',
        'owner_user_id',
        'team',
        'next_followup_at',
        'lost_reason',
        'raw_payload',
        'version',
    ];

    protected function casts(): array
    {
        return [
            'travel_start' => 'date',
            'travel_end' => 'date',
            'adults' => 'integer',
            'children' => 'integer',
            'infants' => 'integer',
            'rooms' => 'integer',
            'budget' => 'decimal:2',
            'next_followup_at' => 'datetime',
            'raw_payload' => 'array',
            'version' => 'integer',
        ];
    }

    /**
     * Normalize case and common UI aliases to canonical B2B / B2C while preserving
     * unrecognized non-empty strings so validation still rejects invalid values.
     */
    public static function normalizeLeadType(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $normalized = strtoupper(trim($value));
        return match ($normalized) {
            'B2B', 'AGENT', 'B2B PARTNER', 'PARTNER' => 'B2B',
            'B2C', 'CLIENT', 'DIRECT', 'CUSTOMER', 'CLIENT (B2C DIRECT)' => 'B2C',
            default => $normalized,
        };
    }

    protected function leadType(): Attribute
    {
        return Attribute::make(
            get: function ($value) {
                $norm = self::normalizeLeadType($value !== null ? (string) $value : null);
                return ($norm === null || $norm === '') ? 'B2C' : $norm;
            },
            set: function ($value) {
                $norm = self::normalizeLeadType($value !== null ? (string) $value : null);
                return ($norm === null || $norm === '') ? 'B2C' : $norm;
            },
        );
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_user_id');
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function source(): BelongsTo
    {
        return $this->belongsTo(LeadSource::class, 'source_id');
    }

    public function destinations(): BelongsToMany
    {
        return $this->belongsToMany(Destination::class, 'lead_destinations')
            ->using(LeadDestination::class)
            ->withPivot('nights')
            ->withTimestamps();
    }

    public function assignments(): HasMany
    {
        return $this->hasMany(LeadAssignment::class)->orderByDesc('assigned_at');
    }

    public function followups(): HasMany
    {
        return $this->hasMany(Followup::class)->orderBy('due_at');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(LeadAttachment::class);
    }

    public function activities(): HasMany
    {
        return $this->hasMany(LeadActivity::class)->orderByDesc('occurred_at');
    }

    public function notes(): HasMany
    {
        return $this->hasMany(LeadNote::class)->orderByDesc('created_at');
    }

    public function quotations(): HasMany
    {
        return $this->hasMany(Quotation::class)->orderByDesc('created_at')->orderByDesc('revision_no');
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class)->orderByDesc('created_at');
    }
}
