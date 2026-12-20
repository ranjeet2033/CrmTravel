<?php

namespace App\Services;

use App\Models\Package;

class PackagePricingService
{
    public function round2(string $val): string
    {
        // Half-up rounding using bcmath
        if (str_starts_with($val, '-')) {
            return bcsub($val, '0.005', 2);
        }
        return bcadd($val, '0.005', 2);
    }

    public function computeLineTotal(
        string $quantity,
        int $nightsDays,
        string $unitCost,
        int $extraPersons = 0,
        string $extraPersonRate = '0.00',
        int $childrenNoBed = 0,
        string $childWithoutBedRate = '0.00',
        int $childCount = 0,
        string $childRate = '0.00'
    ): string {
        $primaryPerUnit = bcmul($quantity, $unitCost, 4);
        $extraPerUnit = bcmul((string) max(0, $extraPersons), $extraPersonRate, 4);
        $cnbPerUnit = bcmul((string) max(0, $childrenNoBed), $childWithoutBedRate, 4);
        $childPerUnit = bcmul((string) max(0, $childCount), $childRate, 4);
        $perNight = bcadd(bcadd($primaryPerUnit, $extraPerUnit, 4), bcadd($cnbPerUnit, $childPerUnit, 4), 4);
        $raw = bcmul($perNight, (string) max(1, $nightsDays), 4);
        return $this->round2($raw);
    }

    public function calculateTotals(Package $package, bool $persist = true): array
    {
        $package->loadMissing('services');
        $baseCost = '0.00';

        foreach ($package->services as $svc) {
            $lineTotal = $this->computeLineTotal(
                (string) $svc->quantity,
                (int) $svc->nights_days,
                (string) $svc->unit_cost,
                (int) ($svc->extra_persons ?? 0),
                (string) ($svc->extra_person_rate ?? '0.00'),
                (int) ($svc->children_no_bed ?? 0),
                (string) ($svc->child_without_bed_rate ?? '0.00'),
                (int) ($svc->child_count ?? 0),
                (string) ($svc->child_rate ?? '0.00')
            );
            if ($persist && $lineTotal !== (string) $svc->total_cost) {
                $svc->update(['total_cost' => $lineTotal]);
            }
            $baseCost = bcadd($baseCost, $lineTotal, 2);
        }

        $markup = (string) ($package->markup ?? '0.00');
        $discount = (string) ($package->discount ?? '0.00');
        $commission = (string) ($package->commission ?? '0.00');

        // If a package has no service lines yet but already has a seeded/manual selling price, preserve it on read
        if (!$persist && $package->services->isEmpty() && bccomp((string) ($package->selling_price ?? '0.00'), '0.00', 2) > 0) {
            $selling = (string) $package->selling_price;
        } else {
            // selling_price = base_cost + markup - discount - commission (never negative)
            $gross = bcadd($baseCost, $markup, 2);
            $afterDiscount = bcsub($gross, $discount, 2);
            $selling = bcsub($afterDiscount, $commission, 2);
            if (bccomp($selling, '0.00', 2) < 0) {
                $selling = '0.00';
            }

            if ($persist) {
                $package->update(['selling_price' => $selling]);
            }
        }

        $margin = bcsub($selling, $baseCost, 2);
        $marginPercent = bccomp($selling, '0.00', 2) > 0
            ? $this->round2(bcmul(bcdiv($margin, $selling, 6), '100', 4))
            : '0.00';

        return [
            'base_cost' => $baseCost,
            'markup' => number_format((float) $markup, 2, '.', ''),
            'discount' => number_format((float) $discount, 2, '.', ''),
            'commission' => number_format((float) $commission, 2, '.', ''),
            'selling_price' => $selling,
            'gross_margin' => $margin,
            'margin_percent' => $marginPercent,
        ];
    }
}
