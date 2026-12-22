<?php

namespace App\Services;

use App\Models\ApprovalLimit;
use App\Models\Quotation;
use App\Models\User;

class QuotationService
{
    public function round2(string $val): string
    {
        if (str_starts_with($val, '-')) {
            return bcsub($val, '0.005', 2);
        }
        return bcadd($val, '0.005', 2);
    }

    public function recalculate(Quotation $quotation): array
    {
        $quotation->loadMissing('items');

        $subtotal = '0.00';
        $discountTotal = '0.00';
        $taxableTotal = '0.00';
        $taxTotal = '0.00';
        $grandTotal = '0.00';

        foreach ($quotation->items as $item) {
            $gross = $this->round2(bcmul((string) $item->qty, (string) $item->unit_rate, 4));
            $disc = (string) ($item->discount ?? '0.00');
            $taxable = bcsub($gross, $disc, 2);
            if (bccomp($taxable, '0.00', 2) < 0) {
                $taxable = '0.00';
            }
            $tax = (string) ($item->tax_amount ?? '0.00');
            $lineTotal = bcadd($taxable, $tax, 2);

            $item->update([
                'taxable_value' => $taxable,
                'total' => $lineTotal,
            ]);

            $subtotal = bcadd($subtotal, $gross, 2);
            $discountTotal = bcadd($discountTotal, $disc, 2);
            $taxableTotal = bcadd($taxableTotal, $taxable, 2);
            $taxTotal = bcadd($taxTotal, $tax, 2);
            $grandTotal = bcadd($grandTotal, $lineTotal, 2);
        }

        $quotation->update([
            'subtotal' => $subtotal,
            'discount_total' => $discountTotal,
            'taxable_total' => $taxableTotal,
            'tax_total' => $taxTotal,
            'grand_total' => $grandTotal,
        ]);

        return [
            'subtotal' => $subtotal,
            'discount_total' => $discountTotal,
            'taxable_total' => $taxableTotal,
            'tax_total' => $taxTotal,
            'grand_total' => $grandTotal,
        ];
    }

    public function recalculateBuilder(Quotation $quotation, bool $persist = true): array
    {
        $quotation->loadMissing('items');

        $selectedOpt = (int) ($quotation->selected_option ?: 1);
        $baseMarkupPct = (float) ($quotation->base_markup_percent ?? 0);
        $extraMarkup = (float) ($quotation->extra_markup ?? 0);
        $discountTotal = (float) ($quotation->discount_total ?? 0);
        $gstRate = (float) ($quotation->cgst_percent ?? 0)
            + (float) ($quotation->sgst_percent ?? 0)
            + (float) ($quotation->igst_percent ?? 0);
        $tcsRate = (float) ($quotation->tcs_percent ?? 0);
        $gstMode = $quotation->gst_mode ?: 'on_total';

        $sharedGross = 0.0;
        $sharedNet = 0.0;
        $optionGross = [1 => 0.0, 2 => 0.0, 3 => 0.0];
        $optionNet = [1 => 0.0, 2 => 0.0, 3 => 0.0];

        foreach ($quotation->items as $item) {
            $qty = max(0.01, (float) ($item->qty ?? 1));
            $net = (float) ($item->net_cost ?? 0);
            $mkPct = (float) ($item->markup_percent ?? 0);
            $unitRate = $net > 0 ? round($net * (1 + $mkPct / 100), 2) : (float) ($item->unit_rate ?? 0);
            $gross = round($qty * $unitRate, 2);
            $lineDiscount = (float) ($item->discount ?? 0);
            $lineTaxable = max(0.0, round($gross - $lineDiscount, 2));
            $costSnap = $net > 0 ? round($qty * $net, 2) : (float) ($item->cost_snapshot ?? 0);

            if ($persist) {
                $item->update([
                    'unit_rate' => number_format($unitRate, 2, '.', ''),
                    'taxable_value' => number_format($lineTaxable, 2, '.', ''),
                    'total' => number_format($lineTaxable, 2, '.', ''),
                    'cost_snapshot' => number_format($costSnap, 2, '.', ''),
                ]);
            }

            $opt = (int) ($item->hotel_option ?? 0);
            $isHotelOption = strtolower((string) $item->service_type) === 'accommodation' && in_array($opt, [1, 2, 3], true);
            if ($isHotelOption) {
                $optionGross[$opt] += $lineTaxable;
                $optionNet[$opt] += $costSnap;
            } else {
                $sharedGross += $lineTaxable;
                $sharedNet += $costSnap;
            }
        }

        $computeTotalsForOption = function (int $opt) use ($sharedGross, $sharedNet, $optionGross, $optionNet, $baseMarkupPct, $extraMarkup, $discountTotal, $gstRate, $tcsRate, $gstMode): array {
            $baseItemsGross = $sharedGross + ($optionGross[$opt] ?? 0.0);
            $baseItemsNet = $sharedNet + ($optionNet[$opt] ?? 0.0);
            $baseMarkupAmt = round($baseItemsGross * ($baseMarkupPct / 100), 2);
            $subtotal = round($baseItemsGross + $baseMarkupAmt + $extraMarkup, 2);
            $taxable = max(0.0, round($subtotal - $discountTotal, 2));
            $gstBase = $gstMode === 'on_markup' ? max(0.0, round($taxable - $baseItemsNet, 2)) : $taxable;
            $gstAmount = round($gstBase * ($gstRate / 100), 2);
            $tcsAmount = round($taxable * ($tcsRate / 100), 2);
            $taxTotal = round($gstAmount + $tcsAmount, 2);
            $grandTotal = round($taxable + $taxTotal, 2);

            return [
                'net_total' => number_format($baseItemsNet, 2, '.', ''),
                'subtotal' => number_format($subtotal, 2, '.', ''),
                'taxable_total' => number_format($taxable, 2, '.', ''),
                'tax_total' => number_format($taxTotal, 2, '.', ''),
                'grand_total' => number_format($grandTotal, 2, '.', ''),
            ];
        };

        $selectedTotals = $computeTotalsForOption($selectedOpt);
        if ($persist) {
            $quotation->update([
                'subtotal' => $selectedTotals['subtotal'],
                'taxable_total' => $selectedTotals['taxable_total'],
                'tax_total' => $selectedTotals['tax_total'],
                'grand_total' => $selectedTotals['grand_total'],
            ]);
        }

        return [
            ...$selectedTotals,
            'options' => [
                1 => $optionGross[1] > 0 ? $computeTotalsForOption(1) : null,
                2 => $optionGross[2] > 0 ? $computeTotalsForOption(2) : null,
                3 => $optionGross[3] > 0 ? $computeTotalsForOption(3) : null,
            ],
        ];
    }

