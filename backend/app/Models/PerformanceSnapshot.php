<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PerformanceSnapshot extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'employee_id',
        'period',
        'leads_assigned',
        'leads_converted',
        'bookings_count',
        'attributed_revenue',
        'computed_at',
    ];

    protected $casts = ['attributed_revenue' => 'decimal:2', 'computed_at' => 'datetime'];
}
