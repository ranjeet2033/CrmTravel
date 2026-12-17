<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Agent;
use App\Models\BankAccount;
use App\Models\BankMatch;
use App\Models\BankTransaction;
use App\Models\Booking;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\JournalLine;
use App\Models\Payment;
use App\Models\PurchaseInvoice;
use App\Models\Receipt;
use App\Models\Refund;
use App\Models\Vendor;
use App\Services\AuditService;
use App\Services\SettlementService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SettlementController extends Controller
{
    public function __construct(
        private readonly SettlementService $settlementService,
        private readonly AuditService $auditService
    ) {}

    // Receipts (ACC-020)
    public function receipts(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 25), 1), 100);
        $paginated = $this->scopeCompany(
            Receipt::with(['allocations.invoice:id,invoice_no,grand_total', 'booking:id,booking_no']),
            $request->user()
        )->orderByDesc('receipt_date')->orderByDesc('created_at')->paginate($perPage);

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

    public function storeReceipt(Request $request): JsonResponse
    {
        $data = $request->validate([
            'receipt_date' => ['required', 'date'],
            'party_type' => ['required', 'in:customer,agent'],
            'party_id' => ['required', 'uuid'],
            'booking_id' => ['nullable', 'uuid', 'exists:bookings,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'mode' => ['required', 'in:cash,bank_transfer,upi,cheque,card,gateway'],
            'bank_account_id' => ['nullable', 'uuid', 'exists:bank_accounts,id'],
            'gateway_ref' => ['nullable', 'string', 'max:100', 'unique:receipts,gateway_ref'],
            'is_advance' => ['sometimes', 'boolean'],
            'allocations' => ['sometimes', 'array'],
            'allocations.*.invoice_id' => ['required_with:allocations', 'uuid', 'exists:invoices,id'],
            'allocations.*.amount' => ['required_with:allocations', 'numeric', 'min:0.01'],
        ]);

        if ($data['party_type'] === 'customer' && !Customer::where('id', $data['party_id'])->exists()) {
            throw ValidationException::withMessages(['party_id' => ['Customer not found.']]);
        }
        if ($data['party_type'] === 'agent' && !Agent::where('id', $data['party_id'])->exists()) {
            throw ValidationException::withMessages(['party_id' => ['Agent not found.']]);
        }

        $receipt = $this->settlementService->createReceipt($data, $request->user());
        return response()->json(['data' => $receipt], 201);
    }

    public function allocateReceipt(Request $request, Receipt $receipt): JsonResponse
    {
        $this->ensureSameTenant($receipt, $request->user());
        $data = $request->validate([
            'allocations' => ['required', 'array', 'min:1'],
            'allocations.*.invoice_id' => ['required', 'uuid', 'exists:invoices,id'],
            'allocations.*.amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $updated = $this->settlementService->applyReceiptAllocations($receipt, $data['allocations'], $request->user());
        return response()->json(['data' => $updated]);
    }

    public function unallocateReceipt(Request $request, Receipt $receipt): JsonResponse
    {
        $this->ensureSameTenant($receipt, $request->user());
        $data = $request->validate([
            'allocation_id' => ['required', 'uuid', 'exists:receipt_allocations,id'],
        ]);

        $updated = $this->settlementService->unallocateReceipt($receipt, $data['allocation_id'], $request->user());
        return response()->json(['data' => $updated]);
    }

    // Vendor Payments (ACC-021)
    public function payments(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 25), 1), 100);
        $paginated = $this->scopeCompany(
            Payment::with(['vendor:id,name,vendor_code', 'allocations.purchaseInvoice:id,supplier_invoice_no,grand_total']),
            $request->user()
        )->orderByDesc('payment_date')->orderByDesc('created_at')->paginate($perPage);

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

    public function storePayment(Request $request): JsonResponse
    {
        $data = $request->validate([
            'payment_date' => ['required', 'date'],
            'vendor_id' => ['required', 'uuid', 'exists:vendors,id'],
            'booking_id' => ['nullable', 'uuid', 'exists:bookings,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'mode' => ['required', 'in:cash,bank_transfer,upi,cheque,card'],
            'bank_account_id' => ['nullable', 'uuid', 'exists:bank_accounts,id'],
            'reference' => ['nullable', 'string', 'max:100'],
            'is_approved_advance' => ['sometimes', 'boolean'],
            'allocations' => ['sometimes', 'array'],
            'allocations.*.purchase_invoice_id' => ['required_with:allocations', 'uuid', 'exists:purchase_invoices,id'],
            'allocations.*.amount' => ['required_with:allocations', 'numeric', 'min:0.01'],
        ]);

        $payment = $this->settlementService->createPayment($data, $request->user());
        return response()->json(['data' => $payment], 201);
    }

    public function allocatePayment(Request $request, Payment $payment): JsonResponse
    {
        $this->ensureSameTenant($payment, $request->user());
        $data = $request->validate([
            'allocations' => ['required', 'array', 'min:1'],
            'allocations.*.purchase_invoice_id' => ['required', 'uuid', 'exists:purchase_invoices,id'],
            'allocations.*.amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $updated = $this->settlementService->applyPaymentAllocations($payment, $data['allocations'], $request->user());
        return response()->json(['data' => $updated]);
    }

    // Credit & Debit Notes (ACC-022)
    public function creditDebitNotes(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(
                CreditDebitNote::with(['originalInvoice:id,invoice_no', 'originalPurchaseInvoice:id,supplier_invoice_no']),
                $request->user()
            )->orderByDesc('note_date')->get(),
        ]);
    }

    public function storeCreditNote(Request $request): JsonResponse
    {
        $data = $request->validate([
            'original_invoice_id' => ['required', 'uuid', 'exists:invoices,id'],
            'note_date' => ['required', 'date'],
            'taxable_value' => ['required', 'numeric', 'min:0.01'],
            'tax_code_id' => ['nullable', 'uuid', 'exists:tax_codes,id'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ]);

        $note = $this->settlementService->createCreditNote($data, $request->user());
        return response()->json(['data' => $note], 201);
    }

    public function storeDebitNote(Request $request): JsonResponse
    {
        $data = $request->validate([
            'original_purchase_invoice_id' => ['required', 'uuid', 'exists:purchase_invoices,id'],
            'note_date' => ['required', 'date'],
            'taxable_value' => ['required', 'numeric', 'min:0.01'],
            'tax_code_id' => ['nullable', 'uuid', 'exists:tax_codes,id'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ]);

        $note = $this->settlementService->createDebitNote($data, $request->user());
        return response()->json(['data' => $note], 201);
    }

    // Refunds (Maker-Checker)
    public function refunds(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(Refund::with(['booking:id,booking_no']), $request->user())
                ->orderByDesc('created_at')
                ->get(),
        ]);
    }

    public function storeRefund(Request $request): JsonResponse
    {
        $data = $request->validate([
            'booking_id' => ['required', 'uuid', 'exists:bookings,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
            'mode' => ['sometimes', 'in:bank_transfer,upi,cheque'],
            'bank_account_id' => ['nullable', 'uuid', 'exists:bank_accounts,id'],
        ]);

        $booking = Booking::findOrFail($data['booking_id']);
        $refund = Refund::create([
            'company_id' => Company::active()->id,
            'booking_id' => $booking->id,
            'party_type' => $booking->agent_id ? 'agent' : 'customer',
            'party_id' => $booking->agent_id ?? $booking->customer_id,
            'amount' => number_format((float) $data['amount'], 2, '.', ''),
            'reason' => $data['reason'],
            'mode' => $data['mode'] ?? 'bank_transfer',
            'bank_account_id' => $data['bank_account_id'] ?? null,
            'status' => 'pending',
            'requested_by' => $request->user()->id,
        ]);

        $this->auditService->log('refund.request', 'refund', $refund->id, null, $refund->toArray());
        return response()->json(['data' => $refund], 201);
    }

    public function approveRefund(Request $request, Refund $refund): JsonResponse
    {
        $this->ensureSameTenant($refund, $request->user());
        return response()->json(['data' => $this->settlementService->approveRefund($refund, true, $request->user())]);
    }

    public function rejectRefund(Request $request, Refund $refund): JsonResponse
    {
        $this->ensureSameTenant($refund, $request->user());
        return response()->json(['data' => $this->settlementService->approveRefund($refund, false, $request->user())]);
    }

    // Bank Accounts & Reconciliation (ACC-023)
    public function bankAccounts(Request $request): JsonResponse
    {
        $rows = $this->scopeCompany(BankAccount::with('glAccount:id,account_code,name'), $request->user())->orderBy('bank_name')->get()->map(fn (BankAccount $b) => [
            'id' => $b->id,
            'bank_name' => $b->bank_name,
            'account_name' => $b->account_name,
            'masked_account_number' => 'XXXX-' . $b->account_number_last4,
            'ifsc' => $b->ifsc,
            'branch' => $b->branch,
            'opening_balance' => $b->opening_balance,
            'account_id' => $b->account_id,
            'gl_account' => $b->glAccount,
            'status' => $b->status,
        ]);

        return response()->json(['data' => $rows]);
    }

    public function storeBankAccount(Request $request): JsonResponse
    {
        $data = $request->validate([
            'bank_name' => ['required', 'string', 'max:120'],
            'account_name' => ['required', 'string', 'max:120'],
            'account_number' => ['required', 'string', 'min:6', 'max:32'],
            'ifsc' => ['required', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/'],
            'branch' => ['nullable', 'string', 'max:120'],
            'opening_balance' => ['sometimes', 'numeric', 'min:0'],
            'account_id' => ['nullable', 'uuid', 'exists:accounts,id'],
        ]);

        $companyId = $this->tenantCompanyId($request->user());
        $glId = $data['account_id'] ?? ($companyId ? Account::resolveCode($companyId, '1200')->id : null);
        $ba = BankAccount::create([
            'company_id' => $companyId ?? Company::active()->id,
            'account_id' => $glId,
            'bank_name' => $data['bank_name'],
            'account_name' => $data['account_name'],
            'account_number' => $data['account_number'],
            'account_number_last4' => substr($data['account_number'], -4),
            'ifsc' => $data['ifsc'],
            'branch' => $data['branch'] ?? null,
            'opening_balance' => number_format((float) ($data['opening_balance'] ?? 0), 2, '.', ''),
            'status' => 'active',
        ]);

        $this->auditService->log('bank_account.create', 'bank_account', $ba->id, null, ['bank_name' => $ba->bank_name, 'last4' => $ba->account_number_last4]);
        return response()->json(['data' => [
            'id' => $ba->id,
            'bank_name' => $ba->bank_name,
            'account_name' => $ba->account_name,
            'masked_account_number' => 'XXXX-' . $ba->account_number_last4,
            'ifsc' => $ba->ifsc,
            'opening_balance' => $ba->opening_balance,
            'status' => $ba->status,
        ]], 201);
    }

    public function bankTransactions(Request $request): JsonResponse
    {
        $query = BankTransaction::with(['bankAccount:id,bank_name,account_number_last4', 'matches'])
            ->orderByDesc('txn_date');
        if ($request->filled('bank_account_id')) {
            $query->where('bank_account_id', $request->input('bank_account_id'));
        }
        return response()->json(['data' => $query->get()]);
    }

    public function importBankTransactions(Request $request): JsonResponse
    {
        $data = $request->validate([
            'bank_account_id' => ['required', 'uuid', 'exists:bank_accounts,id'],
            'csv' => ['required_without:rows', 'string'],
            'rows' => ['required_without:csv', 'array'],
        ]);

        $companyId = Company::active()->id;
        $imported = [];

        $rows = $data['rows'] ?? null;
        if (!$rows && !empty($data['csv'])) {
            $lines = preg_split('/\r\n|\r|\n/', trim($data['csv']));
            $rows = [];
            foreach ($lines as $i => $line) {
                if (trim($line) === '') continue;
                $cols = str_getcsv($line);
                if ($i === 0 && strtolower(trim($cols[0] ?? '')) === 'txn_date') continue;
                if (count($cols) < 4) continue;
                $rows[] = [
                    'txn_date' => trim($cols[0]),
                    'narration' => trim($cols[1]),
                    'amount' => trim($cols[2]),
                    'direction' => strtolower(trim($cols[3])),
                    'bank_ref' => isset($cols[4]) ? trim($cols[4]) : null,
                ];
            }
        }

        DB::transaction(function () use ($rows, $data, $companyId, &$imported) {
            foreach ($rows as $r) {
                $amt = number_format((float) $r['amount'], 2, '.', '');
                if (bccomp($amt, '0.00', 2) <= 0) continue;
                $dir = in_array($r['direction'], ['credit', 'debit'], true) ? $r['direction'] : 'credit';
                $imported[] = BankTransaction::create([
                    'company_id' => $companyId,
                    'bank_account_id' => $data['bank_account_id'],
                    'txn_date' => $r['txn_date'],
                    'narration' => substr((string) $r['narration'], 0, 255),
                    'amount' => $amt,
                    'direction' => $dir,
                    'bank_ref' => $r['bank_ref'] ?? null,
                    'match_status' => 'unmatched',
                ]);
            }
        });

        return response()->json(['data' => $imported], 201);
    }

    public function matchBankTransaction(Request $request): JsonResponse
    {
        $data = $request->validate([
            'bank_transaction_id' => ['required', 'uuid', 'exists:bank_transactions,id'],
            'journal_line_id' => ['required', 'uuid', 'exists:journal_lines,id'],
            'matched_amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $match = DB::transaction(function () use ($data, $request) {
            $txn = BankTransaction::lockForUpdate()->findOrFail($data['bank_transaction_id']);
            JournalLine::findOrFail($data['journal_line_id']);

            $amt = number_format((float) $data['matched_amount'], 2, '.', '');
            $alreadyMatched = number_format((float) BankMatch::where('bank_transaction_id', $txn->id)->sum('matched_amount'), 2, '.', '');
            $newTotal = bcadd($alreadyMatched, $amt, 2);

            if (bccomp($newTotal, (string) $txn->amount, 2) > 0) {
                throw ValidationException::withMessages(['matched_amount' => ['Matched amount exceeds bank transaction amount.']]);
            }

            $m = BankMatch::create([
                'bank_transaction_id' => $txn->id,
                'journal_line_id' => $data['journal_line_id'],
                'matched_amount' => $amt,
                'matched_by' => $request->user()->id,
                'matched_at' => now(),
            ]);

            $txn->update([
                'match_status' => bccomp($newTotal, (string) $txn->amount, 2) === 0 ? 'matched' : 'partially_matched',
            ]);

            return $m;
        });

        return response()->json(['data' => $match], 201);
    }

    // Ageing Reports (ACC-024)
    public function receivablesAgeing(Request $request): JsonResponse
    {
        $today = Carbon::now('Asia/Kolkata')->startOfDay();
        $invoices = $this->scopeCompany(Invoice::with(['customer:id,name', 'agent:id,trading_name']), $request->user())
            ->whereIn('status', ['posted', 'partially_paid', 'overdue'])
            ->get();

        $rows = [];
        foreach ($invoices as $inv) {
            $open = $this->settlementService->invoiceOpenBalance($inv);
            if (bccomp($open, '0.00', 2) <= 0) continue;

            $due = Carbon::parse($inv->due_date ?? $inv->invoice_date);
            $days = max(0, $due->diffInDays($today, false));
            $bucket = $days <= 30 ? '0-30' : ($days <= 60 ? '31-60' : ($days <= 90 ? '61-90' : '90+'));

            $rows[] = [
                'invoice_id' => $inv->id,
                'invoice_no' => $inv->invoice_no,
                'invoice_date' => $inv->invoice_date->toDateString(),
                'due_date' => $due->toDateString(),
                'party_name' => $inv->agent?->trading_name ?? $inv->customer?->name ?? '—',
                'party_type' => $inv->agent_id ? 'agent' : 'customer',
                'grand_total' => $inv->grand_total,
                'open_balance' => $open,
                'days_overdue' => $days,
                'bucket' => $bucket,
            ];
        }

        return response()->json(['data' => $rows]);
    }

    public function payablesAgeing(Request $request): JsonResponse
    {
        $today = Carbon::now('Asia/Kolkata')->startOfDay();
        $bills = $this->scopeCompany(PurchaseInvoice::with(['vendor:id,name']), $request->user())
            ->whereIn('status', ['posted', 'partially_paid'])
            ->get();

        $rows = [];
        foreach ($bills as $b) {
            $open = $this->settlementService->purchaseInvoiceOpenBalance($b);
            if (bccomp($open, '0.00', 2) <= 0) continue;

            $days = max(0, Carbon::parse($b->invoice_date)->diffInDays($today, false));
            $bucket = $days <= 30 ? '0-30' : ($days <= 60 ? '31-60' : ($days <= 90 ? '61-90' : '90+'));

            $rows[] = [
                'purchase_invoice_id' => $b->id,
                'supplier_invoice_no' => $b->supplier_invoice_no,
                'invoice_date' => $b->invoice_date->toDateString(),
                'vendor_name' => $b->vendor?->name ?? '—',
                'grand_total' => $b->grand_total,
                'open_balance' => $open,
                'days_overdue' => $days,
                'bucket' => $bucket,
            ];
        }

        return response()->json(['data' => $rows]);
    }
}
