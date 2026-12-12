<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Driver extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'vendor_id',
        'name',
        'mobile',
        'licence_ref',
        'licence_expiry',
        'status',
    ];

    protected $hidden = [
        'licence_ref',
    ];

    protected function casts(): array
    {
        return [
            'licence_ref' => 'encrypted',
            'licence_expiry' => 'date',
        ];
    }

    public function maskedLicenceRef(): ?string
    {
        $raw = $this->licence_ref;
        if (!$raw) return null;
        $len = strlen($raw);
        if ($len <= 4) return str_repeat('•', $len);
        return str_repeat('•', $len - 4) . substr($raw, -4);
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }
}
