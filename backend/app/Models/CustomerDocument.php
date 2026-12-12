<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CustomerDocument extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'customer_id',
        'file_id',
        'type',
        'expiry',
        'access_metadata',
    ];

    protected function casts(): array
    {
        return [
            'expiry' => 'date',
            'access_metadata' => 'array',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'file_id');
    }
}
