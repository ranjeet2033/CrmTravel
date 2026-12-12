<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Message extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'message_id',
        'recipient',
        'channel',
        'template_id',
        'body',
        'related_type',
        'related_id',
        'scheduled_at',
        'provider_id',
        'status',
        'error',
        'attempts',
        'created_by',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'attempts' => 'integer',
    ];

    public function template(): BelongsTo
    {
        return $this->belongsTo(MessageTemplate::class, 'template_id');
    }
}
