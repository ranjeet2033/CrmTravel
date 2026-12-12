<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Traveller extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'customer_id',
        'full_name',
        'dob',
        'nationality',
        'document_ref',
        'document_expiry',
    ];

    protected $hidden = [
        'document_ref',
    ];

    protected function casts(): array
    {
        return [
            'dob' => 'date',
            'document_expiry' => 'date',
            'document_ref' => 'encrypted',
        ];
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function maskedDocumentRef(): ?string
    {
        $raw = $this->document_ref;
        if (!$raw) {
            return null;
        }
        $len = strlen($raw);
        if ($len <= 4) {
            return str_repeat('•', $len);
        }
        return str_repeat('•', $len - 4) . substr($raw, -4);
    }
}
