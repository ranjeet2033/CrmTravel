<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class BookingTraveller extends Model
{
    use HasUuids;

    protected $fillable = [
        'booking_id',
        'traveller_id',
        'full_name',
        'dob',
        'nationality',
        'document_ref_masked',
    ];

    protected function casts(): array
    {
        return ['dob' => 'date'];
    }
}
