<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class MarketingTemplate extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'channel',
        'name',
        'subject',
        'body',
        'whatsapp_formats',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'whatsapp_formats' => 'array',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
