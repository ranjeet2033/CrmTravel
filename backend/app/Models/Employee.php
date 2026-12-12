<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Employee extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'user_id',
        'employee_code',
        'name',
        'mobile',
        'email',
        'department',
        'designation',
        'manager_id',
        'team',
        'joining_date',
        'crm_role',
        'restricted_personal_notes',
        'status',
    ];

    protected $hidden = ['restricted_personal_notes'];

    protected $casts = [
        'joining_date' => 'date',
        'restricted_personal_notes' => 'encrypted',
    ];

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function manager(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'manager_id');
    }
}
