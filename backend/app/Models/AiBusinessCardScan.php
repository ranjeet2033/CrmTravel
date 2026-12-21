<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AiBusinessCardScan extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'file_id',
        'created_by',
        'status',
        'provider',
        'model',
        'extracted_json',
        'duplicate_matches_json',
        'committed_lead_id',
        'committed_customer_id',
        'committed_agent_id',
        'error_message',
        'processed_at',
        'committed_at',
    ];

    protected function casts(): array
    {
        return [
            'extracted_json' => 'array',
            'duplicate_matches_json' => 'array',
            'processed_at' => 'datetime',
            'committed_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'file_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function committedLead(): BelongsTo
    {
        return $this->belongsTo(Lead::class, 'committed_lead_id');
    }

    public function committedCustomer(): BelongsTo
    {
        return $this->belongsTo(Customer::class, 'committed_customer_id');
    }

    public function committedAgent(): BelongsTo
    {
        return $this->belongsTo(Agent::class, 'committed_agent_id');
    }
}
