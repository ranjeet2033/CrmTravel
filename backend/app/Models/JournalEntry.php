<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use LogicException;

class JournalEntry extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'voucher_no',
        'voucher_type',
        'voucher_date',
        'financial_year_id',
        'narration',
        'source_type',
        'source_id',
        'status',
        'created_by',
        'posted_by',
        'posted_at',
        'reversal_of',
    ];

    protected function casts(): array
    {
        return [
            'voucher_date' => 'date',
            'posted_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::updating(function (JournalEntry $entry) {
            if ($entry->getOriginal('status') === 'posted') {
                throw new LogicException('Posted journal entries are immutable and cannot be updated.');
            }
        });

        static::deleting(function (JournalEntry $entry) {
            if ($entry->getOriginal('status') === 'posted') {
                throw new LogicException('Posted journal entries are immutable and cannot be deleted.');
            }
        });
    }

    public function lines(): HasMany
    {
        return $this->hasMany(JournalLine::class);
    }

    public function financialYear(): BelongsTo
    {
        return $this->belongsTo(FinancialYear::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function poster(): BelongsTo
    {
        return $this->belongsTo(User::class, 'posted_by');
    }
}