    public function requiresApproval(User $user, Quotation $quotation): bool
    {
        $discountTotal = (string) ($quotation->discount_total ?? '0.00');
        if (bccomp($discountTotal, '0.00', 2) <= 0) {
            return false;
        }

        $roleIds = $user->roles()->pluck('roles.id')->all();
        $employeeId = $user->employee?->id;

        $limits = ApprovalLimit::where('company_id', $quotation->company_id)
            ->where('module', 'quotations')
            ->where(function ($q) use ($roleIds, $employeeId) {
                if (!empty($roleIds)) {
                    $q->whereIn('role_id', $roleIds);
                }
                if ($employeeId) {
                    $q->orWhere('employee_id', $employeeId);
                }
            })
            ->get();

        // If no limit configured for this user, Super Admin is exempt; otherwise require approval if limits exist in company
        if ($limits->isEmpty()) {
            if ($user->is_platform_admin || $user->hasRole('Super Admin')) {
                return false;
            }
            $anyLimitExists = ApprovalLimit::where('company_id', $quotation->company_id)
                ->where('module', 'quotations')
                ->exists();
            return $anyLimitExists;
        }

        $maxAmt = '0.00';
        $maxPct = '0.00';
        foreach ($limits as $l) {
            if (bccomp((string) $l->max_discount_amount, $maxAmt, 2) > 0) {
                $maxAmt = (string) $l->max_discount_amount;
            }
            if (bccomp((string) $l->max_discount_percent, $maxPct, 2) > 0) {
                $maxPct = (string) $l->max_discount_percent;
            }
        }

        if (bccomp($discountTotal, $maxAmt, 2) > 0) {
            return true;
        }

        $subtotal = (string) ($quotation->subtotal ?? '0.00');
        if (bccomp($subtotal, '0.00', 2) > 0) {
            $pct = bcmul(bcdiv($discountTotal, $subtotal, 6), '100', 2);
            if (bccomp($pct, $maxPct, 2) > 0) {
                return true;
            }
        }

        return false;
    }

    /**
     * Filter quotation items to match the selected hotel option for booking conversion.
     *
     * @return \Illuminate\Support\Collection<int, \App\Models\QuotationItem>
     */
    public function selectedItemsForBooking(Quotation $quotation)
    {
        $quotation->loadMissing('items');
        $selectedOption = (int) ($quotation->selected_option ?: 1);

        return $quotation->items->filter(function ($item) use ($selectedOption) {
            $opt = (int) ($item->hotel_option ?? 0);
            if ($opt === 0) {
                return true;
            }
            if (strtolower((string) $item->service_type) === 'accommodation') {
                return $opt === $selectedOption;
            }
            return $opt === $selectedOption;
        })->values();
    }
}
