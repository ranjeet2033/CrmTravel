<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FleetMeterLog extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'vehicle_id',
        'driver_id',
        'trip_id',
        'log_date',
        'start_odometer',
        'end_odometer',
        'distance_km',
        'start_taxi_meter',
        'end_taxi_meter',
        'anomaly_flag',
        'anomaly_note',
        'photo_ref',
        'submitted_by',
    ];

    protected function casts(): array
    {
        return [
            'log_date' => 'date',
            'start_odometer' => 'integer',
            'end_odometer' => 'integer',
            'distance_km' => 'integer',
            'start_taxi_meter' => 'decimal:2',
            'end_taxi_meter' => 'decimal:2',
            'anomaly_flag' => 'boolean',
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

    public function trip(): BelongsTo
    {
        return $this->belongsTo(FleetTrip::class, 'trip_id');
    }
}
