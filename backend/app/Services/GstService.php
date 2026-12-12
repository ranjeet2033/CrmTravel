<?php

namespace App\Services;

use App\Models\TaxCode;
use Carbon\Carbon;
use Illuminate\Validation\ValidationException;

class GstService
{
    public function round2(string $val): string
    {
        if (str_starts_with($val, '-')) {
            return bcsub($val, '0.005', 2);
        }
        return bcadd($val, '0.005', 2);
    }

    public function assertEffectiveOn(TaxCode $taxCode, string $dateStr): void
    {
        $date = Carbon::parse($dateStr)->startOfDay();
        if ($date->lt($taxCode->effective_from->startOfDay())) {
            throw ValidationException::withMessages([
                'tax_code_id' => ["Tax code {$taxCode->code} is not effective on {$dateStr}."],
            ]);
        }
        if ($taxCode->effective_to && $date->gt($taxCode->effective_to->endOfDay())) {
            throw ValidationException::withMessages([
                'tax_code_id' => ["Tax code {$taxCode->code} expired on {$taxCode->effective_to->toDateString()}."],
            ]);
        }
    }

    /**
     * Compute CGST/SGST vs IGST dynamically from TaxCode rate and state codes.
     * Zero hard-coded GST rates or SAC codes (BR-013).
     */
    public function computeComponents(TaxCode $taxCode, string $companyStateCode, string $placeOfSupply, string $taxableValue): array
    {
        $ratePercent = (string) $taxCode->rate;
        $totalTaxRaw = bcdiv(bcmul($taxableValue, $ratePercent, 6), '100', 6);
        $totalTax = $this->round2($totalTaxRaw);

        $isIntra = trim($companyStateCode) === trim($placeOfSupply);

        if ($isIntra) {
            $half = $this->round2(bcdiv($totalTax, '2', 4));
            $otherHalf = bcsub($totalTax, $half, 2);
            return [
                'cgst' => $half,
                'sgst' => $otherHalf,
                'igst' => '0.00',
                'cess' => '0.00',
                'tax_total' => bcadd($half, $otherHalf, 2),
                'line_total' => bcadd($taxableValue, bcadd($half, $otherHalf, 2), 2),
            ];
        }

        return [
            'cgst' => '0.00',
            'sgst' => '0.00',
            'igst' => $totalTax,
            'cess' => '0.00',
            'tax_total' => $totalTax,
            'line_total' => bcadd($taxableValue, $totalTax, 2),
        ];
    }
}
