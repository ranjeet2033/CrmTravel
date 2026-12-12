<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class IntegrationEvent extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'provider',
        'event_type',
        'provider_ref',
        'payload_hash',
        'processed_at',
        'status',
    ];

    protected $casts = [
        'processed_at' => 'datetime',
    ];
}
