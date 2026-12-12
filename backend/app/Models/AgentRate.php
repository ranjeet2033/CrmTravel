<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentRate extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'agent_id',
        'rule',
        'effective_from',
        'effective_to',
    ];

    protected function casts(): array
    {
        return [
            'rule' => 'array',
            'effective_from' => 'date',
            'effective_to' => 'date',
        ];
    }

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }
}
