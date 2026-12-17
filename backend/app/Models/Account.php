<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Account extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'account_code',
        'name',
        'parent_id',
        'account_type',
        'normal_balance',
        'is_control',
        'is_provisional',
        'approval_status',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_control' => 'boolean',
            'is_provisional' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Account::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Account::class, 'parent_id');
    }

    public static function resolveCode(string $companyId, string $code): self
    {
        return static::where('company_id', $companyId)
            ->where('account_code', $code)
            ->firstOrFail();
    }
}
