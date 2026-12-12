<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OperationTask extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'booking_id',
        'assigned_to',
        'task',
        'due_at',
        'priority',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return ['due_at' => 'datetime'];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
