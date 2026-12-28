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
        'driver_code',
        'user_id',
        'name',
        'mobile',
        'address',
        'emergency_contact',
        'identity_ref',
        'photo_file_id',
        'licence_ref',
        'licence_expiry',
        'licence_class',
        'joining_date',
        'status',
        'employment_status',
        'salary_type',
        'salary_rate',
        'bank_name',
        'bank_ifsc',
        'bank_account_no',
    ];

    protected $hidden = [
        'licence_ref',
        'bank_account_no',
        'identity_ref',
    ];

    protected function casts(): array
    {
        return [
            'licence_ref' => 'encrypted',
            'bank_account_no' => 'encrypted',
            'identity_ref' => 'encrypted',
            'licence_expiry' => 'date',
            'joining_date' => 'date',
            'salary_rate' => 'decimal:2',
        ];
    }

    public function maskedBankAccount(): ?string
    {
        $raw = $this->bank_account_no;
        if (!$raw) return null;
        $len = strlen($raw);
        if ($len <= 4) return str_repeat('•', $len);
        return str_repeat('•', $len - 4) . substr($raw, -4);
    }

    public function maskedLicenceRef(): ?string
    {
        $raw = $this->licence_ref;
        if (!$raw) return null;
        $len = strlen($raw);
        if ($len <= 4) return str_repeat('•', $len);
        return str_repeat('•', $len - 4) . substr($raw, -4);
    }

    public function maskedIdentityRef(): ?string
    {
        $raw = $this->identity_ref;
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
