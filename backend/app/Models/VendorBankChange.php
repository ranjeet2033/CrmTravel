<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VendorBankChange extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'vendor_id',
        'old_bank_masked',
        'new_bank_masked',
        'new_bank_ref_encrypted',
        'old_ifsc',
        'new_ifsc',
        'requested_by',
        'verified_by',
        'approval_id',
        'status',
    ];

    protected $hidden = [
        'new_bank_ref_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'new_bank_ref_encrypted' => 'encrypted',
        ];
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(Vendor::class);
    }

    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
