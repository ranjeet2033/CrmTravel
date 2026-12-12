<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeaveRequest extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'employee_id',
        'leave_type_id',
        'from_date',
        'to_date',
        'days_count',
        'reason',
        'status',
        'approved_by',
        'remarks',
    ];

    protected $casts = ['from_date' => 'date', 'to_date' => 'date'];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }

    public function leaveType(): BelongsTo
    {
        return $this->belongsTo(LeaveType::class);
    }
}
