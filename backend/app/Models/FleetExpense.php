<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FleetExpense extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'vehicle_id',
        'driver_id',
        'trip_id',
        'expense_date',
        'category',
        'amount',
        'description',
        'payment_mode',
        'payee_name',
        'receipt_ref',
        'status',
        'approved_by',
        'journal_entry_id',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'expense_date' => 'date',
            'amount' => 'decimal:2',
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
