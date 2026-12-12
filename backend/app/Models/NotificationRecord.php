<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationRecord extends Model
{
    use HasUuids;

    protected $table = 'notifications';

    protected $fillable = [
        'company_id',
        'recipient_user_id',
        'channel',
        'title',
        'message',
        'related_type',
        'related_id',
        'status',
        'scheduled_at',
        'read_at',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_at' => 'datetime',
            'read_at' => 'datetime',
        ];
    }

    public function recipient(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recipient_user_id');
    }
}
