<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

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
        'subscription_status',
        'trial_ends_at',
    ];

    protected function casts(): array
    {
        return [
            'bank_details' => 'array',
            'is_active' => 'boolean',
            'trial_ends_at' => 'datetime',
        ];
    }

    public function logoFile(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'logo_file_id');
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(CompanySubscription::class, 'company_id')->orderByDesc('created_at');
    }

    public static function active(): ?self
    {
        $user = auth()->user() ?? request()->user();
        if ($user && !empty($user->company_id)) {
            return static::find($user->company_id) ?? static::where('is_active', true)->first();
        }
        return static::where('is_active', true)->first();
    }
}
