<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\Pivot;

class LeadDestination extends Pivot
{
    use HasUuids;

    protected $table = 'lead_destinations';
    public $incrementing = false;
    protected $keyType = 'string';

    protected $fillable = [
        'lead_id',
        'destination_id',
        'nights',
    ];
}
