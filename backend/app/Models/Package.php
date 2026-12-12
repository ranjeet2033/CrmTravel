<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Package extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'package_code',
        'name',
        'category',
        'duration_days',
        'duration_nights',
        'hotel_category',
        'meal_plan',
        'status',
        'markup',
        'discount',
        'commission',
        'selling_price',
        'approval_status',
    ];

    protected function casts(): array
    {
        return [
            'duration_days' => 'integer',
            'duration_nights' => 'integer',
            'markup' => 'decimal:2',
            'discount' => 'decimal:2',
            'commission' => 'decimal:2',
            'selling_price' => 'decimal:2',
        ];
    }

    public function destinations(): BelongsToMany
    {
        return $this->belongsToMany(Destination::class, 'package_destinations')->withTimestamps();
    }

    public function days(): HasMany
    {
        return $this->hasMany(PackageDay::class)->orderBy('day_no');
    }

    public function services(): HasMany
    {
        return $this->hasMany(PackageService::class)->orderBy('created_at');
    }
}
