<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AgentDocument extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'agent_id',
        'file_id',
        'type',
        'verification_status',
        'remarks',
    ];

    public function agent(): BelongsTo
    {
        return $this->belongsTo(Agent::class);
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'file_id');
    }
}
