<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FleetMaintenanceLog extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'vehicle_id',
        'service_date',
        'odometer_reading',
        'service_type',
        'workshop_name',
        'job_details',
        'parts_cost',
        'labour_cost',
        'total_cost',
        'downtime_days',
        'next_service_date',
        'next_service_km',
        'status',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'service_date' => 'date',
            'odometer_reading' => 'integer',
            'parts_cost' => 'decimal:2',
            'labour_cost' => 'decimal:2',
            'total_cost' => 'decimal:2',
            'downtime_days' => 'integer',
            'next_service_date' => 'date',
            'next_service_km' => 'integer',
        ];
    }

    public function vehicle(): BelongsTo
    {
        return $this->belongsTo(Vehicle::class);
    }
}
