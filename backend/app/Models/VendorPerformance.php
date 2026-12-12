<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorPerformance extends Model
{
    use HasUuids;

    protected $table = 'vendor_performance';

    protected $fillable = [
        'company_id',
        'vendor_id',
        'service_confirmations',
        'incidents',
        'rating',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'service_confirmations' => 'integer',
            'incidents' => 'integer',
            'rating' => 'decimal:2',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }
}
