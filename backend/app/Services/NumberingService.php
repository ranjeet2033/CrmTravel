<?php

namespace App\Services;

use App\Models\NumberSequence;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class NumberingService
{
    public function currentFinancialYear(): string
    {
        $now = now('Asia/Kolkata');
        $year = (int) $now->format('Y');
        $month = (int) $now->format('n');
        $start = $month >= 4 ? $year : $year - 1;
        $end = ($start + 1) % 100;
        return sprintf('%d-%02d', $start, $end);
    }

    public function nextNumber(string $companyId, string $type, ?string $financialYear = null): string
    {
        $fy = $financialYear ?? $this->currentFinancialYear();

        return DB::transaction(function () use ($companyId, $type, $fy) {
            $seq = NumberSequence::where('company_id', $companyId)
                ->where('type', $type)
                ->where('financial_year', $fy)
                ->lockForUpdate()
                ->first();

            if (!$seq) {
                throw new RuntimeException("Number sequence not configured for {$type} ({$fy}).");
            }

            $value = $seq->next_value;
            $seq->increment('next_value');

            return $seq->prefix . str_pad((string) $value, $seq->padding, '0', STR_PAD_LEFT);
        });
    }
}
