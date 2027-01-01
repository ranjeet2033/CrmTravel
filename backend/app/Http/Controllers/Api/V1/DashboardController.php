<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingExpense;
use App\Models\BookingService;
use App\Models\Employee;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\LeaveRequest;
use App\Models\PurchaseInvoice;
use App\Models\Quotation;
use App\Models\Receipt;
use App\Models\SystemSetting;
use App\Models\TaxTransaction;
use App\Services\SettlementService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(private readonly SettlementService $settlementService) {}

    public function summary(Request $request): JsonResponse
    {
        $user = $request->user();
        $range = $request->input('range', 'month');
        if (!in_array($range, ['today', 'week', 'month', 'fy', 'custom'], true)) {
            $range = 'month';
        }

        [$fromUtc, $toUtc] = $this->resolveWindow($range, $request->input('from'), $request->input('to'));
        $fromDate = $fromUtc->copy()->setTimezone('Asia/Kolkata')->toDateString();
        $toDate = $toUtc->copy()->setTimezone('Asia/Kolkata')->toDateString();
        $companyId = $this->tenantCompanyId($user);
        $revenueBasis = SystemSetting::when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('key', 'revenue_recognition_basis')
            ->value('value') ?? 'invoiced_posted';

        $widgets = [];

        if ($user->hasPermission('leads', 'view')) {
            $leadScope = $user->permissionScope('leads', 'view');
            $lq = $this->scopeCompany(Lead::whereBetween('created_at', [$fromUtc, $toUtc]), $user);
            if ($leadScope === 'own') {
                $lq->where('owner_user_id', $user->id);
            }
            $currentCount = $lq->whereNotIn('status', ['lost', 'closed'])->count();

            $windowSeconds = max(1, $toUtc->getTimestamp() - $fromUtc->getTimestamp());
            $prevToUtc = $fromUtc->copy()->subSecond();
            $prevFromUtc = $prevToUtc->copy()->subSeconds($windowSeconds);
            $prevLq = $this->scopeCompany(Lead::whereBetween('created_at', [$prevFromUtc, $prevToUtc]), $user);
            if ($leadScope === 'own') {
                $prevLq->where('owner_user_id', $user->id);
            }
            $prevCount = $prevLq->whereNotIn('status', ['lost', 'closed'])->count();
            $deltaPercent = $prevCount > 0
                ? round((($currentCount - $prevCount) / $prevCount) * 100, 1)
                : ($currentCount > 0 ? 100.0 : 0.0);

            $widgets['enquiries'] = [
                'key' => 'enquiries',
                'label' => 'Active Enquiries',
                'count' => $currentCount,
                'delta_percent' => $deltaPercent,
                'drilldown' => '/leads',
            ];
        }

        if ($user->hasPermission('quotations', 'view')) {
            $qScope = $user->permissionScope('quotations', 'view');
            $qq = $this->scopeCompany(
                Quotation::whereDate('issue_date', '>=', $fromDate)
                    ->whereDate('issue_date', '<=', $toDate)
                    ->whereIn('status', ['draft', 'pending_approval', 'approved', 'sent', 'viewed', 'revision_requested']),
                $user
            );
            if ($qScope === 'own') {
                $qq->where('prepared_by', $user->id);
            }
            $qRows = $qq->get(['grand_total']);
            $qSum = number_format((float) $qRows->sum('grand_total'), 2, '.', '');

            $widgets['pending_quotations'] = [
                'key' => 'pending_quotations',
                'label' => 'Pending Quotations (Pipeline, Non-Revenue)',
                'count' => $qRows->count(),
                'amount_inr' => $qSum,
                'drilldown' => '/quotations',
            ];
        }

        if ($user->hasPermission('bookings', 'view')) {
            $bScope = $user->permissionScope('bookings', 'view');
            $bq = $this->scopeCompany(
                Booking::whereDate('booking_date', '>=', $fromDate)
                    ->whereDate('booking_date', '<=', $toDate)
                    ->where('operations_status', '!=', 'cancelled')
                    ->where('operations_status', '!=', 'pending'),
                $user
            );
            if ($bScope === 'own') {
                $bq->whereHas('lead', fn ($q) => $q->where('owner_user_id', $user->id));
            }
            $bRows = $bq->get(['total']);

            $upQ = $this->scopeCompany(
                Booking::where('travel_start', '>=', Carbon::now('Asia/Kolkata')->toDateString())
                    ->whereIn('operations_status', ['confirmed', 'in_operations']),
                $user
            );
            if ($bScope === 'own') {
                $upQ->whereHas('lead', fn ($q) => $q->where('owner_user_id', $user->id));
            }

            $widgets['bookings'] = [
                'key' => 'bookings',
                'label' => 'Confirmed Bookings',
                'count' => $bRows->count(),
                'amount_inr' => number_format((float) $bRows->sum('total'), 2, '.', ''),
                'drilldown' => '/bookings',
            ];
            $widgets['upcoming_tours'] = [
                'key' => 'upcoming_tours',
                'label' => 'Upcoming Tours',
                'count' => $upQ->count(),
                'drilldown' => '/operations',
            ];
        }

        // Financial widgets only for roles with financial-report permission (BR-011)
        $hasFinancialPerm = $user->hasPermission('reports', 'view')
            || $user->hasPermission('invoices', 'view')
            || $user->hasPermission('payments', 'view');

        if ($hasFinancialPerm) {
            $collections = number_format(
                (float) $this->scopeCompany(
                    Receipt::whereDate('receipt_date', '>=', $fromDate)->whereDate('receipt_date', '<=', $toDate),
                    $user
                )->sum('amount'),
                2,
                '.',
                ''
            );

            $openReceivables = '0.00';
            foreach ($this->scopeCompany(Invoice::whereIn('status', ['posted', 'partially_paid', 'overdue']), $user)->get() as $inv) {
                $openReceivables = bcadd($openReceivables, $this->settlementService->invoiceOpenBalance($inv), 2);
            }

            $openPayables = '0.00';
            foreach ($this->scopeCompany(PurchaseInvoice::whereIn('status', ['posted', 'partially_paid']), $user)->get() as $pi) {
                $openPayables = bcadd($openPayables, $this->settlementService->purchaseInvoiceOpenBalance($pi), 2);
            }

            $outGst = '0.00';
            $inItc = '0.00';
            foreach ($this->scopeCompany(TaxTransaction::query(), $user)->get() as $tt) {
                $t = bcadd(bcadd((string) $tt->cgst, (string) $tt->sgst, 2), (string) $tt->igst, 2);
                if ($tt->source_type === 'invoice') {
                    $outGst = bcadd($outGst, $t, 2);
                } elseif ($tt->source_type === 'credit_note') {
                    $outGst = bcsub($outGst, (string) $tt->reversal_amount, 2);
                } elseif ($tt->source_type === 'purchase_invoice' && $tt->itc_eligible) {
                    $inItc = bcadd($inItc, $t, 2);
                }
            }
            $netGst = bcsub($outGst, $inItc, 2);

            $widgets['collections'] = [
                'key' => 'collections',
                'label' => 'Collections (INR)',
                'amount_inr' => $collections,
                'drilldown' => '/settlement',
            ];
            $widgets['receivables'] = [
                'key' => 'receivables',
                'label' => 'Receivables (INR)',
                'amount_inr' => $openReceivables,
                'drilldown' => '/settlement',
            ];
            $widgets['payables'] = [
                'key' => 'payables',
                'label' => 'Supplier Payables (INR)',
                'amount_inr' => $openPayables,
                'drilldown' => '/settlement',
            ];
            $widgets['gst_summary'] = [
                'key' => 'gst_summary',
                'label' => 'Net GST Liability (INR)',
                'amount_inr' => $netGst,
                'drilldown' => '/gst',
            ];

            if ($user->hasPermission('packages', 'reveal') || $user->hasPermission('invoices', 'view')) {
                $confirmedBookings = $this->scopeCompany(
                    Booking::whereDate('booking_date', '>=', $fromDate)
                        ->whereDate('booking_date', '<=', $toDate)
                        ->where('operations_status', '!=', 'cancelled'),
                    $user
                )->get();
                $netSelling = '0.00';
                $directCosts = '0.00';
                foreach ($confirmedBookings as $bk) {
                    $netSelling = bcadd($netSelling, (string) $bk->selling_value, 2);
                    $svcCost = number_format((float) BookingService::where('booking_id', $bk->id)->sum('cost'), 2, '.', '');
                    $expCost = number_format((float) BookingExpense::where('booking_id', $bk->id)->sum('amount'), 2, '.', '');
                    $directCosts = bcadd($directCosts, bcadd($svcCost, $expCost, 2), 2);
                }
                $grossMargin = bcsub($netSelling, $directCosts, 2);
                $marginPct = bccomp($netSelling, '0.00', 2) > 0
                    ? bcmul(bcdiv($grossMargin, $netSelling, 4), '100', 2)
                    : '0.00';

                $widgets['gross_margin'] = [
                    'key' => 'gross_margin',
                    'label' => 'Gross Margin (INR)',
                    'amount_inr' => $grossMargin,
                    'margin_percent' => $marginPct,
                    'drilldown' => '/reports?group=bookings&report=booking-profitability',
                ];
            }
        }

        if ($user->hasPermission('users', 'view')) {
            $activeStaff = $this->scopeCompany(Employee::where('status', 'active'), $user)->count();
            $pendingLeaves = $this->scopeCompany(LeaveRequest::where('status', 'pending'), $user)->count();

            $widgets['active_staff'] = [
                'key' => 'active_staff',
                'label' => 'Active Staff',
                'count' => $activeStaff,
                'drilldown' => '/hr',
            ];
            $widgets['pending_leaves'] = [
                'key' => 'pending_leaves',
                'label' => 'Pending Leave Requests',
                'count' => $pendingLeaves,
                'drilldown' => '/hr',
            ];
        }

        return response()->json([
            'data' => [
                'range' => $range,
                'from_utc' => $fromUtc->toIso8601String(),
                'to_utc' => $toUtc->toIso8601String(),
                'revenue_basis' => $revenueBasis,
                'has_financial_access' => $hasFinancialPerm,
                'widgets' => $widgets,
            ],
        ]);
    }

    private function resolveWindow(string $range, ?string $from, ?string $to): array
    {
        $nowIst = Carbon::now('Asia/Kolkata');

        return match ($range) {
            'today' => [$nowIst->copy()->startOfDay()->utc(), $nowIst->copy()->endOfDay()->utc()],
            'week' => [$nowIst->copy()->startOfWeek()->utc(), $nowIst->copy()->endOfWeek()->utc()],
            'fy' => [
                Carbon::create($nowIst->month >= 4 ? $nowIst->year : $nowIst->year - 1, 4, 1, 0, 0, 0, 'Asia/Kolkata')->utc(),
                $nowIst->copy()->endOfDay()->utc(),
            ],
            'custom' => [
                $from ? Carbon::parse($from, 'Asia/Kolkata')->startOfDay()->utc() : $nowIst->copy()->startOfMonth()->utc(),
                $to ? Carbon::parse($to, 'Asia/Kolkata')->endOfDay()->utc() : $nowIst->copy()->endOfDay()->utc(),
            ],
            default => [$nowIst->copy()->startOfMonth()->utc(), $nowIst->copy()->endOfDay()->utc()],
        };
    }
}
