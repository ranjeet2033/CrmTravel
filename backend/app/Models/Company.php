<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Company extends Model
{
    use HasUuids;

    protected $fillable = [
        'legal_name',
        'trade_name',
        'pan',
        'gstin',
        'address',
        'state_code',
        'currency_code',
        'bank_details',
        'logo_file_id',
        'is_active',
        'active_slot',
    ];

    protected function casts(): array
    {
        return [
            'bank_details' => 'array',
            'is_active' => 'boolean',
        ];
    }

    public function logoFile(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'logo_file_id');
    }

    public static function active(): ?self
    {
        return static::where('is_active', true)->first();
    }
}
