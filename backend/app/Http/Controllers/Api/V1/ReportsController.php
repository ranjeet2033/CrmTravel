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

    // ACC-005: Profit & Loss (reconciled to GL posted journals)
    public function profitLoss(Request $request): Response
    {
        $user = $request->user();
        $from = $request->input('from');
        $to = $request->input('to');

        $accounts = $this->scopeCompany(Account::whereIn('account_type', ['income', 'expense'])->where('is_active', true), $user)
            ->orderBy('account_code')
            ->get();
        $rows = [];
        $totalIncome = '0.00';
        $totalExpense = '0.00';

        foreach ($accounts as $acc) {
            $q = JournalLine::where('account_id', $acc->id)
                ->whereHas('journalEntry', function ($je) use ($from, $to) {
                    $je->where('status', 'posted');
                    if ($from) $je->whereDate('voucher_date', '>=', $from);
                    if ($to) $je->whereDate('voucher_date', '<=', $to);
                });
            $dr = number_format((float) (clone $q)->sum('debit'), 2, '.', '');
            $cr = number_format((float) (clone $q)->sum('credit'), 2, '.', '');
            $net = $acc->account_type === 'income' ? bcsub($cr, $dr, 2) : bcsub($dr, $cr, 2);

            if (bccomp($net, '0.00', 2) === 0) continue;

            if ($acc->account_type === 'income') {
                $totalIncome = bcadd($totalIncome, $net, 2);
            } else {
                $totalExpense = bcadd($totalExpense, $net, 2);
            }

            $rows[] = [
                'account_code' => $acc->account_code,
                'account_name' => $acc->name,
                'account_type' => $acc->account_type,
                'amount' => $net,
            ];
        }

        $netProfit = bcsub($totalIncome, $totalExpense, 2);
        $companyId = $this->tenantCompanyId($user);
        return $this->respondOrExport($request, 'profit-loss', $rows, [
            'total_income' => $totalIncome,
            'total_expense' => $totalExpense,
            'net_profit' => $netProfit,
            'revenue_basis' => SystemSetting::when($companyId, fn ($q) => $q->where('company_id', $companyId))
                ->where('key', 'revenue_recognition_basis')
                ->value('value') ?? 'invoiced_posted',
        ]);
    }

    // ACC-005: Balance Sheet (reconciled to GL posted journals)
    public function balanceSheet(Request $request): Response
    {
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
                Booking::with(['customer:id,name', 'agent:id,trading_name'])->where('operations_status', '!=', 'cancelled'),
                $user
            );
            if ($from) $bq->whereDate('booking_date', '>=', $from);
            if ($to) $bq->whereDate('booking_date', '<=', $to);
            if ($bookingType) $bq->where('booking_type', $bookingType);
            if ($bookingScope === 'own') {
                $bq->whereHas('lead', fn ($q) => $q->where('owner_user_id', $user->id));
            }

            $rows = [];
            $totSell = '0.00';
            $totCost = '0.00';
            foreach ($bq->get() as $b) {
                $svc = number_format((float) BookingService::where('booking_id', $b->id)->sum('cost'), 2, '.', '');
                $exp = number_format((float) BookingExpense::where('booking_id', $b->id)->sum('amount'), 2, '.', '');
                $cost = bcadd($svc, $exp, 2);
                $margin = bcsub((string) $b->selling_value, $cost, 2);
                $pct = bccomp((string) $b->selling_value, '0.00', 2) > 0
                    ? bcmul(bcdiv($margin, (string) $b->selling_value, 4), '100', 2)
                    : '0.00';
                $totSell = bcadd($totSell, (string) $b->selling_value, 2);
                $totCost = bcadd($totCost, $cost, 2);

                $rows[] = [
                    'booking_no' => $b->booking_no,
                    'booking_date' => $b->booking_date?->toDateString(),
                    'party' => $b->agent?->trading_name ?? $b->customer?->name ?? '—',
                    'net_selling_value' => $b->selling_value,
                    'discount' => $b->discount,
                    'direct_cost' => $cost,
                    'gross_margin' => $margin,
                    'margin_percent' => $pct,
                ];
            }
            return $this->respondOrExport($request, $key, $rows, [
                'total_selling' => $totSell,
                'total_direct_cost' => $totCost,
                'total_gross_margin' => bcsub($totSell, $totCost, 2),
                'basis_note' => 'Gross margin = net selling value minus direct booking costs; overheads not auto-allocated.',
            ]);
        }

        if ($key === 'lead-funnel') {
            $lq = $this->scopeCompany(Lead::query(), $user);
            if ($from) $lq->whereDate('created_at', '>=', $from);
            if ($to) $lq->whereDate('created_at', '<=', $to);
            if ($leadScope === 'own') $lq->where('owner_user_id', $user->id);
            elseif ($ownerId) $lq->where('owner_user_id', $ownerId);

            $grouped = $lq->get()->groupBy('status')->map(fn ($g, $st) => [
                'status' => $st,
                'count' => $g->count(),
            ])->values()->all();

            return $this->respondOrExport($request, $key, $grouped, ['total_leads' => collect($grouped)->sum('count')]);
        }

        if ($key === 'source-conversion') {
            $lq = $this->scopeCompany(Lead::with('source:id,name'), $user);
            if ($from) $lq->whereDate('created_at', '>=', $from);
            if ($to) $lq->whereDate('created_at', '<=', $to);
            if ($leadScope === 'own') $lq->where('owner_user_id', $user->id);

            $rows = $lq->get()->groupBy(fn ($l) => $l->source?->name ?? 'Direct')->map(function ($g, $src) {
                $total = $g->count();
                $conv = $g->where('status', 'converted')->count();
                return [
                    'source' => $src,
                    'total_leads' => $total,
                    'converted' => $conv,
                    'conversion_rate' => $total > 0 ? round(($conv / $total) * 100, 2) : 0,
                ];
            })->values()->all();

            return $this->respondOrExport($request, $key, $rows, []);
        }

        if ($key === 'quotation-pipeline') {
            $qq = $this->scopeCompany(Quotation::query(), $user);
            if ($from) $qq->whereDate('issue_date', '>=', $from);
            if ($to) $qq->whereDate('issue_date', '<=', $to);
            if ($user->permissionScope('quotations', 'view') === 'own') {
                $qq->where('prepared_by', $user->id);
            }
            $rows = $qq->get()->groupBy('status')->map(fn ($g, $st) => [
                'status' => $st,
                'count' => $g->count(),
                'pipeline_value_inr' => number_format((float) $g->sum('grand_total'), 2, '.', ''),
            ])->values()->all();

            return $this->respondOrExport($request, $key, $rows, [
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
                'total_inr' => number_format((float) $g->sum('total'), 2, '.', ''),
            ])->values()->all();

            $confirmedCount = $all->where('operations_status', '!=', 'cancelled')->where('operations_status', '!=', 'pending')->count();
            return $this->respondOrExport($request, $key, $rows, ['confirmed_count_excluding_cancelled' => $confirmedCount]);
        }

        if ($key === 'agent-performance') {
            $rows = $this->scopeCompany(Agent::query(), $user)->get()->map(function ($a) {
                $bCount = Booking::where('agent_id', $a->id)->where('operations_status', '!=', 'cancelled')->count();
                $invoiced = number_format((float) Invoice::where('agent_id', $a->id)->where('status', '!=', 'draft')->sum('grand_total'), 2, '.', '');
                return [
                    'agent_code' => $a->agent_code,
                    'trading_name' => $a->trading_name,
                    'bookings_count' => $bCount,
                    'invoiced_inr' => $invoiced,
                    'exposure_inr' => $this->settlementService->agentExposure($a->id),
                ];
            })->all();
            return $this->respondOrExport($request, $key, $rows, []);
        }

        if ($key === 'customer-history') {
            $rows = $this->scopeCompany(Customer::query(), $user)->get()->map(function ($c) {
                $bCount = Booking::where('customer_id', $c->id)->where('operations_status', '!=', 'cancelled')->count();
                $receipts = number_format((float) Receipt::where('party_type', 'customer')->where('party_id', $c->id)->sum('amount'), 2, '.', '');
                return [
                    'customer_code' => $c->customer_code,
                    'name' => $c->name,
                    'bookings_count' => $bCount,
                    'settled_receipts_inr' => $receipts,
                ];
            })->all();
            return $this->respondOrExport($request, $key, $rows, []);
        }

        if ($key === 'employee-performance') {
            $uq = $this->scopeCompany(User::query(), $user);
            if ($leadScope === 'own') $uq->where('id', $user->id);
            $rows = $uq->get()->map(function ($u) {
                $leads = Lead::where('owner_user_id', $u->id)->count();
                $converted = Lead::where('owner_user_id', $u->id)->where('status', 'converted')->count();
                return [
                    'employee_name' => $u->name,
                    'leads_owned' => $leads,
                    'converted_leads' => $converted,
                ];
            })->filter(fn ($r) => $r['leads_owned'] > 0)->values()->all();
            return $this->respondOrExport($request, $key, $rows, []);
        }

        if ($key === 'collections') {
            $rq = $this->scopeCompany(Receipt::query(), $user);
            if ($from) $rq->whereDate('receipt_date', '>=', $from);
            if ($to) $rq->whereDate('receipt_date', '<=', $to);
            $rows = $rq->get()->map(fn ($r) => [
                'receipt_no' => $r->receipt_no,
                'receipt_date' => $r->receipt_date->toDateString(),
                'party_type' => $r->party_type,
                'mode' => $r->mode,
                'amount' => $r->amount,
            ])->all();
            return $this->respondOrExport($request, $key, $rows, [
                'total_collected' => number_format((float) collect($rows)->sum('amount'), 2, '.', ''),
            ]);
        }

        if ($key === 'receivables') {
            $rows = [];
            foreach ($this->scopeCompany(Invoice::whereIn('status', ['posted', 'partially_paid', 'overdue']), $user)->get() as $inv) {
                $open = $this->settlementService->invoiceOpenBalance($inv);
                if (bccomp($open, '0.00', 2) <= 0) continue;
                $rows[] = [
                    'invoice_no' => $inv->invoice_no,
                    'invoice_date' => $inv->invoice_date->toDateString(),
                    'grand_total' => $inv->grand_total,
                    'open_balance' => $open,
                ];
            }
            return $this->respondOrExport($request, $key, $rows, []);
        }

        if ($key === 'payables') {
            $rows = [];
            foreach ($this->scopeCompany(PurchaseInvoice::whereIn('status', ['posted', 'partially_paid']), $user)->get() as $pi) {
                $open = $this->settlementService->purchaseInvoiceOpenBalance($pi);
                if (bccomp($open, '0.00', 2) <= 0) continue;
                $rows[] = [
                    'supplier_invoice_no' => $pi->supplier_invoice_no,
                    'invoice_date' => $pi->invoice_date->toDateString(),
                    'grand_total' => $pi->grand_total,
                    'open_balance' => $open,
                ];
            }
            return $this->respondOrExport($request, $key, $rows, []);
        }

        throw new HttpException(404, "Unknown report key: {$key}");
    }

    private function respondOrExport(Request $request, string $key, array $rows, array $summary): Response
    {
        $export = $request->input('export');
        if (in_array($export, ['xlsx', 'csv', 'pdf'], true)) {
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
