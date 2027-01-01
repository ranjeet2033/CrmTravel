<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Agent;
use App\Models\Booking;
use App\Models\BookingExpense;
use App\Models\BookingService;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\JournalLine;
use App\Models\Lead;
use App\Models\PurchaseInvoice;
use App\Models\Quotation;
use App\Models\Receipt;
use App\Models\ReportDefinition;
use App\Models\SavedReport;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\AuditService;
use App\Services\SettlementService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ReportsController extends Controller
{
    public function __construct(
        private readonly SettlementService $settlementService,
        private readonly AuditService $auditService
    ) {}

    public function definitions(Request $request): JsonResponse
    {
        $companyId = $this->tenantCompanyId($request->user());
        return response()->json([
            'data' => ReportDefinition::orderBy('category')->orderBy('name')->get(),
            'revenue_basis' => SystemSetting::when($companyId, fn ($q) => $q->where('company_id', $companyId))
                ->where('key', 'revenue_recognition_basis')
                ->value('value') ?? 'invoiced_posted',
        ]);
    }

    public function savedReports(Request $request): JsonResponse
    {
        return response()->json([
            'data' => SavedReport::where('user_id', $request->user()->id)->orderByDesc('created_at')->get(),
        ]);
    }

    public function storeSavedReport(Request $request): JsonResponse
    {
        $data = $request->validate([
            'report_key' => ['required', 'string', 'max:60'],
            'name' => ['required', 'string', 'max:120'],
            'filters_json' => ['nullable', 'array'],
        ]);

        $saved = SavedReport::create([
            'user_id' => $request->user()->id,
            'report_key' => $data['report_key'],
            'name' => $data['name'],
            'filters_json' => $data['filters_json'] ?? [],
        ]);

        return response()->json(['data' => $saved], 201);
    }

    private function authorizeReportKey($user, string $key): void
    {
        $allowed = match (true) {
            in_array($key, ['lead-funnel', 'leads-detailed', 'source-conversion'], true) => $user->hasPermission('leads', 'view'),
            $key === 'quotation-pipeline' => $user->hasPermission('quotations', 'view'),
            in_array($key, ['bookings-summary', 'bookings-detailed'], true) => $user->hasPermission('bookings', 'view'),
            $key === 'booking-profitability' => $user->hasPermission('packages', 'reveal') || $user->hasPermission('invoices', 'view'),
            in_array($key, ['collections', 'receivables', 'payables', 'profit-loss', 'balance-sheet', 'cash-flow'], true) => $user->hasPermission('invoices', 'view') || $user->hasPermission('payments', 'view'),
            $key === 'agent-performance' => $user->hasPermission('agents', 'view'),
            $key === 'customer-history' => $user->hasPermission('customers', 'view'),
            $key === 'employee-performance' => $user->hasPermission('users', 'view') || $user->hasPermission('leads', 'view'),
            default => true,
        };
        if (!$allowed) {
            throw new HttpException(403, "Forbidden: you do not have permission to view the {$key} report.");
        }
    }

    // ACC-005: Profit & Loss (reconciled to GL posted journals)
    public function profitLoss(Request $request): Response
    {
        $user = $request->user();
        $this->authorizeReportKey($user, 'profit-loss');
        $from = $request->input('from');
        $to = $request->input('to');
        $includeZero = filter_var($request->input('include_zero', false), FILTER_VALIDATE_BOOLEAN);

        $accounts = $this->scopeCompany(Account::whereIn('account_type', ['income', 'expense'])->where('is_active', true), $user)
            ->orderBy('account_code')
            ->get();
        $rawRows = [];
        $totalIncome = '0.00';
        $totalExpense = '0.00';
        $incomeCount = 0;
        $expenseCount = 0;

        foreach ($accounts as $acc) {
            $q = JournalLine::where('account_id', $acc->id)
                ->whereHas('journalEntry', function ($je) use ($from, $to) {
                    $je->where('status', 'posted');
                    if ($from) $je->whereDate('voucher_date', '>=', $from);
                    if ($to) $je->whereDate('voucher_date', '<=', $to);
                });
            $entriesCount = (clone $q)->count();
            $dr = number_format((float) (clone $q)->sum('debit'), 2, '.', '');
            $cr = number_format((float) (clone $q)->sum('credit'), 2, '.', '');
            $net = $acc->account_type === 'income' ? bcsub($cr, $dr, 2) : bcsub($dr, $cr, 2);

            if (!$includeZero && bccomp($net, '0.00', 2) === 0 && $entriesCount === 0) {
                continue;
            }

            if ($acc->account_type === 'income') {
                $totalIncome = bcadd($totalIncome, $net, 2);
                if (bccomp($net, '0.00', 2) !== 0) $incomeCount++;
            } else {
                $totalExpense = bcadd($totalExpense, $net, 2);
                if (bccomp($net, '0.00', 2) !== 0) $expenseCount++;
            }

            $rawRows[] = [
                'account_code' => $acc->account_code,
                'account_name' => $acc->name,
                'account_type' => $acc->account_type,
                'entries_count' => $entriesCount,
                'debit_total' => $dr,
                'credit_total' => $cr,
                'amount' => $net,
            ];
        }

        $rows = array_map(function (array $r) use ($totalIncome, $totalExpense) {
            $base = $r['account_type'] === 'income' ? (float) $totalIncome : (float) $totalExpense;
            $r['share_percent'] = $base > 0 ? round(((float) $r['amount'] / $base) * 100, 1) : 0.0;
            return $r;
        }, $rawRows);

        $netProfit = bcsub($totalIncome, $totalExpense, 2);
        $incFloat = (float) $totalIncome;
        $expFloat = (float) $totalExpense;
        $netFloat = (float) $netProfit;
        $netMarginPercent = $incFloat > 0 ? round(($netFloat / $incFloat) * 100, 1) : 0.0;
        $expenseRatioPercent = $incFloat > 0 ? round(($expFloat / $incFloat) * 100, 1) : 0.0;
        $statusLabel = bccomp($netProfit, '0.00', 2) > 0
            ? 'Net Profit'
            : (bccomp($netProfit, '0.00', 2) < 0 ? 'Net Loss' : 'Break-even');

        $companyId = $this->tenantCompanyId($user);
        return $this->respondOrExport($request, 'profit-loss', $rows, [
            'total_income' => $totalIncome,
            'total_expense' => $totalExpense,
            'net_profit' => $netProfit,
            'status_label' => $statusLabel,
            'net_margin_percent' => $netMarginPercent,
            'expense_ratio_percent' => $expenseRatioPercent,
            'income_accounts_count' => $incomeCount,
            'expense_accounts_count' => $expenseCount,
            'revenue_basis' => SystemSetting::when($companyId, fn ($q) => $q->where('company_id', $companyId))
                ->where('key', 'revenue_recognition_basis')
                ->value('value') ?? 'invoiced_posted',
        ]);
    }

    // ACC-005: Balance Sheet (reconciled to GL posted journals)
    public function balanceSheet(Request $request): Response
    {
        $this->authorizeReportKey($request->user(), 'balance-sheet');
        $asOf = $request->input('to');
        $accounts = $this->scopeCompany(Account::whereIn('account_type', ['asset', 'liability', 'equity'])->where('is_active', true), $request->user())
            ->orderBy('account_code')
            ->get();
        $rows = [];
        $assets = '0.00';
        $liabilities = '0.00';
        $equity = '0.00';

        foreach ($accounts as $acc) {
            $q = JournalLine::where('account_id', $acc->id)
                ->whereHas('journalEntry', function ($je) use ($asOf) {
                    $je->where('status', 'posted');
                    if ($asOf) $je->whereDate('voucher_date', '<=', $asOf);
                });
            $dr = number_format((float) (clone $q)->sum('debit'), 2, '.', '');
            $cr = number_format((float) (clone $q)->sum('credit'), 2, '.', '');
            $bal = $acc->normal_balance === 'debit' ? bcsub($dr, $cr, 2) : bcsub($cr, $dr, 2);

            if (bccomp($bal, '0.00', 2) === 0) continue;

            if ($acc->account_type === 'asset') $assets = bcadd($assets, $bal, 2);
            elseif ($acc->account_type === 'liability') $liabilities = bcadd($liabilities, $bal, 2);
            else $equity = bcadd($equity, $bal, 2);

            $rows[] = [
                'account_code' => $acc->account_code,
                'account_name' => $acc->name,
                'account_type' => $acc->account_type,
                'balance' => $bal,
            ];
        }

        return $this->respondOrExport($request, 'balance-sheet', $rows, [
            'total_assets' => $assets,
            'total_liabilities' => $liabilities,
            'total_equity' => $equity,
        ]);
    }

    // ACC-005: Cash Flow (Cash 1100 & Bank 1200 movements)
    public function cashFlow(Request $request): Response
    {
        $this->authorizeReportKey($request->user(), 'cash-flow');
        $from = $request->input('from');
        $to = $request->input('to');
        $cashBankIds = $this->scopeCompany(Account::whereIn('account_code', ['1100', '1200']), $request->user())->pluck('id');

        $lines = JournalLine::with(['journalEntry:id,voucher_no,voucher_type,voucher_date,narration', 'account:id,account_code,name'])
            ->whereIn('account_id', $cashBankIds)
            ->whereHas('journalEntry', function ($je) use ($from, $to) {
                $je->where('status', 'posted');
                if ($from) $je->whereDate('voucher_date', '>=', $from);
                if ($to) $je->whereDate('voucher_date', '<=', $to);
            })
            ->get();

        $inflow = '0.00';
        $outflow = '0.00';
        $rows = [];
        foreach ($lines as $l) {
            $inflow = bcadd($inflow, (string) $l->debit, 2);
            $outflow = bcadd($outflow, (string) $l->credit, 2);
            $rows[] = [
                'voucher_no' => $l->journalEntry?->voucher_no,
                'voucher_date' => $l->journalEntry?->voucher_date?->toDateString(),
                'account_code' => $l->account?->account_code,
                'narration' => $l->journalEntry?->narration,
                'inflow' => $l->debit,
                'outflow' => $l->credit,
            ];
        }

        return $this->respondOrExport($request, 'cash-flow', $rows, [
            'total_inflow' => $inflow,
            'total_outflow' => $outflow,
            'net_cash_flow' => bcsub($inflow, $outflow, 2),
        ]);
    }

    public function show(Request $request, string $key): Response
    {
        $user = $request->user();
        $this->authorizeReportKey($user, $key);
        $from = $request->input('from');
        $to = $request->input('to');
        $status = $request->input('status');
        $bookingType = $request->input('booking_type');
        $ownerId = $request->input('owner_id');

        $leadScope = $user->permissionScope('leads', 'view');
        $bookingScope = $user->permissionScope('bookings', 'view');

        if ($key === 'booking-profitability') {
            if (!$user->hasPermission('packages', 'reveal') && !$user->hasPermission('invoices', 'view')) {
                throw new HttpException(403, 'Forbidden: cost and margin visibility requires elevated permission.');
            }
            $bq = $this->scopeCompany(
                Booking::with([
                    'customer:id,name,mobile,email',
                    'agent:id,trading_name,mobile,email',
                    'lead:id,lead_no,contact_name,mobile,email,destination_name,adults,children,infants,source_id,owner_user_id',
                    'lead.source:id,name',
                    'lead.owner:id,name',
                    'quotation:id,title,destinations_route,package_id',
                    'quotation.package:id,name',
                ])->where('operations_status', '!=', 'cancelled'),
                $user
            );
            if ($from) $bq->whereDate('booking_date', '>=', $from);
            if ($to) $bq->whereDate('booking_date', '<=', $to);
            if ($bookingType) $bq->where('booking_type', $bookingType);
            if ($status) $bq->where('operations_status', $status);
            if ($bookingScope === 'own') {
                $bq->whereHas('lead', fn ($q) => $q->where('owner_user_id', $user->id));
            }

            $rows = [];
            $totSell = '0.00';
            $totCost = '0.00';
            foreach ($bq->orderByDesc('booking_date')->get() as $b) {
                $svc = number_format((float) BookingService::where('booking_id', $b->id)->sum('cost'), 2, '.', '');
                $exp = number_format((float) BookingExpense::where('booking_id', $b->id)->sum('amount'), 2, '.', '');
                $cost = bcadd($svc, $exp, 2);
                $margin = bcsub((string) $b->selling_value, $cost, 2);
                $pct = bccomp((string) $b->selling_value, '0.00', 2) > 0
                    ? bcmul(bcdiv($margin, (string) $b->selling_value, 4), '100', 2)
                    : '0.00';
                $totSell = bcadd($totSell, (string) $b->selling_value, 2);
                $totCost = bcadd($totCost, $cost, 2);

                $paxArr = is_array($b->pax) ? $b->pax : [];
                $paxCount = (int) ($paxArr['adults'] ?? 0) + (int) ($paxArr['children'] ?? 0) + (int) ($paxArr['infants'] ?? 0);
                if ($paxCount === 0 && $b->lead) {
                    $paxCount = (int) ($b->lead->adults ?? 0) + (int) ($b->lead->children ?? 0) + (int) ($b->lead->infants ?? 0);
                }

                $rows[] = [
                    'booking_no' => $b->booking_no,
                    'query_id' => $b->lead?->lead_no ?? $b->booking_no,
                    'booking_date' => $b->booking_date?->toDateString(),
                    'booking_type' => strtoupper((string) $b->booking_type),
                    'party' => $b->agent?->trading_name ?? $b->customer?->name ?? $b->lead?->contact_name ?? '—',
                    'client_mobile' => $b->customer?->mobile ?? $b->agent?->mobile ?? $b->lead?->mobile ?? '',
                    'client_email' => $b->customer?->email ?? $b->agent?->email ?? $b->lead?->email ?? '',
                    'source' => $b->lead?->source?->name ?? 'Direct',
                    'package_name' => $b->quotation?->title ?? $b->quotation?->package?->name ?? '—',
                    'destination' => $b->lead?->destination_name ?? $b->quotation?->destinations_route ?? '—',
                    'pax' => $paxCount,
                    'operations_status' => $b->operations_status,
                    'service_cost' => $svc,
                    'expense_cost' => $exp,
                    'direct_cost' => $cost,
                    'net_selling_value' => $b->selling_value,
                    'discount' => $b->discount,
                    'gross_margin' => $margin,
                    'margin_percent' => $pct,
                    'assigned_to' => $b->lead?->owner?->name ?? '—',
                ];
            }
            return $this->respondOrExport($request, $key, $rows, [
                'bookings_count' => count($rows),
                'total_buying' => $totCost,
                'total_direct_cost' => $totCost,
                'total_gross_margin' => bcsub($totSell, $totCost, 2),
                'total_selling' => $totSell,
                'total_profit' => bcsub($totSell, $totCost, 2),
                'basis_note' => 'Gross margin = net selling value minus direct booking costs; overheads not auto-allocated.',
            ]);
        }

        if ($key === 'bookings-detailed') {
            $bq = $this->scopeCompany(
                Booking::with(['customer:id,name', 'agent:id,trading_name']),
                $user
            );
            if ($from) $bq->whereDate('booking_date', '>=', $from);
            if ($to) $bq->whereDate('booking_date', '<=', $to);
            if ($status) $bq->where('operations_status', $status);
            if ($bookingType) $bq->where('booking_type', $bookingType);
            if ($bookingScope === 'own') {
                $bq->whereHas('lead', fn ($q) => $q->where('owner_user_id', $user->id));
            }
            $all = $bq->orderByDesc('booking_date')->get();
            $rows = $all->map(fn ($b) => [
                'booking_no' => $b->booking_no,
                'booking_date' => $b->booking_date?->toDateString(),
                'travel_start' => $b->travel_start?->toDateString(),
                'travel_end' => $b->travel_end?->toDateString(),
                'booking_type' => strtoupper((string) $b->booking_type),
                'party_name' => $b->agent?->trading_name ?? $b->customer?->name ?? '—',
                'operations_status' => $b->operations_status,
                'financial_status' => $b->financial_status,
                'selling_value' => $b->selling_value,
                'tax' => $b->tax,
                'total' => $b->total,
                'advance_received' => $b->advance_received,
                'balance' => $b->balance,
            ])->all();

            return $this->respondOrExport($request, $key, $rows, [
                'total_bookings' => $all->count(),
                'total_value_inr' => number_format((float) $all->sum('total'), 2, '.', ''),
                'total_received_inr' => number_format((float) $all->sum('advance_received'), 2, '.', ''),
                'total_balance_inr' => number_format((float) $all->sum('balance'), 2, '.', ''),
            ]);
        }

        if ($key === 'leads-detailed') {
            $lq = $this->scopeCompany(Lead::with(['source:id,name', 'owner:id,name']), $user);
            if ($from) $lq->whereDate('created_at', '>=', $from);
            if ($to) $lq->whereDate('created_at', '<=', $to);
            if ($status) $lq->where('status', $status);
            if ($bookingType) $lq->whereRaw('LOWER(lead_type) = ?', [strtolower($bookingType)]);
            if ($leadScope === 'own') $lq->where('owner_user_id', $user->id);
            elseif ($ownerId) $lq->where('owner_user_id', $ownerId);

            $all = $lq->orderByDesc('created_at')->get();
            $rows = $all->map(fn ($l) => [
                'lead_no' => $l->lead_no,
                'created_date' => $l->created_at?->toDateString(),
                'lead_type' => strtoupper((string) $l->lead_type),
                'contact_name' => $l->contact_name,
                'mobile' => $l->mobile,
                'destination' => $l->destination_name ?? '—',
                'travel_month' => $l->travel_month ?? '—',
                'source' => $l->source?->name ?? 'Direct',
                'owner' => $l->owner?->name ?? 'Unassigned',
                'priority' => $l->priority,
                'status' => $l->status,
                'budget' => $l->budget ? number_format((float) $l->budget, 2, '.', '') : '0.00',
            ])->all();

            return $this->respondOrExport($request, $key, $rows, [
                'total_leads' => $all->count(),
                'converted_leads' => $all->where('status', 'converted')->count(),
                'total_budget_inr' => number_format((float) $all->sum('budget'), 2, '.', ''),
            ]);
        }

        if ($key === 'lead-funnel') {
            $lq = $this->scopeCompany(Lead::query(), $user);
            if ($from) $lq->whereDate('created_at', '>=', $from);
            if ($to) $lq->whereDate('created_at', '<=', $to);
            if ($status) $lq->where('status', $status);
            if ($bookingType) $lq->whereRaw('LOWER(lead_type) = ?', [strtolower($bookingType)]);
            if ($leadScope === 'own') $lq->where('owner_user_id', $user->id);
            elseif ($ownerId) $lq->where('owner_user_id', $ownerId);

            $all = $lq->get();
            $totalLeads = $all->count();
            $grouped = $all->groupBy('status')->map(function ($g, $st) use ($totalLeads) {
                $cnt = $g->count();
                return [
                    'status' => $st,
                    'count' => $cnt,
                    'b2c_count' => $g->filter(fn ($x) => strtoupper((string) $x->lead_type) === 'B2C')->count(),
                    'b2b_count' => $g->filter(fn ($x) => strtoupper((string) $x->lead_type) === 'B2B')->count(),
                    'share_percent' => $totalLeads > 0 ? round(($cnt / $totalLeads) * 100, 1) : 0,
                    'total_budget_inr' => number_format((float) $g->sum('budget'), 2, '.', ''),
                ];
            })->values()->all();

            $converted = $all->where('status', 'converted')->count();
            return $this->respondOrExport($request, $key, $grouped, [
                'total_leads' => $totalLeads,
                'converted_leads' => $converted,
                'conversion_rate_percent' => $totalLeads > 0 ? round(($converted / $totalLeads) * 100, 1) : 0,
                'total_budget_inr' => number_format((float) $all->sum('budget'), 2, '.', ''),
            ]);
        }

        if ($key === 'source-conversion') {
            $lq = $this->scopeCompany(Lead::with('source:id,name'), $user);
            if ($from) $lq->whereDate('created_at', '>=', $from);
            if ($to) $lq->whereDate('created_at', '<=', $to);
            if ($status) $lq->where('status', $status);
            if ($bookingType) $lq->whereRaw('LOWER(lead_type) = ?', [strtolower($bookingType)]);
            if ($leadScope === 'own') $lq->where('owner_user_id', $user->id);

            $all = $lq->get();
            $rows = $all->groupBy(fn ($l) => $l->source?->name ?? 'Direct')->map(function ($g, $src) {
                $total = $g->count();
                $conv = $g->where('status', 'converted')->count();
                $lost = $g->where('status', 'lost')->count();
                return [
                    'source' => $src,
                    'total_leads' => $total,
                    'active_leads' => $total - $conv - $lost,
                    'converted' => $conv,
                    'lost' => $lost,
                    'conversion_rate' => $total > 0 ? round(($conv / $total) * 100, 2) : 0,
                    'total_budget_inr' => number_format((float) $g->sum('budget'), 2, '.', ''),
                ];
            })->values()->all();

            $totalLeads = $all->count();
            $totalConv = $all->where('status', 'converted')->count();
            return $this->respondOrExport($request, $key, $rows, [
                'total_sources' => count($rows),
                'total_leads' => $totalLeads,
                'total_converted' => $totalConv,
                'overall_conversion_percent' => $totalLeads > 0 ? round(($totalConv / $totalLeads) * 100, 1) : 0,
            ]);
        }

        if ($key === 'quotation-pipeline') {
            $qq = $this->scopeCompany(Quotation::query(), $user);
            if ($from) $qq->whereDate('issue_date', '>=', $from);
            if ($to) $qq->whereDate('issue_date', '<=', $to);
            if ($status) $qq->where('status', $status);
            if ($user->permissionScope('quotations', 'view') === 'own') {
                $qq->where('prepared_by', $user->id);
            }
            $all = $qq->get();
            $rows = $all->groupBy('status')->map(function ($g, $st) {
                $cnt = $g->count();
                $sum = (float) $g->sum('grand_total');
                return [
                    'status' => $st,
                    'count' => $cnt,
                    'pipeline_value_inr' => number_format($sum, 2, '.', ''),
                    'avg_value_inr' => number_format($cnt > 0 ? $sum / $cnt : 0, 2, '.', ''),
                ];
            })->values()->all();

            return $this->respondOrExport($request, $key, $rows, [
                'total_quotations' => $all->count(),
                'total_pipeline_inr' => number_format((float) $all->sum('grand_total'), 2, '.', ''),
                'note' => 'Quotation totals are pipeline estimates and never recognized as revenue.',
            ]);
        }

        if ($key === 'bookings-summary') {
            $bq = $this->scopeCompany(Booking::query(), $user);
            if ($from) $bq->whereDate('booking_date', '>=', $from);
            if ($to) $bq->whereDate('booking_date', '<=', $to);
            if ($status) $bq->where('operations_status', $status);
            if ($bookingType) $bq->where('booking_type', $bookingType);
            if ($bookingScope === 'own') {
                $bq->whereHas('lead', fn ($q) => $q->where('owner_user_id', $user->id));
            }
            $all = $bq->get();
            $rows = $all->groupBy('operations_status')->map(fn ($g, $st) => [
                'operations_status' => $st,
                'count' => $g->count(),
                'b2c_count' => $g->where('booking_type', 'b2c')->count(),
                'b2b_count' => $g->where('booking_type', 'b2b')->count(),
                'selling_inr' => number_format((float) $g->sum('selling_value'), 2, '.', ''),
                'tax_inr' => number_format((float) $g->sum('tax'), 2, '.', ''),
                'total_inr' => number_format((float) $g->sum('total'), 2, '.', ''),
                'received_inr' => number_format((float) $g->sum('advance_received'), 2, '.', ''),
                'balance_inr' => number_format((float) $g->sum('balance'), 2, '.', ''),
            ])->values()->all();

            $confirmedCount = $all->where('operations_status', '!=', 'cancelled')->where('operations_status', '!=', 'pending')->count();
            return $this->respondOrExport($request, $key, $rows, [
                'total_bookings' => $all->count(),
                'confirmed_count_excluding_cancelled' => $confirmedCount,
                'total_value_inr' => number_format((float) $all->sum('total'), 2, '.', ''),
                'total_received_inr' => number_format((float) $all->sum('advance_received'), 2, '.', ''),
                'total_balance_inr' => number_format((float) $all->sum('balance'), 2, '.', ''),
            ]);
        }

        if ($key === 'agent-performance') {
            $rows = $this->scopeCompany(Agent::query(), $user)->get()->map(function ($a) {
                $bCount = Booking::where('agent_id', $a->id)->where('operations_status', '!=', 'cancelled')->count();
                $invoiced = number_format((float) Invoice::where('agent_id', $a->id)->where('status', '!=', 'draft')->sum('grand_total'), 2, '.', '');
                $receipts = number_format((float) Receipt::where('party_type', 'agent')->where('party_id', $a->id)->sum('amount'), 2, '.', '');
                return [
                    'agent_code' => $a->agent_code,
                    'trading_name' => $a->trading_name,
                    'city' => $a->city ?? '—',
                    'bookings_count' => $bCount,
                    'invoiced_inr' => $invoiced,
                    'receipts_inr' => $receipts,
                    'exposure_inr' => $this->settlementService->agentExposure($a->id),
                    'credit_limit_inr' => number_format((float) ($a->credit_limit ?? 0), 2, '.', ''),
                ];
            })->all();
            return $this->respondOrExport($request, $key, $rows, [
                'total_agents' => count($rows),
                'total_bookings' => collect($rows)->sum('bookings_count'),
                'total_invoiced_inr' => number_format((float) collect($rows)->sum('invoiced_inr'), 2, '.', ''),
                'total_exposure_inr' => number_format((float) collect($rows)->sum('exposure_inr'), 2, '.', ''),
            ]);
        }

        if ($key === 'customer-history') {
            $rows = $this->scopeCompany(Customer::query(), $user)->get()->map(function ($c) {
                $bkQuery = Booking::where('customer_id', $c->id)->where('operations_status', '!=', 'cancelled');
                $bCount = (clone $bkQuery)->count();
                $bkTotal = number_format((float) (clone $bkQuery)->sum('total'), 2, '.', '');
                $lastBkDate = (clone $bkQuery)->max('booking_date');
                $receipts = number_format((float) Receipt::where('party_type', 'customer')->where('party_id', $c->id)->sum('amount'), 2, '.', '');
                return [
                    'customer_code' => $c->customer_code,
                    'name' => $c->name,
                    'mobile' => $c->mobile ?? '—',
                    'bookings_count' => $bCount,
                    'booking_value_inr' => $bkTotal,
                    'settled_receipts_inr' => $receipts,
                    'last_booking_date' => $lastBkDate ?? '—',
                ];
            })->all();
            return $this->respondOrExport($request, $key, $rows, [
                'total_customers' => count($rows),
                'total_bookings' => collect($rows)->sum('bookings_count'),
                'total_receipts_inr' => number_format((float) collect($rows)->sum('settled_receipts_inr'), 2, '.', ''),
            ]);
        }

        if ($key === 'employee-performance') {
            $uq = $this->scopeCompany(User::query(), $user);
            if ($leadScope === 'own') $uq->where('id', $user->id);
            $users = $uq->orderBy('name')->get();
            $empProfiles = \App\Models\Employee::whereIn('user_id', $users->pluck('id'))->get()->keyBy('user_id');

            $rows = $users->map(function ($u) use ($empProfiles, $from, $to) {
                $emp = $empProfiles->get($u->id);

                $lq = Lead::where('owner_user_id', $u->id);
                if ($from) $lq->whereDate('created_at', '>=', $from);
                if ($to) $lq->whereDate('created_at', '<=', $to);
                $leads = (clone $lq)->count();
                $converted = (clone $lq)->where('status', 'converted')->count();
                $lost = (clone $lq)->where('status', 'lost')->count();

                $qq = Quotation::where('prepared_by', $u->id);
                if ($from) $qq->whereDate('issue_date', '>=', $from);
                if ($to) $qq->whereDate('issue_date', '<=', $to);
                $quotationsCount = $qq->count();

                $bq = Booking::where('operations_status', '!=', 'cancelled')
                    ->whereHas('lead', fn ($q) => $q->where('owner_user_id', $u->id));
                if ($from) $bq->whereDate('booking_date', '>=', $from);
                if ($to) $bq->whereDate('booking_date', '<=', $to);
                $bookingsCount = (clone $bq)->count();
                $revenue = number_format((float) (clone $bq)->sum('selling_value'), 2, '.', '');

                $presentDays = 0;
                $leaveDays = 0;
                if ($emp) {
                    $aq = \App\Models\Attendance::where('employee_id', $emp->id)->where('status', 'present');
                    if ($from) $aq->whereDate('attendance_date', '>=', $from);
                    if ($to) $aq->whereDate('attendance_date', '<=', $to);
                    $presentDays = $aq->count();

                    $lrq = \App\Models\LeaveRequest::where('employee_id', $emp->id)->where('status', 'approved');
                    if ($from) $lrq->whereDate('from_date', '>=', $from);
                    if ($to) $lrq->whereDate('to_date', '<=', $to);
                    $leaveDays = $lrq->count();
                }

                return [
                    'employee_code' => $emp?->employee_code ?? '—',
                    'employee_name' => $u->name,
                    'department' => $emp?->department ?? '—',
                    'designation' => $emp?->designation ?? '—',
                    'leads_owned' => $leads,
                    'active_leads' => max(0, $leads - $converted - $lost),
                    'converted_leads' => $converted,
                    'lost_leads' => $lost,
                    'conversion_rate_percent' => $leads > 0 ? round(($converted / $leads) * 100, 1) : 0,
                    'quotations_created' => $quotationsCount,
                    'bookings_closed' => $bookingsCount,
                    'attributed_revenue_inr' => $revenue,
                    'present_days' => $presentDays,
                    'approved_leaves' => $leaveDays,
                ];
            })->filter(fn ($r) => $r['leads_owned'] > 0 || $r['quotations_created'] > 0 || $r['bookings_closed'] > 0 || $r['employee_code'] !== '—')
              ->values()
              ->all();

            $totalLeads = collect($rows)->sum('leads_owned');
            $totalConverted = collect($rows)->sum('converted_leads');
            return $this->respondOrExport($request, $key, $rows, [
                'staff_count' => count($rows),
                'total_leads_owned' => $totalLeads,
                'total_converted' => $totalConverted,
                'overall_conversion_percent' => $totalLeads > 0 ? round(($totalConverted / $totalLeads) * 100, 1) : 0,
                'total_bookings_closed' => collect($rows)->sum('bookings_closed'),
                'total_attributed_revenue_inr' => number_format((float) collect($rows)->sum('attributed_revenue_inr'), 2, '.', ''),
            ]);
        }

        if ($key === 'collections') {
            $rq = $this->scopeCompany(
                Receipt::with(['booking:id,booking_no', 'bankAccount:id,bank_name,account_number_last4', 'allocations.invoice:id,invoice_no']),
                $user
            );
            if ($from) $rq->whereDate('receipt_date', '>=', $from);
            if ($to) $rq->whereDate('receipt_date', '<=', $to);
            if ($bookingType === 'b2c') $rq->where('party_type', 'customer');
            elseif ($bookingType === 'b2b') $rq->where('party_type', 'agent');
            if ($status) {
                $st = strtolower($status);
                if (in_array($st, ['cash', 'upi', 'neft', 'rtgs', 'imps', 'card', 'cheque', 'gateway', 'bank_transfer'], true)) {
                    $rq->where('mode', $st);
                } else {
                    $rq->where('status', $st);
                }
            }

            $receipts = $rq->orderByDesc('receipt_date')->get();
            $custNames = Customer::whereIn('id', $receipts->where('party_type', 'customer')->pluck('party_id'))->pluck('name', 'id');
            $agentNames = Agent::whereIn('id', $receipts->where('party_type', 'agent')->pluck('party_id'))->pluck('trading_name', 'id');

            $totalCollected = '0.00';
            $totalAllocated = '0.00';
            $totalUnallocated = '0.00';
            $b2cTotal = '0.00';
            $b2bTotal = '0.00';
            $modeTotals = [];

            $rows = $receipts->map(function ($r) use (
                $custNames,
                $agentNames,
                &$totalCollected,
                &$totalAllocated,
                &$totalUnallocated,
                &$b2cTotal,
                &$b2bTotal,
                &$modeTotals
            ) {
                $amt = number_format((float) $r->amount, 2, '.', '');
                $unalloc = number_format((float) ($r->unallocated_amount ?? 0), 2, '.', '');
                $alloc = bcsub($amt, $unalloc, 2);
                if (bccomp($alloc, '0.00', 2) < 0) $alloc = '0.00';

                $totalCollected = bcadd($totalCollected, $amt, 2);
                $totalAllocated = bcadd($totalAllocated, $alloc, 2);
                $totalUnallocated = bcadd($totalUnallocated, $unalloc, 2);

                if ($r->party_type === 'agent') {
                    $b2bTotal = bcadd($b2bTotal, $amt, 2);
                } else {
                    $b2cTotal = bcadd($b2cTotal, $amt, 2);
                }

                $modeKey = strtolower((string) $r->mode);
                $modeTotals[$modeKey] = bcadd($modeTotals[$modeKey] ?? '0.00', $amt, 2);

                $invNos = $r->allocations
                    ->map(fn ($a) => $a->invoice?->invoice_no)
                    ->filter()
                    ->unique()
                    ->implode(', ');

                return [
                    'receipt_no' => $r->receipt_no,
                    'receipt_date' => $r->receipt_date->toDateString(),
                    'party_type' => $r->party_type === 'agent' ? 'B2B Agent' : 'B2C Customer',
                    'party_name' => $r->party_type === 'agent'
                        ? ($agentNames[$r->party_id] ?? '—')
                        : ($custNames[$r->party_id] ?? '—'),
                    'booking_no' => $r->booking?->booking_no ?? '—',
                    'invoices' => $invNos ?: 'Unallocated',
                    'mode' => strtoupper((string) $r->mode),
                    'bank_account' => $r->bankAccount ? "{$r->bankAccount->bank_name} ••{$r->bankAccount->account_number_last4}" : '—',
                    'reference_no' => $r->gateway_ref ?? '—',
                    'allocated_amount' => $alloc,
                    'unallocated_amount' => $unalloc,
                    'amount' => $amt,
                    'status' => $r->status ?? ($r->is_advance ? 'advance' : 'posted'),
                ];
            })->all();

            return $this->respondOrExport($request, $key, $rows, [
                'receipts_count' => count($rows),
                'total_collected' => $totalCollected,
                'total_allocated_inr' => $totalAllocated,
                'total_unallocated_inr' => $totalUnallocated,
                'b2c_collections_inr' => $b2cTotal,
                'b2b_collections_inr' => $b2bTotal,
                'cash_inr' => $modeTotals['cash'] ?? '0.00',
                'upi_inr' => $modeTotals['upi'] ?? '0.00',
                'bank_transfer_inr' => bcadd(bcadd($modeTotals['neft'] ?? '0.00', $modeTotals['rtgs'] ?? '0.00', 2), bcadd($modeTotals['imps'] ?? '0.00', $modeTotals['bank_transfer'] ?? '0.00', 2), 2),
                'card_gateway_inr' => bcadd($modeTotals['card'] ?? '0.00', $modeTotals['gateway'] ?? '0.00', 2),
            ]);
        }

        if ($key === 'receivables') {
            $today = Carbon::now('Asia/Kolkata')->startOfDay();
            $rows = [];
            $totalBilled = '0.00';
            $totalOpen = '0.00';
            $invoices = $this->scopeCompany(
                Invoice::with(['customer:id,name', 'agent:id,trading_name'])->whereIn('status', ['posted', 'partially_paid', 'overdue']),
                $user
            )->orderByDesc('invoice_date')->get();
            foreach ($invoices as $inv) {
                $open = $this->settlementService->invoiceOpenBalance($inv);
                if (bccomp($open, '0.00', 2) <= 0) continue;
                $dueOrInv = $inv->due_date ?? $inv->invoice_date;
                $ageing = $dueOrInv ? max(0, (int) $dueOrInv->copy()->startOfDay()->diffInDays($today, false)) : 0;
                $totalBilled = bcadd($totalBilled, (string) $inv->grand_total, 2);
                $totalOpen = bcadd($totalOpen, $open, 2);
                $rows[] = [
                    'invoice_no' => $inv->invoice_no,
                    'invoice_type' => $inv->invoice_type === 'non_gst' ? 'Non-GST' : ($inv->invoice_type === 'bill_of_supply' ? 'Bill of Supply' : 'GST Invoice'),
                    'party_name' => $inv->agent?->trading_name ?? $inv->customer?->name ?? '—',
                    'invoice_date' => $inv->invoice_date->toDateString(),
                    'due_date' => $inv->due_date?->toDateString() ?? '—',
                    'ageing_days' => $ageing,
                    'grand_total' => $inv->grand_total,
                    'open_balance' => $open,
                ];
            }
            return $this->respondOrExport($request, $key, $rows, [
                'open_invoices_count' => count($rows),
                'total_billed_inr' => $totalBilled,
                'total_receivable_inr' => $totalOpen,
            ]);
        }

        if ($key === 'payables') {
            $rows = [];
            $totalBilled = '0.00';
            $totalOpen = '0.00';
            $pis = $this->scopeCompany(
                PurchaseInvoice::with('vendor:id,name')->whereIn('status', ['posted', 'partially_paid']),
                $user
            )->orderByDesc('invoice_date')->get();
            foreach ($pis as $pi) {
                $open = $this->settlementService->purchaseInvoiceOpenBalance($pi);
                if (bccomp($open, '0.00', 2) <= 0) continue;
                $totalBilled = bcadd($totalBilled, (string) $pi->grand_total, 2);
                $totalOpen = bcadd($totalOpen, $open, 2);
                $rows[] = [
                    'supplier_invoice_no' => $pi->supplier_invoice_no,
                    'vendor_name' => $pi->vendor?->name ?? '—',
                    'invoice_date' => $pi->invoice_date->toDateString(),
                    'itc_status' => $pi->itc_status,
                    'taxable_total' => $pi->taxable_total,
                    'tax_total' => $pi->tax_total,
                    'grand_total' => $pi->grand_total,
                    'open_balance' => $open,
                ];
            }
            return $this->respondOrExport($request, $key, $rows, [
                'open_bills_count' => count($rows),
                'total_billed_inr' => $totalBilled,
                'total_payable_inr' => $totalOpen,
            ]);
        }

        throw new HttpException(404, "Unknown report key: {$key}");
    }

    private function respondOrExport(Request $request, string $key, array $rows, array $summary): Response
    {
        $export = $request->input('export');
        if (in_array($export, ['xlsx', 'csv', 'pdf'], true)) {
            $search = mb_strtolower(trim((string) $request->input('search', '')));
            $rows = array_values(array_filter($rows, function ($row) use ($request, $key, $search) {
                if ($key === 'booking-profitability') {
                    foreach (['destination', 'assigned_to'] as $field) {
                        if ($request->filled($field) && ($row[$field] ?? null) !== $request->input($field)) {
                            return false;
                        }
                    }
                }
                if ($search === '') return true;
                foreach ($row as $value) {
                    if (is_scalar($value) && str_contains(mb_strtolower((string) $value), $search)) return true;
                }
                return false;
            }));
            $this->auditService->log('report.export', 'report', null, null, [
                'report_key' => $key,
                'format' => $export,
                'row_count' => count($rows),
            ]);
        }

        return response()->json([
            'data' => [
                'report_key' => $key,
                'rows' => $rows,
                'summary' => $summary,
                'exported_format' => $export,
            ],
        ]);
    }
}
