<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FleetDriverSettlement extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'driver_id',
        'settlement_no',
        'period',
        'settlement_date',
        'base_salary',
        'trip_commission',
        'allowances',
        'expense_reimbursement',
        'advances_deducted',
        'cash_collected_deducted',
        'other_deductions',
        'net_payable',
        'payment_mode',
        'status',
        'notes',
        'journal_entry_id',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'settlement_date' => 'date',
            'base_salary' => 'decimal:2',
            'trip_commission' => 'decimal:2',
            'allowances' => 'decimal:2',
            'expense_reimbursement' => 'decimal:2',
            'advances_deducted' => 'decimal:2',
            'cash_collected_deducted' => 'decimal:2',
            'other_deductions' => 'decimal:2',
            'net_payable' => 'decimal:2',
        ];
    }

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Driver::class);
    }
}
