<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackageDay extends Model
{
    use HasUuids;

    protected $fillable = [
        'package_id',
        'day_no',
        'destination_id',
        'hotel_id',
        'title',
        'sightseeing',
        'activities',
        'meals',
        'transport',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'day_no' => 'integer',
        ];
    }

    public function package(): BelongsTo
    {
        return $this->belongsTo(Package::class);
    }

    public function destination(): BelongsTo
    {
        return $this->belongsTo(Destination::class);
    }

    public function hotel(): BelongsTo
    {
        return $this->belongsTo(Hotel::class);
    }
}
