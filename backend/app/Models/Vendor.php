<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Vendor extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'vendor_code',
        'name',
        'category',
        'contact',
        'mobile',
        'email',
        'address',
        'gstin',
        'pan',
        'bank_ref',
        'ifsc',
        'payment_terms',
        'kyc_status',
        'status',
    ];

    protected $hidden = [
        'bank_ref',
    ];

    protected function casts(): array
    {
        return [
            'bank_ref' => 'encrypted',
        ];
    }

    public function maskedBankRef(): ?string
    {
        $raw = $this->bank_ref;
        if (!$raw) return null;
        $len = strlen($raw);
        if ($len <= 4) return str_repeat('•', $len);
        return str_repeat('•', $len - 4) . substr($raw, -4);
    }

    public function maskedIfsc(): ?string
    {
        $raw = $this->ifsc;
        if (!$raw) return null;
        return substr($raw, 0, 4) . '••••' . substr($raw, -3);
    }

    public function rates(): HasMany
    {
        return $this->hasMany(VendorRate::class);
    }

    public function hotels(): HasMany
    {
        return $this->hasMany(Hotel::class);
    }

    public function bankChanges(): HasMany
    {
        return $this->hasMany(VendorBankChange::class);
    }

    public function performances(): HasMany
    {
        return $this->hasMany(VendorPerformance::class);
    }
}
