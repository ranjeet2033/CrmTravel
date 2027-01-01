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
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SettlementController extends Controller
{
    public function __construct(
        private readonly SettlementService $settlementService,
        private readonly AuditService $auditService
    ) {}

    private function attachReceiptParties($receipts, string $companyId): array
    {
        return $this->attachPartyDetails($receipts, $companyId);
    }

    private function attachPartyDetails($records, string $companyId): array
    {
        $collection = collect($records);
        $customerIds = $collection->where('party_type', 'customer')->pluck('party_id')->filter()->unique()->values()->all();
        $agentIds = $collection->where('party_type', 'agent')->pluck('party_id')->filter()->unique()->values()->all();
        $vendorIds = $collection->where('party_type', 'vendor')->pluck('party_id')->filter()->unique()->values()->all();

        $customers = !empty($customerIds)
            ? Customer::withTrashed()->where('company_id', $companyId)->whereIn('id', $customerIds)->get(['id', 'name', 'customer_code', 'status', 'deleted_at'])->keyBy('id')
            : collect();
        $agents = !empty($agentIds)
            ? Agent::withTrashed()->where('company_id', $companyId)->whereIn('id', $agentIds)->get(['id', 'trading_name', 'legal_name', 'agent_code', 'status', 'deleted_at'])->keyBy('id')
            : collect();
        $vendors = !empty($vendorIds)
            ? \App\Models\Vendor::withTrashed()->where('company_id', $companyId)->whereIn('id', $vendorIds)->get(['id', 'name', 'vendor_code', 'status', 'deleted_at'])->keyBy('id')
            : collect();

        return $collection->map(function ($r) use ($customers, $agents, $vendors) {
            $arr = $r->toArray();
            if ($r->party_type === 'agent') {
                $ag = $agents->get($r->party_id);
                if ($ag) {
                    $arr['party_name'] = $ag->trading_name ?: $ag->legal_name;
                    $arr['party_code'] = $ag->agent_code;
                    $arr['party_archived'] = $ag->deleted_at !== null || in_array($ag->status, ['inactive', 'blocked'], true);
                    $arr['party_missing'] = false;
                } else {
                    $arr['party_name'] = null;
                    $arr['party_code'] = null;
                    $arr['party_archived'] = false;
                    $arr['party_missing'] = true;
                }
            } elseif ($r->party_type === 'vendor') {
                $vn = $vendors->get($r->party_id);
                if ($vn) {
                    $arr['party_name'] = $vn->name;
                    $arr['party_code'] = $vn->vendor_code;
                    $arr['party_archived'] = $vn->deleted_at !== null || $vn->status === 'inactive';
                    $arr['party_missing'] = false;
                } else {
                    $arr['party_name'] = null;
                    $arr['party_code'] = null;
                    $arr['party_archived'] = false;
                    $arr['party_missing'] = true;
                }
            } else {
                $cu = $customers->get($r->party_id);
                if ($cu) {
                    $arr['party_name'] = $cu->name;
                    $arr['party_code'] = $cu->customer_code;
                    $arr['party_archived'] = $cu->deleted_at !== null || $cu->status === 'inactive';
                    $arr['party_missing'] = false;
                } else {
                    $arr['party_name'] = null;
                    $arr['party_code'] = null;
                    $arr['party_archived'] = false;
                    $arr['party_missing'] = true;
                }
            }
            return $arr;
        })->values()->all();
    }

    // Receipts (ACC-020)
    public function receipts(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 25), 1), 100);
        $paginated = $this->scopeCompany(
            Receipt::with(['allocations.invoice:id,invoice_no,grand_total,booking_id,status', 'booking:id,booking_no,total,advance_received,balance']),
            $user
        )->orderByDesc('receipt_date')->orderByDesc('created_at')->paginate($perPage);

        $companyId = $user->company_id ?: Company::active()->id;

        return response()->json([
            'data' => $this->attachReceiptParties($paginated->items(), $companyId),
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
        if (!empty($data['booking_id'])) {
            $booking = Booking::findOrFail($data['booking_id']);
            $this->ensureSameTenant($booking, $request->user());
            $bkPartyType = $booking->agent_id ? 'agent' : 'customer';
            $bkPartyId = $booking->agent_id ?? $booking->customer_id;
            if ($bkPartyId && ($data['party_type'] !== $bkPartyType || $data['party_id'] !== $bkPartyId)) {
                throw ValidationException::withMessages([
                    'party_id' => ["Receipt party must match booking {$booking->booking_no}'s {$bkPartyType}."],
                ]);
            }
        }

        $receipt = $this->settlementService->createReceipt($data, $request->user());
        $receipt->loadMissing(['allocations.invoice:id,invoice_no,grand_total,booking_id,status', 'booking:id,booking_no,total,advance_received,balance']);
        $companyId = $request->user()->company_id ?: Company::active()->id;
        return response()->json(['data' => $this->attachReceiptParties([$receipt], $companyId)[0]], 201);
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
        $updated->loadMissing(['allocations.invoice:id,invoice_no,grand_total,booking_id,status', 'booking:id,booking_no,total,advance_received,balance']);
        $companyId = $request->user()->company_id ?: Company::active()->id;
        return response()->json(['data' => $this->attachReceiptParties([$updated], $companyId)[0]]);
    }

    public function unallocateReceipt(Request $request, Receipt $receipt): JsonResponse
    {
        $this->ensureSameTenant($receipt, $request->user());
        $data = $request->validate([
            'allocation_id' => ['required', 'uuid', 'exists:receipt_allocations,id'],
        ]);

        $updated = $this->settlementService->unallocateReceipt($receipt, $data['allocation_id'], $request->user());
        $updated->loadMissing(['allocations.invoice:id,invoice_no,grand_total,booking_id,status', 'booking:id,booking_no,total,advance_received,balance']);
        $companyId = $request->user()->company_id ?: Company::active()->id;
        return response()->json(['data' => $this->attachReceiptParties([$updated], $companyId)[0]]);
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
        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $notes = $this->scopeCompany(
            CreditDebitNote::with(['originalInvoice:id,invoice_no', 'originalPurchaseInvoice:id,supplier_invoice_no']),
            $request->user()
        )->orderByDesc('note_date')->get();

        return response()->json([
            'data' => $this->attachPartyDetails($notes, $companyId),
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
        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $refunds = $this->scopeCompany(Refund::with(['booking:id,booking_no']), $request->user())
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'data' => $this->attachPartyDetails($refunds, $companyId),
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
            'account_id' => ['nullable', 'uuid', Rule::exists('accounts', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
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
        $query = $this->scopeCompany(
            BankTransaction::with([
                'bankAccount:id,bank_name,account_number_last4',
                'matches.journalLine.journalEntry:id,voucher_no,voucher_date,status',
                'matches.journalLine.account:id,account_code,name',
            ]),
            $request->user()
        )->orderByDesc('txn_date')->orderByDesc('created_at');
        if ($request->filled('bank_account_id')) {
            $query->where('bank_account_id', $request->input('bank_account_id'));
        }
        $rows = $query->get()->map(function (BankTransaction $txn) {
            $arr = $txn->toArray();
            $matched = number_format((float) $txn->matches->sum('matched_amount'), 2, '.', '');
            $remaining = bcsub((string) $txn->amount, $matched, 2);
            if (bccomp($remaining, '0.00', 2) < 0) {
                $remaining = '0.00';
            }
            $arr['matched_total'] = $matched;
            $arr['remaining_amount'] = $remaining;
            return $arr;
        })->values();
        return response()->json(['data' => $rows]);
    }

    public function importBankTransactions(Request $request): JsonResponse
    {
        $data = $request->validate([
            'bank_account_id' => ['required', 'uuid', 'exists:bank_accounts,id'],
            'csv' => ['required_without:rows', 'string'],
            'rows' => ['required_without:csv', 'array'],
        ]);

        $bankAccount = BankAccount::findOrFail($data['bank_account_id']);
        $this->ensureSameTenant($bankAccount, $request->user());
        $companyId = $bankAccount->company_id;
        $imported = [];

        $usingRowsPayload = array_key_exists('rows', $data) && $data['rows'] !== null;
        $errorField = $usingRowsPayload ? 'rows' : 'csv';
        $rowErrors = [];
        $rows = [];

        if ($usingRowsPayload) {
            foreach (array_values($data['rows']) as $idx => $r) {
                $rowNo = $idx + 1;
                if (!is_array($r)) {
                    $rowErrors[] = "Row {$rowNo}: invalid row structure.";
                    continue;
                }
                foreach (['txn_date', 'narration', 'amount', 'direction', 'bank_ref'] as $field) {
                    if (isset($r[$field]) && !is_scalar($r[$field])) {
                        $rowErrors[] = "Row {$rowNo}: invalid {$field}.";
                        continue 2;
                    }
                }
                $rows[] = [
                    '_row_no' => $rowNo,
                    'txn_date' => $r['txn_date'] ?? '',
                    'narration' => $r['narration'] ?? '',
                    'amount' => $r['amount'] ?? '',
                    'direction' => $r['direction'] ?? '',
                    'bank_ref' => $r['bank_ref'] ?? null,
                ];
            }
        } elseif (!empty($data['csv'])) {
            $stream = fopen('php://temp', 'w+');
            $csv = preg_replace('/^\xEF\xBB\xBF/', '', $data['csv']);
            fwrite($stream, str_replace(["\r\n", "\r"], "\n", $csv));
            rewind($stream);
            $dataRowNo = 0;
            $firstNonEmptySeen = false;
            while (($cols = fgetcsv($stream, 0, ',', '"', '')) !== false) {
                if (count($cols) === 1 && trim((string) $cols[0]) === '') {
                    continue;
                }
                if (!$firstNonEmptySeen) {
                    $firstNonEmptySeen = true;
                    if (strtolower(trim((string) ($cols[0] ?? ''))) === 'txn_date') {
                        continue;
                    }
                }
                $dataRowNo++;
                if (count($cols) < 4) {
                    $rowErrors[] = "Row {$dataRowNo}: expected at least 4 columns (txn_date, narration, amount, direction).";
                    continue;
                }
                $rows[] = [
                    '_row_no' => $dataRowNo,
                    'txn_date' => trim((string) $cols[0]),
                    'narration' => trim((string) $cols[1]),
                    'amount' => trim((string) $cols[2]),
                    'direction' => strtolower(trim((string) $cols[3])),
                    'bank_ref' => isset($cols[4]) ? trim((string) $cols[4]) : null,
                ];
            }
            fclose($stream);
        }

        if (empty($rows) && empty($rowErrors)) {
            throw ValidationException::withMessages([$errorField => ['No valid statement rows found. Expected: YYYY-MM-DD, Narration, Amount, credit|debit, Ref']]);
        }

        $validatedRows = [];
        foreach ($rows as $r) {
            $rowNo = $r['_row_no'];
            $rawDate = trim((string) ($r['txn_date'] ?? ''));
            $txnDate = null;
            if ($rawDate === '') {
                $rowErrors[] = "Row {$rowNo}: txn_date is required and cannot be blank.";
            } elseif (!preg_match('/^(\d{4})-(\d{2})-(\d{2})$/D', $rawDate, $parts)
                || !checkdate((int) $parts[2], (int) $parts[3], (int) $parts[1])) {
                $rowErrors[] = "Row {$rowNo}: invalid txn_date '{$rawDate}' (expected YYYY-MM-DD).";
            } else {
                $txnDate = $rawDate;
            }

            $rawAmount = trim((string) ($r['amount'] ?? ''));
            $amt = null;
            if ($rawAmount === '' || !preg_match('/^-?\d+(?:\.\d+)?$/', $rawAmount)) {
                $rowErrors[] = "Row {$rowNo}: invalid amount '{$rawAmount}' (expected a positive decimal number).";
            } else {
                $amt = number_format((float) $rawAmount, 2, '.', '');
                if ((float) $amt >= 1_000_000_000_000) {
                    $rowErrors[] = "Row {$rowNo}: amount exceeds the statement limit.";
                } elseif (bccomp($amt, '0.00', 2) <= 0) {
                    $rowErrors[] = "Row {$rowNo}: amount must be greater than 0.00 (got '{$rawAmount}').";
                }
            }

            $dir = strtolower(trim((string) ($r['direction'] ?? '')));
            if (!in_array($dir, ['credit', 'debit'], true)) {
                $rowErrors[] = "Row {$rowNo}: direction must be 'credit' or 'debit' (got '{$dir}').";
            }

            if ($txnDate !== null && $amt !== null && in_array($dir, ['credit', 'debit'], true)) {
                $bankRef = isset($r['bank_ref']) && trim((string) $r['bank_ref']) !== '' ? trim((string) $r['bank_ref']) : null;
                if ($bankRef !== null && mb_strlen($bankRef) > 100) {
                    $rowErrors[] = "Row {$rowNo}: bank_ref exceeds 100 characters.";
                    continue;
                }
                $validatedRows[] = [
                    'txn_date' => $txnDate,
                    'narration' => mb_substr((string) ($r['narration'] ?? ''), 0, 255),
                    'amount' => $amt,
                    'direction' => $dir,
                    'bank_ref' => $bankRef,
                ];
            }
        }

        if (!empty($rowErrors)) {
            throw ValidationException::withMessages([$errorField => $rowErrors]);
        }

        $skippedDuplicates = 0;
        DB::transaction(function () use ($validatedRows, $bankAccount, $companyId, &$imported, &$skippedDuplicates) {
            foreach ($validatedRows as $r) {
                $bankRef = $r['bank_ref'];
                if ($bankRef !== null) {
                    $exists = BankTransaction::where('company_id', $companyId)
                        ->where('bank_account_id', $bankAccount->id)
                        ->whereDate('txn_date', $r['txn_date'])
                        ->where('amount', $r['amount'])
                        ->where('direction', $r['direction'])
                        ->where('bank_ref', $bankRef)
                        ->exists();
                    if ($exists) {
                        $skippedDuplicates++;
                        continue;
                    }
                }
                $imported[] = BankTransaction::create([
                    'company_id' => $companyId,
                    'bank_account_id' => $bankAccount->id,
                    'txn_date' => $r['txn_date'],
                    'narration' => $r['narration'],
                    'amount' => $r['amount'],
                    'direction' => $r['direction'],
                    'bank_ref' => $bankRef,
                    'match_status' => 'unmatched',
                ]);
            }
        });

        return response()->json([
            'data' => $imported,
            'meta' => [
                'imported_count' => count($imported),
                'skipped_duplicates' => $skippedDuplicates,
            ],
        ], empty($imported) ? 200 : 201);
    }

    public function matchBankTransaction(Request $request): JsonResponse
    {
        $data = $request->validate([
            'bank_transaction_id' => ['required', 'uuid', 'exists:bank_transactions,id'],
            'journal_line_id' => ['required', 'uuid', 'exists:journal_lines,id'],
            'matched_amount' => ['required', 'numeric', 'min:0.01'],
        ]);

        $txnCheck = BankTransaction::findOrFail($data['bank_transaction_id']);
        $this->ensureSameTenant($txnCheck, $request->user());

        $match = DB::transaction(function () use ($data, $request) {
            $txn = BankTransaction::lockForUpdate()->with('bankAccount')->findOrFail($data['bank_transaction_id']);
            $jl = JournalLine::lockForUpdate()->with('journalEntry')->findOrFail($data['journal_line_id']);

            if (!$jl->journalEntry || $jl->journalEntry->company_id !== $txn->company_id) {
                throw ValidationException::withMessages(['journal_line_id' => ['Journal line does not belong to this company.']]);
            }
            if ($jl->journalEntry->status !== 'posted') {
                throw ValidationException::withMessages(['journal_line_id' => ['Only posted journal lines can be matched.']]);
            }
            if ($txn->bankAccount && $txn->bankAccount->account_id && $jl->account_id !== $txn->bankAccount->account_id) {
                throw ValidationException::withMessages([
                    'journal_line_id' => ['Selected journal line belongs to a different GL account than this bank account.'],
                ]);
            }

            $amt = number_format((float) $data['matched_amount'], 2, '.', '');
            // Bank credit (deposit) corresponds to GL Debit on Cash/Bank; Bank debit (withdrawal) corresponds to GL Credit
            $expectedSide = $txn->direction === 'credit'
                ? number_format((float) $jl->debit, 2, '.', '')
                : number_format((float) $jl->credit, 2, '.', '');
            if (bccomp($expectedSide, '0.00', 2) <= 0) {
                $needed = $txn->direction === 'credit' ? 'Debit (deposit)' : 'Credit (withdrawal)';
                throw ValidationException::withMessages([
                    'journal_line_id' => ["Bank {$txn->direction} transaction must match a GL {$needed} line."],
                ]);
            }
            $jlAlreadyMatched = number_format((float) BankMatch::where('journal_line_id', $jl->id)->sum('matched_amount'), 2, '.', '');
            if (bccomp(bcadd($jlAlreadyMatched, $amt, 2), $expectedSide, 2) > 0) {
                throw ValidationException::withMessages([
                    'matched_amount' => ["Matched amount exceeds remaining unmatched GL line amount (₹" . bcsub($expectedSide, $jlAlreadyMatched, 2) . ")."],
                ]);
            }

            $alreadyMatched = number_format((float) BankMatch::where('bank_transaction_id', $txn->id)->sum('matched_amount'), 2, '.', '');
            $newTotal = bcadd($alreadyMatched, $amt, 2);

            if (bccomp($newTotal, (string) $txn->amount, 2) > 0) {
                throw ValidationException::withMessages(['matched_amount' => ['Matched amount exceeds remaining bank transaction amount.']]);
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

    public function unmatchBankTransaction(Request $request, BankMatch $match): JsonResponse
    {
        $txn = BankTransaction::findOrFail($match->bank_transaction_id);
        $this->ensureSameTenant($txn, $request->user());

        DB::transaction(function () use ($match, $txn) {
            $lockedTxn = BankTransaction::lockForUpdate()->findOrFail($txn->id);
            $match->delete();
            $remainingMatched = number_format((float) BankMatch::where('bank_transaction_id', $lockedTxn->id)->sum('matched_amount'), 2, '.', '');
            $status = bccomp($remainingMatched, '0.00', 2) <= 0
                ? 'unmatched'
                : (bccomp($remainingMatched, (string) $lockedTxn->amount, 2) === 0 ? 'matched' : 'partially_matched');
            $lockedTxn->update(['match_status' => $status]);
        });

        return response()->json(['data' => ['unmatched' => true]]);
    }

    // Ageing Reports (ACC-024)
    public function receivablesAgeing(Request $request): JsonResponse
    {
        $today = Carbon::now('Asia/Kolkata')->startOfDay();
        $invoices = $this->scopeCompany(
            Invoice::with([
                'customer' => fn ($q) => $q->withTrashed()->select(['id', 'name', 'deleted_at']),
                'agent' => fn ($q) => $q->withTrashed()->select(['id', 'trading_name', 'deleted_at']),
            ]),
            $request->user()
        )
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

    public function destroyReceipt(Request $request, Receipt $receipt): JsonResponse
    {
        $this->ensureSameTenant($receipt, $request->user());
        if ($receipt->allocations()->exists()) {
            throw ValidationException::withMessages([
                'receipt' => ['Unallocate this receipt from invoices before deleting.'],
            ]);
        }
        $before = $receipt->toArray();
        \Illuminate\Support\Facades\DB::transaction(function () use ($receipt, $request) {
            if ($receipt->journal_entry_id) {
                $entry = \App\Models\JournalEntry::find($receipt->journal_entry_id);
                if ($entry && $entry->status === 'posted') {
                    app(\App\Services\AccountingService::class)->reverse(
                        $entry,
                        $request->user(),
                        'Receipt ' . $receipt->receipt_no . ' deleted by admin'
                    );
                }
            }
            $receipt->delete();
        });
        $this->auditService->log('receipt.delete', 'receipt', $receipt->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }

    public function destroyPayment(Request $request, Payment $payment): JsonResponse
    {
        $this->ensureSameTenant($payment, $request->user());
        if ($payment->allocations()->exists()) {
            throw ValidationException::withMessages([
                'payment' => ['Unallocate this payment from bills before deleting.'],
            ]);
        }
        $before = $payment->toArray();
        \Illuminate\Support\Facades\DB::transaction(function () use ($payment, $request) {
            if ($payment->journal_entry_id) {
                $entry = \App\Models\JournalEntry::find($payment->journal_entry_id);
                if ($entry && $entry->status === 'posted') {
                    app(\App\Services\AccountingService::class)->reverse(
                        $entry,
                        $request->user(),
                        'Payment ' . $payment->payment_no . ' deleted by admin'
                    );
                }
            }
            $payment->delete();
        });
        $this->auditService->log('payment.delete', 'payment', $payment->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }
}
