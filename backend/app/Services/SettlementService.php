<?php

namespace App\Services;

use App\Models\Account;
use App\Models\Agent;
use App\Models\BankAccount;
use App\Models\Booking;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Payment;
use App\Models\PaymentAllocation;
use App\Models\PurchaseInvoice;
use App\Models\Receipt;
use App\Models\ReceiptAllocation;
use App\Models\Refund;
use App\Models\TaxCode;
use App\Models\TaxTransaction;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class SettlementService
{
    public function __construct(
        private readonly AccountingService $accountingService,
        private readonly GstService $gstService,
        private readonly NumberingService $numberingService,
        private readonly AuditService $auditService
    ) {}

    public function resolveSettlementGlAccountId(string $companyId, string $mode, ?string $bankAccountId): string
    {
        if ($mode === 'cash') {
            return Account::resolveCode($companyId, '1100')->id;
        }
        if ($bankAccountId) {
            $ba = BankAccount::find($bankAccountId);
            if ($ba && $ba->account_id) {
                return $ba->account_id;
            }
        }
        return Account::resolveCode($companyId, '1200')->id;
    }

    public function invoiceOpenBalance(Invoice $invoice): string
    {
        $allocated = (string) ReceiptAllocation::where('invoice_id', $invoice->id)->sum('allocated_amount');
        $credited = (string) CreditDebitNote::where('original_invoice_id', $invoice->id)
            ->where('note_type', 'credit_note')
            ->sum('total');

        $settled = bcadd(number_format((float) $allocated, 2, '.', ''), number_format((float) $credited, 2, '.', ''), 2);
        $open = bcsub((string) $invoice->grand_total, $settled, 2);
        return bccomp($open, '0.00', 2) > 0 ? $open : '0.00';
    }

    public function purchaseInvoiceOpenBalance(PurchaseInvoice $pi): string
    {
        $allocated = (string) PaymentAllocation::where('purchase_invoice_id', $pi->id)->sum('allocated_amount');
        $debited = (string) CreditDebitNote::where('original_purchase_invoice_id', $pi->id)
            ->where('note_type', 'debit_note')
            ->sum('total');

        $settled = bcadd(number_format((float) $allocated, 2, '.', ''), number_format((float) $debited, 2, '.', ''), 2);
        $open = bcsub((string) $pi->grand_total, $settled, 2);
        return bccomp($open, '0.00', 2) > 0 ? $open : '0.00';
    }

    public function refreshInvoiceStatus(Invoice $invoice): void
    {
        if ($invoice->status === 'draft') {
            return;
        }
        $credited = (string) CreditDebitNote::where('original_invoice_id', $invoice->id)
            ->where('note_type', 'credit_note')
            ->sum('total');
        if (bccomp(number_format((float) $credited, 2, '.', ''), (string) $invoice->grand_total, 2) >= 0) {
            $invoice->update(['status' => 'credited']);
            return;
        }

        $open = $this->invoiceOpenBalance($invoice);
        $allocated = (string) ReceiptAllocation::where('invoice_id', $invoice->id)->sum('allocated_amount');

        if (bccomp($open, '0.00', 2) <= 0) {
            $invoice->update(['status' => 'paid']);
        } elseif (bccomp(number_format((float) $allocated, 2, '.', ''), '0.00', 2) > 0) {
            $invoice->update(['status' => 'partially_paid']);
        } else {
            $invoice->update(['status' => 'posted']);
        }
    }

    public function bookingFinancialSummary(Booking $booking): array
    {
        $bookingTotal = number_format((float) $booking->total, 2, '.', '');

        $nonDraftInvoices = Invoice::where('booking_id', $booking->id)
            ->where('status', '!=', 'draft')
            ->orderBy('invoice_date')
            ->orderBy('created_at')
            ->get();

        $draftInvoiced = number_format((float) Invoice::where('booking_id', $booking->id)
            ->where('status', 'draft')
            ->sum('grand_total'), 2, '.', '');

        $invoicedGross = '0.00';
        $creditedTotal = '0.00';
        $allocatedToBookingInvoices = '0.00';
        $invoiceOpenTotal = '0.00';
        $varianceSources = [];

        foreach ($nonDraftInvoices as $inv) {
            $invTotal = number_format((float) $inv->grand_total, 2, '.', '');
            $cnSum = number_format((float) CreditDebitNote::where('original_invoice_id', $inv->id)
                ->where('note_type', 'credit_note')
                ->sum('total'), 2, '.', '');
            $allocSum = number_format((float) ReceiptAllocation::where('invoice_id', $inv->id)->sum('allocated_amount'), 2, '.', '');
            $open = $this->invoiceOpenBalance($inv);

            if ($inv->invoice_type === 'credit_note') {
                $creditedTotal = bcadd($creditedTotal, $invTotal, 2);
            } else {
                $invoicedGross = bcadd($invoicedGross, $invTotal, 2);
                $creditedTotal = bcadd($creditedTotal, $cnSum, 2);
                $allocatedToBookingInvoices = bcadd($allocatedToBookingInvoices, $allocSum, 2);
                $invoiceOpenTotal = bcadd($invoiceOpenTotal, $open, 2);
            }

            $varianceSources[] = [
                'invoice_id' => $inv->id,
                'invoice_no' => $inv->invoice_no ?? 'DRAFT',
                'invoice_type' => $inv->invoice_type,
                'status' => $inv->status,
                'taxable_total' => number_format((float) $inv->taxable_total, 2, '.', ''),
                'tax_total' => number_format((float) $inv->tax_total, 2, '.', ''),
                'grand_total' => $invTotal,
                'allocated_amount' => $allocSum,
                'open_balance' => $open,
            ];
        }

        $invoicedNet = bcsub($invoicedGross, $creditedTotal, 2);
        if (bccomp($invoicedNet, '0.00', 2) < 0) {
            $invoicedNet = '0.00';
        }

        $receipts = Receipt::where('booking_id', $booking->id)->get(['id', 'amount', 'unallocated_amount']);
        $receivedTotal = '0.00';
        $unappliedTotal = '0.00';
        $allocatedFromBookingReceipts = '0.00';
        foreach ($receipts as $rc) {
            $amt = number_format((float) $rc->amount, 2, '.', '');
            $unapp = number_format((float) $rc->unallocated_amount, 2, '.', '');
            $receivedTotal = bcadd($receivedTotal, $amt, 2);
            $unappliedTotal = bcadd($unappliedTotal, $unapp, 2);
            $allocatedFromBookingReceipts = bcadd($allocatedFromBookingReceipts, bcsub($amt, $unapp, 2), 2);
        }

        // Variance between confirmed booking total and posted invoices (net of CN)
        $bookingVsInvoiceVariance = bccomp($invoicedNet, '0.00', 2) > 0
            ? bcsub($invoicedNet, $bookingTotal, 2)
            : '0.00';

        // Booking balance before clamping
        $bookingBalanceRaw = bcsub($bookingTotal, $receivedTotal, 2);
        $bookingBalance = bccomp($bookingBalanceRaw, '0.00', 2) > 0 ? $bookingBalanceRaw : '0.00';
        $receivedBeyondBooking = bccomp($receivedTotal, $bookingTotal, 2) > 0
            ? bcsub($receivedTotal, $bookingTotal, 2)
            : '0.00';

        // Avoid double-counting money already allocated to a revised/higher invoice as customer credit
        $allocatedTotal = bccomp($allocatedToBookingInvoices, $allocatedFromBookingReceipts, 2) >= 0
            ? $allocatedToBookingInvoices
            : $allocatedFromBookingReceipts;
        $settlementTarget = bccomp($invoicedNet, $bookingTotal, 2) > 0 ? $invoicedNet : $bookingTotal;
        $excessCreditBeyondTarget = bccomp($receivedTotal, $settlementTarget, 2) > 0
            ? bcsub($receivedTotal, $settlementTarget, 2)
            : '0.00';

        $status = 'awaiting_payment';
        $explanation = "Booking total is ₹{$bookingTotal}; received ₹{$receivedTotal}.";
        if (bccomp($bookingVsInvoiceVariance, '0.00', 2) > 0) {
            $status = 'over_invoiced';
            $invNos = collect($varianceSources)->pluck('invoice_no')->filter()->implode(', ');
            $explanation = "Invoiced ₹{$invoicedNet} exceeds booking ₹{$bookingTotal} by ₹{$bookingVsInvoiceVariance}"
                . ($invNos ? " ({$invNos})" : '')
                . ". Received ₹{$receivedTotal}, allocated ₹{$allocatedTotal}, genuinely unapplied credit ₹{$unappliedTotal}.";
        } elseif (bccomp($receivedBeyondBooking, '0.00', 2) > 0) {
            $status = 'over_received';
            $explanation = "Received ₹{$receivedTotal} exceeds booking ₹{$bookingTotal} by ₹{$receivedBeyondBooking}. Unapplied credit: ₹{$unappliedTotal}.";
        } elseif (bccomp($invoicedNet, '0.00', 2) > 0 && bccomp($invoiceOpenTotal, '0.00', 2) <= 0 && bccomp($unappliedTotal, '0.00', 2) <= 0) {
            $status = 'reconciled';
            $explanation = "Fully settled: Booking ₹{$bookingTotal}, Invoiced ₹{$invoicedNet}, Allocated ₹{$allocatedTotal}, Open ₹0.00, Unapplied ₹0.00.";
        } elseif (bccomp($unappliedTotal, '0.00', 2) > 0) {
            $status = 'unallocated_credit';
            $explanation = "₹{$unappliedTotal} received against this booking is genuinely unapplied and ready for invoice allocation.";
        } elseif (bccomp($receivedTotal, '0.00', 2) > 0) {
            $status = 'partial';
            $explanation = "Partially paid: Received ₹{$receivedTotal} of ₹{$settlementTarget}. Open balance: ₹"
                . (bccomp($invoicedNet, '0.00', 2) > 0 ? $invoiceOpenTotal : $bookingBalance) . '.';
        }

        return [
            'booking_total' => $bookingTotal,
            'invoiced_total' => $invoicedNet,
            'draft_invoiced_total' => $draftInvoiced,
            'received_total' => $receivedTotal,
            'allocated_total' => $allocatedTotal,
            'unapplied_total' => $unappliedTotal,
            'invoice_open_balance' => $invoiceOpenTotal,
            'booking_balance' => $bookingBalance,
            'booking_vs_invoice_variance' => $bookingVsInvoiceVariance,
            'received_beyond_booking' => $receivedBeyondBooking,
            'excess_credit_beyond_target' => $excessCreditBeyondTarget,
            'reconciliation_status' => $status,
            'explanation' => $explanation,
            'variance_sources' => $varianceSources,
        ];
    }

    public function refreshBookingFinancialStatus(Booking $booking): void
    {
        if ($booking->operations_status === 'cancelled') {
            return;
        }
        $receiptsSum = (string) Receipt::where('booking_id', $booking->id)->sum('amount');
        $advRec = number_format((float) $receiptsSum, 2, '.', '');
        $balance = bcsub((string) $booking->total, $advRec, 2);
        if (bccomp($balance, '0.00', 2) < 0) {
            $balance = '0.00';
        }

        $finStatus = 'awaiting_advance';
        if (bccomp($balance, '0.00', 2) <= 0 && bccomp((string) $booking->total, '0.00', 2) > 0) {
            $finStatus = 'fully_paid';
        } elseif (bccomp($advRec, '0.00', 2) > 0) {
            $finStatus = 'partially_paid';
        }

        $booking->update([
            'advance_received' => $advRec,
            'balance' => $balance,
            'financial_status' => $finStatus,
        ]);
    }

    public function agentExposure(string $agentId): string
    {
        $invoiced = number_format((float) Invoice::where('agent_id', $agentId)->where('status', '!=', 'draft')->sum('grand_total'), 2, '.', '');
        $refunded = number_format((float) Refund::where('party_type', 'agent')->where('party_id', $agentId)->where('status', 'approved')->sum('amount'), 2, '.', '');
        $received = number_format((float) Receipt::where('party_type', 'agent')->where('party_id', $agentId)->sum('amount'), 2, '.', '');
        $credited = number_format((float) CreditDebitNote::where('party_type', 'agent')->where('party_id', $agentId)->where('note_type', 'credit_note')->sum('total'), 2, '.', '');

        $debits = bcadd($invoiced, $refunded, 2);
        $credits = bcadd($received, $credited, 2);
        return bcsub($debits, $credits, 2);
    }

    public function createReceipt(array $data, User $user): Receipt
    {
        $company = !empty($user->company_id) ? Company::findOrFail($user->company_id) : Company::active();
        $amount = number_format((float) $data['amount'], 2, '.', '');
        if (bccomp($amount, '0.00', 2) <= 0) {
            throw ValidationException::withMessages(['amount' => ['Receipt amount must be greater than zero.']]);
        }

        return DB::transaction(function () use ($data, $user, $company, $amount) {
            $receiptNo = $this->numberingService->nextNumber($company->id, 'receipt');
            $glCashBankId = $this->resolveSettlementGlAccountId($company->id, $data['mode'], $data['bank_account_id'] ?? null);
            $arAcc = Account::resolveCode($company->id, '1300');

            $receipt = Receipt::create([
                'company_id' => $company->id,
                'receipt_no' => $receiptNo,
                'receipt_date' => $data['receipt_date'],
                'party_type' => $data['party_type'],
                'party_id' => $data['party_id'],
                'booking_id' => $data['booking_id'] ?? null,
                'amount' => $amount,
                'unallocated_amount' => $amount,
                'mode' => $data['mode'],
                'bank_account_id' => $data['bank_account_id'] ?? null,
                'gateway_ref' => $data['gateway_ref'] ?? null,
                'is_advance' => (bool) ($data['is_advance'] ?? false),
                'status' => 'posted',
                'created_by' => $user->id,
            ]);

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'receipt',
                'voucher_date' => $data['receipt_date'],
                'narration' => "Receipt {$receiptNo}",
                'source_type' => 'receipt',
                'source_id' => $receipt->id,
                'lines' => [
                    [
                        'account_id' => $glCashBankId,
                        'debit' => $amount,
                        'credit' => '0.00',
                        'booking_id' => $receipt->booking_id,
                    ],
                    [
                        'account_id' => $arAcc->id,
                        'debit' => '0.00',
                        'credit' => $amount,
                        'party_type' => $receipt->party_type,
                        'party_id' => $receipt->party_id,
                        'booking_id' => $receipt->booking_id,
                    ],
                ],
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);
            $receipt->update(['journal_entry_id' => $jePosted->id]);

            if (!empty($data['allocations'])) {
                $this->applyReceiptAllocations($receipt, $data['allocations'], $user);
            }

            if ($receipt->booking_id) {
                $booking = Booking::lockForUpdate()->find($receipt->booking_id);
                if ($booking) {
                    $this->refreshBookingFinancialStatus($booking);
                }
            }

            $this->auditService->log('receipt.create', 'receipt', $receipt->id, null, $receipt->fresh()->toArray());
            return $receipt->fresh(['allocations', 'booking']);
        });
    }

    public function applyReceiptAllocations(Receipt $receipt, array $allocations, User $user): Receipt
    {
        return DB::transaction(function () use ($receipt, $allocations, $user) {
            $lockedReceipt = Receipt::lockForUpdate()->findOrFail($receipt->id);

            foreach ($allocations as $item) {
                $allocAmt = number_format((float) $item['amount'], 2, '.', '');
                if (bccomp($allocAmt, '0.00', 2) <= 0) {
                    throw ValidationException::withMessages(['amount' => ['Allocation amount must be positive.']]);
                }

                if (bccomp($allocAmt, (string) $lockedReceipt->unallocated_amount, 2) > 0) {
                    throw ValidationException::withMessages([
                        'allocations' => ['Allocation exceeds unapplied receipt balance.'],
                    ]);
                }

                $invoice = Invoice::lockForUpdate()->findOrFail($item['invoice_id']);
                if ($invoice->status === 'draft') {
                    throw ValidationException::withMessages(['invoice_id' => ['Cannot allocate to a draft invoice.']]);
                }

                // Prevent cross-party receipt allocation
                $invPartyType = $invoice->agent_id ? 'agent' : 'customer';
                $invPartyId = $invoice->agent_id ?? $invoice->customer_id;
                if ($invPartyId && ($invPartyType !== $lockedReceipt->party_type || $invPartyId !== $lockedReceipt->party_id)) {
                    throw ValidationException::withMessages([
                        'invoice_id' => ["Receipt party ({$lockedReceipt->party_type}) does not match invoice {$invoice->invoice_no} party ({$invPartyType})."],
                    ]);
                }

                $open = $this->invoiceOpenBalance($invoice);
                if (bccomp($allocAmt, $open, 2) > 0) {
                    throw ValidationException::withMessages([
                        'allocations' => ["Allocation ({$allocAmt}) exceeds open invoice balance ({$open})."],
                    ]);
                }

                ReceiptAllocation::create([
                    'receipt_id' => $lockedReceipt->id,
                    'invoice_id' => $invoice->id,
                    'allocated_amount' => $allocAmt,
                    'allocated_by' => $user->id,
                    'allocated_at' => now(),
                ]);

                $lockedReceipt->update([
                    'unallocated_amount' => bcsub((string) $lockedReceipt->unallocated_amount, $allocAmt, 2),
                ]);

                $this->refreshInvoiceStatus($invoice);
                if ($invoice->booking_id) {
                    $invBooking = Booking::lockForUpdate()->find($invoice->booking_id);
                    if ($invBooking) {
                        $this->refreshBookingFinancialStatus($invBooking);
                    }
                }
            }

            if ($lockedReceipt->booking_id) {
                $rcBooking = Booking::lockForUpdate()->find($lockedReceipt->booking_id);
                if ($rcBooking) {
                    $this->refreshBookingFinancialStatus($rcBooking);
                }
            }

            $this->auditService->log('receipt.allocate', 'receipt', $lockedReceipt->id, null, ['allocations' => $allocations]);
            return $lockedReceipt->fresh('allocations');
        });
    }

    public function unallocateReceipt(Receipt $receipt, string $allocationId, User $user): Receipt
    {
        return DB::transaction(function () use ($receipt, $allocationId) {
            $lockedReceipt = Receipt::lockForUpdate()->findOrFail($receipt->id);
            $alloc = ReceiptAllocation::where('receipt_id', $lockedReceipt->id)->findOrFail($allocationId);
            $invoice = Invoice::lockForUpdate()->findOrFail($alloc->invoice_id);
            $amt = (string) $alloc->allocated_amount;

            $alloc->delete();
            $lockedReceipt->update([
                'unallocated_amount' => bcadd((string) $lockedReceipt->unallocated_amount, $amt, 2),
            ]);
            $this->refreshInvoiceStatus($invoice);
            if ($invoice->booking_id) {
                $invBooking = Booking::lockForUpdate()->find($invoice->booking_id);
                if ($invBooking) {
                    $this->refreshBookingFinancialStatus($invBooking);
                }
            }
            if ($lockedReceipt->booking_id && $lockedReceipt->booking_id !== $invoice->booking_id) {
                $rcBooking = Booking::lockForUpdate()->find($lockedReceipt->booking_id);
                if ($rcBooking) {
                    $this->refreshBookingFinancialStatus($rcBooking);
                }
            }

            $this->auditService->log('receipt.unallocate', 'receipt', $lockedReceipt->id, null, ['allocation_id' => $allocationId]);
            return $lockedReceipt->fresh('allocations');
        });
    }

    public function createPayment(array $data, User $user): Payment
    {
        $company = !empty($user->company_id) ? Company::findOrFail($user->company_id) : Company::active();
        $amount = number_format((float) $data['amount'], 2, '.', '');
        if (bccomp($amount, '0.00', 2) <= 0) {
            throw ValidationException::withMessages(['amount' => ['Payment amount must be greater than zero.']]);
        }

        $isApprovedAdvance = (bool) ($data['is_approved_advance'] ?? false);
        $allocations = $data['allocations'] ?? [];

        if (empty($allocations) && !$isApprovedAdvance) {
            throw ValidationException::withMessages([
                'allocations' => ['Vendor payment must link to a valid payable or be marked as an approved advance.'],
            ]);
        }
        if ($isApprovedAdvance && !$user->hasPermission('invoices', 'approve')) {
            throw new HttpException(403, 'Forbidden: approved vendor advance requires approval permission.');
        }

        return DB::transaction(function () use ($data, $user, $company, $amount, $isApprovedAdvance, $allocations) {
            $paymentNo = $this->numberingService->nextNumber($company->id, 'voucher');
            $glCashBankId = $this->resolveSettlementGlAccountId($company->id, $data['mode'], $data['bank_account_id'] ?? null);
            $apAcc = Account::resolveCode($company->id, '2100');

            $payment = Payment::create([
                'company_id' => $company->id,
                'payment_no' => $paymentNo,
                'payment_date' => $data['payment_date'],
                'vendor_id' => $data['vendor_id'],
                'booking_id' => $data['booking_id'] ?? null,
                'amount' => $amount,
                'unallocated_amount' => $amount,
                'mode' => $data['mode'],
                'bank_account_id' => $data['bank_account_id'] ?? null,
                'reference' => $data['reference'] ?? null,
                'is_approved_advance' => $isApprovedAdvance,
                'approved_by' => $isApprovedAdvance ? $user->id : null,
                'status' => 'posted',
                'created_by' => $user->id,
            ]);

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'payment',
                'voucher_date' => $data['payment_date'],
                'narration' => "Vendor Payment {$paymentNo}",
                'source_type' => 'payment',
                'source_id' => $payment->id,
                'lines' => [
                    [
                        'account_id' => $apAcc->id,
                        'debit' => $amount,
                        'credit' => '0.00',
                        'party_type' => 'vendor',
                        'party_id' => $payment->vendor_id,
                        'booking_id' => $payment->booking_id,
                    ],
                    [
                        'account_id' => $glCashBankId,
                        'debit' => '0.00',
                        'credit' => $amount,
                        'booking_id' => $payment->booking_id,
                    ],
                ],
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);
            $payment->update(['journal_entry_id' => $jePosted->id]);

            if (!empty($allocations)) {
                $this->applyPaymentAllocations($payment, $allocations, $user);
            }

            $this->auditService->log('payment.create', 'payment', $payment->id, null, $payment->fresh()->toArray());
            return $payment->fresh(['allocations', 'vendor']);
        });
    }

    public function applyPaymentAllocations(Payment $payment, array $allocations, User $user): Payment
    {
        return DB::transaction(function () use ($payment, $allocations, $user) {
            $locked = Payment::lockForUpdate()->findOrFail($payment->id);
            foreach ($allocations as $item) {
                $allocAmt = number_format((float) $item['amount'], 2, '.', '');
                if (bccomp($allocAmt, '0.00', 2) <= 0 || bccomp($allocAmt, (string) $locked->unallocated_amount, 2) > 0) {
                    throw ValidationException::withMessages(['allocations' => ['Payment allocation exceeds unallocated payment amount.']]);
                }

                $pi = PurchaseInvoice::lockForUpdate()->findOrFail($item['purchase_invoice_id']);
                if ($pi->status !== 'posted' && $pi->status !== 'partially_paid') {
                    throw ValidationException::withMessages(['purchase_invoice_id' => ['Purchase invoice must be posted before payment allocation.']]);
                }
                $open = $this->purchaseInvoiceOpenBalance($pi);
                if (bccomp($allocAmt, $open, 2) > 0) {
                    throw ValidationException::withMessages(['allocations' => ["Allocation ({$allocAmt}) exceeds payable balance ({$open})."]]);
                }

                PaymentAllocation::create([
                    'payment_id' => $locked->id,
                    'purchase_invoice_id' => $pi->id,
                    'allocated_amount' => $allocAmt,
                    'allocated_by' => $user->id,
                    'allocated_at' => now(),
                ]);

                $locked->update([
                    'unallocated_amount' => bcsub((string) $locked->unallocated_amount, $allocAmt, 2),
                ]);

                $newOpen = $this->purchaseInvoiceOpenBalance($pi);
                $pi->update(['status' => bccomp($newOpen, '0.00', 2) <= 0 ? 'paid' : 'partially_paid']);
            }

            return $locked->fresh('allocations');
        });
    }

    public function createCreditNote(array $data, User $user): CreditDebitNote
    {
        $company = !empty($user->company_id) ? Company::findOrFail($user->company_id) : Company::active();
        $companyState = $company->state_code ?? '27';

        return DB::transaction(function () use ($data, $user, $company, $companyState) {
            $orig = Invoice::with('items')->lockForUpdate()->findOrFail($data['original_invoice_id']);
            if ($orig->status === 'draft') {
                throw ValidationException::withMessages(['original_invoice_id' => ['Credit note requires a posted original invoice.']]);
            }

            $taxCodeId = $data['tax_code_id'] ?? $orig->items->first()?->tax_code_id;
            $tc = TaxCode::findOrFail($taxCodeId);
            $taxable = number_format((float) $data['taxable_value'], 2, '.', '');
            $comp = $this->gstService->computeComponents($tc, $companyState, $orig->place_of_supply, $taxable);

            $alreadyCredited = number_format((float) CreditDebitNote::where('original_invoice_id', $orig->id)->where('note_type', 'credit_note')->sum('total'), 2, '.', '');
            $remaining = bcsub((string) $orig->grand_total, $alreadyCredited, 2);
            if (bccomp($comp['line_total'], $remaining, 2) > 0) {
                throw ValidationException::withMessages(['taxable_value' => ['Credit note total exceeds remaining invoice amount.']]);
            }

            $noteNo = $this->numberingService->nextNumber($company->id, 'voucher');
            $partyType = $orig->agent_id ? 'agent' : 'customer';
            $partyId = $orig->agent_id ?? $orig->customer_id;

            $note = CreditDebitNote::create([
                'company_id' => $company->id,
                'note_no' => $noteNo,
                'note_type' => 'credit_note',
                'note_date' => $data['note_date'],
                'party_type' => $partyType,
                'party_id' => $partyId,
                'original_invoice_id' => $orig->id,
                'reason' => $data['reason'],
                'tax_code_id' => $tc->id,
                'taxable_value' => $taxable,
                'tax_amount' => $comp['tax_total'],
                'cgst' => $comp['cgst'],
                'sgst' => $comp['sgst'],
                'igst' => $comp['igst'],
                'total' => $comp['line_total'],
                'status' => 'posted',
                'created_by' => $user->id,
            ]);

            TaxTransaction::create([
                'company_id' => $company->id,
                'source_type' => 'credit_note',
                'source_id' => $note->id,
                'tax_code_id' => $tc->id,
                'taxable_value' => $taxable,
                'cgst' => $comp['cgst'],
                'sgst' => $comp['sgst'],
                'igst' => $comp['igst'],
                'cess' => '0.00',
                'itc_eligible' => false,
                'reversal_amount' => $comp['tax_total'],
            ]);

            $arAcc = Account::resolveCode($company->id, '1300');
            $salesAcc = Account::resolveCode($company->id, '4100');
            $cgstAcc = Account::resolveCode($company->id, '2300');
            $sgstAcc = Account::resolveCode($company->id, '2310');
            $igstAcc = Account::resolveCode($company->id, '2320');

            $lines = [
                ['account_id' => $salesAcc->id, 'debit' => $taxable, 'credit' => '0.00', 'booking_id' => $orig->booking_id],
            ];
            if (bccomp($comp['cgst'], '0.00', 2) > 0) $lines[] = ['account_id' => $cgstAcc->id, 'debit' => $comp['cgst'], 'credit' => '0.00'];
            if (bccomp($comp['sgst'], '0.00', 2) > 0) $lines[] = ['account_id' => $sgstAcc->id, 'debit' => $comp['sgst'], 'credit' => '0.00'];
            if (bccomp($comp['igst'], '0.00', 2) > 0) $lines[] = ['account_id' => $igstAcc->id, 'debit' => $comp['igst'], 'credit' => '0.00'];
            $lines[] = [
                'account_id' => $arAcc->id,
                'debit' => '0.00',
                'credit' => $comp['line_total'],
                'party_type' => $partyType,
                'party_id' => $partyId,
                'booking_id' => $orig->booking_id,
            ];

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'credit-note',
                'voucher_date' => $data['note_date'],
                'narration' => "Credit Note {$noteNo} against {$orig->invoice_no}",
                'source_type' => 'credit_note',
                'source_id' => $note->id,
                'lines' => $lines,
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);
            $note->update(['journal_entry_id' => $jePosted->id]);

            $this->refreshInvoiceStatus($orig);
            $this->auditService->log('credit_note.create', 'credit_debit_note', $note->id, null, $note->fresh()->toArray());
            return $note->fresh();
        });
    }

    public function createDebitNote(array $data, User $user): CreditDebitNote
    {
        $company = !empty($user->company_id) ? Company::findOrFail($user->company_id) : Company::active();
        $companyState = $company->state_code ?? '27';

        return DB::transaction(function () use ($data, $user, $company, $companyState) {
            $origPi = PurchaseInvoice::with('items')->lockForUpdate()->findOrFail($data['original_purchase_invoice_id']);
            if ($origPi->status === 'draft') {
                throw ValidationException::withMessages(['original_purchase_invoice_id' => ['Debit note requires a posted purchase invoice.']]);
            }

            $taxCodeId = $data['tax_code_id'] ?? $origPi->items->first()?->tax_code_id;
            $tc = TaxCode::findOrFail($taxCodeId);
            $taxable = number_format((float) $data['taxable_value'], 2, '.', '');
            $comp = $this->gstService->computeComponents($tc, $companyState, $companyState, $taxable);
            $noteNo = $this->numberingService->nextNumber($company->id, 'voucher');

            $note = CreditDebitNote::create([
                'company_id' => $company->id,
                'note_no' => $noteNo,
                'note_type' => 'debit_note',
                'note_date' => $data['note_date'],
                'party_type' => 'vendor',
                'party_id' => $origPi->vendor_id,
                'original_purchase_invoice_id' => $origPi->id,
                'reason' => $data['reason'],
                'tax_code_id' => $tc->id,
                'taxable_value' => $taxable,
                'tax_amount' => $comp['tax_total'],
                'cgst' => $comp['cgst'],
                'sgst' => $comp['sgst'],
                'igst' => $comp['igst'],
                'total' => $comp['line_total'],
                'status' => 'posted',
                'created_by' => $user->id,
            ]);

            $apAcc = Account::resolveCode($company->id, '2100');
            $costAcc = Account::resolveCode($company->id, '5100');
            $lines = [
                ['account_id' => $apAcc->id, 'debit' => $comp['line_total'], 'credit' => '0.00', 'party_type' => 'vendor', 'party_id' => $origPi->vendor_id],
                ['account_id' => $costAcc->id, 'debit' => '0.00', 'credit' => $comp['line_total']],
            ];

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'debit-note',
                'voucher_date' => $data['note_date'],
                'narration' => "Debit Note {$noteNo} against {$origPi->supplier_invoice_no}",
                'source_type' => 'debit_note',
                'source_id' => $note->id,
                'lines' => $lines,
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);
            $note->update(['journal_entry_id' => $jePosted->id]);

            $this->auditService->log('debit_note.create', 'credit_debit_note', $note->id, null, $note->fresh()->toArray());
            return $note->fresh();
        });
    }

    public function approveRefund(Refund $refund, bool $approve, User $user): Refund
    {
        if ($refund->status !== 'pending') {
            throw new HttpException(400, 'Refund already processed.');
        }
        if ($refund->requested_by === $user->id) {
            throw new HttpException(403, 'Maker-checker: refund approver must differ from requester.');
        }

        return DB::transaction(function () use ($refund, $approve, $user) {
            $locked = Refund::lockForUpdate()->findOrFail($refund->id);
            if (!$approve) {
                $locked->update([
                    'status' => 'rejected',
                    'approved_by' => $user->id,
                    'approved_at' => now(),
                ]);
                $this->auditService->log('refund.reject', 'refund', $locked->id);
                return $locked->fresh();
            }

            $arAcc = Account::resolveCode($locked->company_id, '1300');
            $glCashBankId = $this->resolveSettlementGlAccountId($locked->company_id, $locked->mode, $locked->bank_account_id);

            $jeDraft = $this->accountingService->createDraft([
                'voucher_type' => 'payment',
                'voucher_date' => now('Asia/Kolkata')->toDateString(),
                'narration' => "Refund for booking {$locked->booking_id}",
                'source_type' => 'refund',
                'source_id' => $locked->id,
                'lines' => [
                    [
                        'account_id' => $arAcc->id,
                        'debit' => (string) $locked->amount,
                        'credit' => '0.00',
                        'party_type' => $locked->party_type,
                        'party_id' => $locked->party_id,
                        'booking_id' => $locked->booking_id,
                    ],
                    [
                        'account_id' => $glCashBankId,
                        'debit' => '0.00',
                        'credit' => (string) $locked->amount,
                        'booking_id' => $locked->booking_id,
                    ],
                ],
            ], $user);

            $jePosted = $this->accountingService->post($jeDraft, $user, true);

            $locked->update([
                'status' => 'approved',
                'approved_by' => $user->id,
                'approved_at' => now(),
                'journal_entry_id' => $jePosted->id,
            ]);

            $booking = Booking::lockForUpdate()->find($locked->booking_id);
            if ($booking && $booking->financial_status === 'refund_due') {
                $booking->update(['financial_status' => 'refunded']);
            }

            $this->auditService->log('refund.approve', 'refund', $locked->id, null, ['journal_entry_id' => $jePosted->id]);
            return $locked->fresh();
        });
    }
}
