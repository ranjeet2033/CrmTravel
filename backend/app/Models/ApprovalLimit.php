<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApprovalLimit extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'role_id',
        'employee_id',
        'module',
        'max_discount_percent',
        'max_discount_amount',
        'credit_override_limit',
    ];

    protected function casts(): array
    {
        return [
            'max_discount_percent' => 'decimal:2',
            'max_discount_amount' => 'decimal:2',
            'credit_override_limit' => 'decimal:2',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}
