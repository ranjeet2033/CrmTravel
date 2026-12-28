<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FleetTrip extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'trip_no',
        'booking_id',
        'customer_id',
        'customer_name',
        'customer_mobile',
        'trip_type',
        'pickup_location',
        'drop_location',
        'scheduled_start',
        'scheduled_end',
        'vehicle_id',
        'driver_id',
        'agreed_amount',
        'advance_received',
        'balance_amount',
        'status',
        'start_odometer',
        'end_odometer',
        'total_km',
        'start_taxi_meter',
        'end_taxi_meter',
        'notes',
        'issue_note',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'scheduled_start' => 'datetime',
            'scheduled_end' => 'datetime',
            'agreed_amount' => 'decimal:2',
            'advance_received' => 'decimal:2',
            'balance_amount' => 'decimal:2',
            'start_odometer' => 'integer',
            'end_odometer' => 'integer',
            'total_km' => 'integer',
            'start_taxi_meter' => 'decimal:2',
            'end_taxi_meter' => 'decimal:2',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Driver::class);
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
