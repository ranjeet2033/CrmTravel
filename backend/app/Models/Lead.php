<?php

namespace App\Models;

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
        'campaign',
        'contact_name',
        'mobile',
        'email',
        'travel_start',
        'travel_end',
        'adults',
        'children',
        'infants',
        'rooms',
        'hotel_category',
        'transport',
        'budget',
        'special_requirements',
        'priority',
        'status',
        'owner_user_id',
        'team',
        'next_followup_at',
        'lost_reason',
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
            'version' => 'integer',
        ];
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
}
