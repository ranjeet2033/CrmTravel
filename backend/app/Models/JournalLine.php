<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use LogicException;

class JournalLine extends Model
{
    use HasUuids;

    protected $fillable = [
        'journal_entry_id',
        'account_id',
        'debit',
        'credit',
        'party_type',
        'party_id',
        'booking_id',
        'tax_code_id',
    ];

    protected function casts(): array
    {
        return [
            'debit' => 'decimal:2',
            'credit' => 'decimal:2',
        ];
    }

    protected static function booted(): void
    {
        static::updating(function (JournalLine $line) {
            if ($line->journalEntry?->status === 'posted') {
                throw new LogicException('Posted journal lines are immutable.');
            }
        });

        static::deleting(function (JournalLine $line) {
            if ($line->journalEntry?->status === 'posted') {
                throw new LogicException('Posted journal lines are immutable.');
            }
        });
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(Account::class);
    }
}
