<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BankTransaction extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'bank_account_id',
        'txn_date',
        'narration',
        'amount',
        'direction',
        'bank_ref',
        'match_status',
    ];

    protected $casts = [
        'txn_date' => 'date',
        'amount' => 'decimal:2',
    ];

    public function bankAccount(): BelongsTo
    {
        return $this->belongsTo(BankAccount::class);
    }

    public function matches(): HasMany
    {
        return $this->hasMany(BankMatch::class);
    }
}
