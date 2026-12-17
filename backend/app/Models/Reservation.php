<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Reservation extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'booking_id',
        'booking_service_id',
        'supplier_id',
        'hotel_id',
        'room_type',
        'check_in',
        'check_out',
        'rooms',
        'meal_plan',
        'guest_names',
        'rate',
        'confirmation_no',
        'status',
        'confirmed_at',
    ];

    protected function casts(): array
    {
        return [
            'check_in' => 'date',
            'check_out' => 'date',
            'rooms' => 'integer',
            'guest_names' => 'array',
            'rate' => 'decimal:2',
            'confirmed_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Vendor::class, 'supplier_id');
    }

    public function vendor(): BelongsTo
    {
        return $this->supplier();
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }
}
