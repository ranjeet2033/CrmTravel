<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\AccountingPeriod;
use App\Models\Company;
use App\Models\FinancialYear;
use App\Models\JournalEntry;
use App\Models\JournalLine;
use App\Services\AccountingService;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AccountingController extends Controller
{
    public function __construct(
        private readonly AccountingService $accountingService,
        private readonly AuditService $auditService
    ) {}

    public function accounts(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(Account::query(), $request->user())->orderBy('account_code')->get(),
        ]);
    }

    public function storeAccount(Request $request): JsonResponse
    {
        $data = $request->validate([
            'account_code' => ['required', 'string', 'max:30'],
            'name' => ['required', 'string', 'max:160'],
            'parent_id' => ['nullable', 'uuid', 'exists:accounts,id'],
            'account_type' => ['required', 'in:asset,liability,equity,income,expense'],
            'normal_balance' => ['required', 'in:debit,credit'],
            'is_control' => ['sometimes', 'boolean'],
        ]);

        $company = Company::active();
        if (Account::where('company_id', $company->id)->where('account_code', $data['account_code'])->exists()) {
            throw ValidationException::withMessages(['account_code' => ['Account code already exists.']]);
        }

        $acc = Account::create([
            'company_id' => $company->id,
            ...$data,
            'is_provisional' => true,
            'approval_status' => 'awaiting CA approval',
        ]);

        $this->auditService->log('account.create', 'account', $acc->id, null, $acc->toArray());

        return response()->json(['data' => $acc], 201);
    }

    public function financialYears(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(FinancialYear::with('periods'), $request->user())->orderByDesc('start_date')->get(),
        ]);
    }

    public function closeFinancialYear(Request $request, FinancialYear $financialYear): JsonResponse
    {
        $this->ensureSameTenant($financialYear, $request->user());
        $financialYear->update(['status' => 'closed']);
        $financialYear->periods()->update(['is_locked' => true]);
        $this->auditService->log('financial_year.close', 'financial_year', $financialYear->id);
        return response()->json(['data' => $financialYear->fresh('periods')]);
    }

    public function lockPeriod(Request $request, AccountingPeriod $period): JsonResponse
    {
        $this->ensureSameTenant($period, $request->user());
        $period->update(['is_locked' => true]);
        $this->auditService->log('accounting_period.lock', 'accounting_period', $period->id);
        return response()->json(['data' => $period->fresh()]);
    }

    public function unlockPeriod(Request $request, AccountingPeriod $period): JsonResponse
    {
        $this->ensureSameTenant($period, $request->user());
        $period->update(['is_locked' => false]);
        $this->auditService->log('accounting_period.unlock', 'accounting_period', $period->id);
        return response()->json(['data' => $period->fresh()]);
    }

    public function journalEntries(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(
            JournalEntry::with(['lines.account:id,account_code,name', 'creator:id,name', 'poster:id,name']),
            $request->user()
        );

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }
        if ($type = $request->string('voucher_type')->trim()->toString()) {
            $query->where('voucher_type', $type);
        }

        $paginated = $query->orderByDesc('voucher_date')->orderByDesc('created_at')->paginate($perPage);

        return response()->json([
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function storeJournalEntry(Request $request): JsonResponse
    {
        $data = $request->validate([
            'voucher_type' => ['required', 'in:sales,purchase,receipt,payment,journal,contra,credit-note,debit-note'],
            'voucher_date' => ['required', 'date'],
            'narration' => ['required', 'string', 'max:1000'],
            'lines' => ['required', 'array', 'min:2'],
            'lines.*.account_id' => ['required', 'uuid', 'exists:accounts,id'],
            'lines.*.debit' => ['nullable', 'numeric', 'min:0'],
            'lines.*.credit' => ['nullable', 'numeric', 'min:0'],
            'lines.*.party_type' => ['nullable', 'string', 'max:40'],
            'lines.*.party_id' => ['nullable', 'uuid'],
            'lines.*.booking_id' => ['nullable', 'uuid'],
        ]);

        $entry = $this->accountingService->createDraft($data, $request->user());

        return response()->json(['data' => $entry], 201);
    }

    public function postJournalEntry(Request $request, JournalEntry $journalEntry): JsonResponse
    {
        $this->ensureSameTenant($journalEntry, $request->user());
        $posted = $this->accountingService->post($journalEntry, $request->user());
        return response()->json(['data' => $posted]);
    }

    public function reverseJournalEntry(Request $request, JournalEntry $journalEntry): JsonResponse
    {
        $this->ensureSameTenant($journalEntry, $request->user());
        $data = $request->validate(['reason' => ['required', 'string', 'min:3', 'max:500']]);
        $rev = $this->accountingService->reverse($journalEntry, $request->user(), $data['reason']);
        return response()->json(['data' => $rev], 201);
    }

    // Reports
    public function ledger(Request $request): JsonResponse
    {
        $accountId = $request->input('account_id');
        $companyId = $this->tenantCompanyId($request->user());
        $query = JournalLine::query()
            ->join('journal_entries', 'journal_lines.journal_entry_id', '=', 'journal_entries.id')
            ->join('accounts', 'journal_lines.account_id', '=', 'accounts.id')
            ->where('journal_entries.status', 'posted')
            ->when($companyId, fn ($q) => $q->where('journal_entries.company_id', $companyId));

        if ($accountId) {
            $query->where('journal_lines.account_id', $accountId);
        }
        if ($from = $request->input('from')) {
            $query->whereDate('journal_entries.voucher_date', '>=', $from);
        }
        if ($to = $request->input('to')) {
            $query->whereDate('journal_entries.voucher_date', '<=', $to);
        }

        $rows = $query->orderBy('journal_entries.voucher_date')
            ->select(
                'journal_lines.id',
                'journal_entries.voucher_no',
                'journal_entries.voucher_date',
                'journal_entries.narration',
                'accounts.account_code',
                'accounts.name as account_name',
                'journal_lines.party_type',
                'journal_lines.party_id',
                'journal_lines.debit',
                'journal_lines.credit'
            )
            ->get();

        $custNames = \App\Models\Customer::withTrashed()
            ->whereIn('id', $rows->where('party_type', 'customer')->pluck('party_id')->filter()->unique())
            ->pluck('name', 'id');
        $agentNames = \App\Models\Agent::withTrashed()
            ->whereIn('id', $rows->where('party_type', 'agent')->pluck('party_id')->filter()->unique())
            ->pluck('trading_name', 'id');
        $vendorNames = \App\Models\Vendor::withTrashed()
            ->whereIn('id', $rows->where('party_type', 'vendor')->pluck('party_id')->filter()->unique())
            ->pluck('name', 'id');

        $rows->transform(function ($row) use ($custNames, $agentNames, $vendorNames) {
            $row->party_name = match ($row->party_type) {
                'customer' => $custNames[$row->party_id] ?? null,
                'agent' => $agentNames[$row->party_id] ?? null,
                'vendor' => $vendorNames[$row->party_id] ?? null,
                default => null,
            };
            return $row;
        });

        return response()->json(['data' => $rows]);
    }

    public function dayBook(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(JournalEntry::with('lines.account:id,account_code,name'), $request->user())
            ->where('status', 'posted');

        if ($from = $request->input('from')) {
            $query->whereDate('voucher_date', '>=', $from);
        }
        if ($to = $request->input('to')) {
            $query->whereDate('voucher_date', '<=', $to);
        }

        return response()->json(['data' => $query->orderByDesc('voucher_date')->get()]);
    }

    public function trialBalance(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = $this->tenantCompanyId($user);
        $accounts = $this->scopeCompany(Account::query(), $user)->orderBy('account_code')->get();
        $linesQuery = JournalLine::query()
            ->join('journal_entries', 'journal_lines.journal_entry_id', '=', 'journal_entries.id')
            ->where('journal_entries.status', 'posted')
            ->when($companyId, fn ($q) => $q->where('journal_entries.company_id', $companyId));

        if ($from = $request->input('from')) {
            $linesQuery->whereDate('journal_entries.voucher_date', '>=', $from);
        }
        if ($to = $request->input('to')) {
            $linesQuery->whereDate('journal_entries.voucher_date', '<=', $to);
        }

        $lines = $linesQuery->select('journal_lines.account_id', 'journal_lines.debit', 'journal_lines.credit')->get();
        $grouped = [];
        foreach ($lines as $l) {
            $aid = $l->account_id;
            if (!isset($grouped[$aid])) {
                $grouped[$aid] = ['debit' => '0.00', 'credit' => '0.00'];
            }
            $grouped[$aid]['debit'] = bcadd($grouped[$aid]['debit'], (string) $l->debit, 2);
            $grouped[$aid]['credit'] = bcadd($grouped[$aid]['credit'], (string) $l->credit, 2);
        }

        $totalDebit = '0.00';
        $totalCredit = '0.00';
        $rows = [];

        foreach ($accounts as $acc) {
            $d = $grouped[$acc->id]['debit'] ?? '0.00';
            $c = $grouped[$acc->id]['credit'] ?? '0.00';
            if (bccomp($d, '0.00', 2) === 0 && bccomp($c, '0.00', 2) === 0) {
                continue;
            }
            $totalDebit = bcadd($totalDebit, $d, 2);
            $totalCredit = bcadd($totalCredit, $c, 2);
            $rows[] = [
                'account_id' => $acc->id,
                'account_code' => $acc->account_code,
                'account_name' => $acc->name,
                'account_type' => $acc->account_type,
                'debit' => $d,
                'credit' => $c,
            ];
        }

        return response()->json([
            'data' => [
                'rows' => $rows,
                'total_debit' => $totalDebit,
                'total_credit' => $totalCredit,
                'is_balanced' => bccomp($totalDebit, $totalCredit, 2) === 0,
            ],
        ]);
    }

    public function cashBook(Request $request): JsonResponse
    {
        $cashAccount = $this->scopeCompany(Account::where('account_code', '1100'), $request->user())->first();
        if (!$cashAccount) return response()->json(['data' => []]);
        $request->merge(['account_id' => $cashAccount->id]);
        return $this->ledger($request);
    }

    public function bankBook(Request $request): JsonResponse
    {
        $bankAccount = $this->scopeCompany(Account::where('account_code', '1200'), $request->user())->first();
        if (!$bankAccount) return response()->json(['data' => []]);
        $request->merge(['account_id' => $bankAccount->id]);
        return $this->ledger($request);
    }
}
