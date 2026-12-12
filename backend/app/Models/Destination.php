<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Destination extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'parent_destination_id',
        'name',
        'state_country_label',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(Destination::class, 'parent_destination_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(Destination::class, 'parent_destination_id');
    }
}
