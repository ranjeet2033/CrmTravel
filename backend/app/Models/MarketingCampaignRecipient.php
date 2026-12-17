<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketingCampaignRecipient extends Model
{
    use HasUuids;

    protected $fillable = [
        'campaign_id',
        'contact_id',
        'name',
        'recipient',
        'status',
        'error_message',
        'viewed_at',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'viewed_at' => 'datetime',
            'sent_at' => 'datetime',
        ];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(MarketingCampaign::class, 'campaign_id');
    }
}
