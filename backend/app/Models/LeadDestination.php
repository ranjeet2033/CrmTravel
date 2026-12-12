<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class LeadDestination extends Model
{
    use HasUuids;

    protected $fillable = [
        'lead_id',
        'destination_id',
        'nights',
    ];
}
