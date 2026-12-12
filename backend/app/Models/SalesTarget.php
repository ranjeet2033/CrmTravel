<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesTarget extends Model
{
    use HasUuids;

    protected $fillable = ['company_id', 'employee_id', 'period', 'target_type', 'target_value', 'achieved_value'];

    protected $casts = ['target_value' => 'decimal:2', 'achieved_value' => 'decimal:2'];

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
