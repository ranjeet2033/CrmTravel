<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class MarketingLandingPage extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'name',
        'slug',
        'banner_heading',
        'banner_subheading',
        'main_heading',
        'description',
        'cta_text',
        'package_ids',
        'status',
        'views_count',
        'leads_count',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'package_ids' => 'array',
            'views_count' => 'integer',
            'leads_count' => 'integer',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
