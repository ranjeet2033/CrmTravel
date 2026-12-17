<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ItineraryLibraryItem extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'section_type',
        'destination_name',
        'title',
        'description',
        'default_net_cost',
        'default_markup_percent',
        'meal_plan',
        'room_type',
        'star_rating',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'default_net_cost' => 'decimal:2',
            'default_markup_percent' => 'decimal:2',
            'star_rating' => 'integer',
            'is_active' => 'boolean',
        ];
    }
}
