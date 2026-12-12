<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class TourCompletion extends Model
{
    use HasUuids;

    public $timestamps = false;

    protected $fillable = [
        'booking_id',
        'remarks',
        'checks',
        'completed_by',
        'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'checks' => 'array',
            'completed_at' => 'datetime',
        ];
    }
}
