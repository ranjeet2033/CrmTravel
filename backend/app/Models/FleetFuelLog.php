<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FleetFuelLog extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'vehicle_id',
        'driver_id',
        'trip_id',
        'fuel_date',
        'fuel_station',
        'fuel_type',
        'quantity_litres',
        'rate_per_unit',
        'total_amount',
        'odometer_reading',
        'is_full_tank',
        'payment_mode',
        'receipt_ref',
        'mileage_kmpl',
        'anomaly_flag',
        'duplicate_flag',
        'anomaly_note',
        'created_by',
        'journal_entry_id',
    ];

    protected function casts(): array
    {
        return [
            'fuel_date' => 'datetime',
            'quantity_litres' => 'decimal:2',
            'rate_per_unit' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'odometer_reading' => 'integer',
            'is_full_tank' => 'boolean',
            'mileage_kmpl' => 'decimal:2',
            'anomaly_flag' => 'boolean',
            'duplicate_flag' => 'boolean',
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
