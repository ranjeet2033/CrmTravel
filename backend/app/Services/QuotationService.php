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

        // If no limit configured for this user, require approval for any discount if limits exist in company
        if ($limits->isEmpty()) {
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
}
