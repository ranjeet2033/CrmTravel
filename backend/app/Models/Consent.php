<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Consent extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'subject_type',
        'subject_id',
        'channel',
        'purpose',
        'status',
        'opt_in',
        'channel_preference',
        'source',
        'captured_at',
    ];

    protected function casts(): array
    {
        return [
            'opt_in' => 'boolean',
            'captured_at' => 'datetime',
        ];
    }
}
