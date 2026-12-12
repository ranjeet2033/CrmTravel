<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeadActivity extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'lead_id',
        'actor_id',
        'type',
        'description',
        'meta_json',
        'occurred_at',
    ];

    protected function casts(): array
    {
        return [
            'meta_json' => 'array',
            'occurred_at' => 'datetime',
        ];
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_id');
    }
}
