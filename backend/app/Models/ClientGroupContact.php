<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ClientGroupContact extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'client_group_id',
        'customer_id',
        'name',
        'email',
        'mobile',
        'dob',
        'marriage_anniversary',
    ];

    protected function casts(): array
    {
        return [
            'dob' => 'date',
            'marriage_anniversary' => 'date',
        ];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(ClientGroup::class, 'client_group_id');
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }
}
