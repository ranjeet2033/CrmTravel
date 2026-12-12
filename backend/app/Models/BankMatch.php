<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BankMatch extends Model
{
    use HasUuids;

    protected $fillable = [
        'bank_transaction_id',
        'journal_line_id',
        'matched_amount',
        'matched_by',
        'matched_at',
    ];

    protected $casts = [
        'matched_amount' => 'decimal:2',
        'matched_at' => 'datetime',
    ];

    public function bankTransaction(): BelongsTo
    {
        return $this->belongsTo(BankTransaction::class);
    }

    public function journalLine(): BelongsTo
    {
        return $this->belongsTo(JournalLine::class);
    }
}
