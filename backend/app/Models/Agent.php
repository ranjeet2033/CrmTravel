<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Agent extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'agent_code',
        'legal_name',
        'trading_name',
        'contact_name',
        'mobile',
        'email',
        'address',
        'city',
        'state',
        'pin',
        'pan',
        'gstin',
        'category',
        'negotiated_rate',
        'commission',
        'credit_limit',
        'credit_days',
        'kyc_status',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'negotiated_rate' => 'decimal:2',
            'commission' => 'decimal:2',
            'credit_limit' => 'decimal:2',
            'credit_days' => 'integer',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function rates(): HasMany
    {
        return $this->hasMany(AgentRate::class);
    }

    public function documents(): HasMany
    {
        return $this->hasMany(AgentDocument::class);
    }

    public function userLinks(): HasMany
    {
        return $this->hasMany(AgentUserLink::class);
    }
}
