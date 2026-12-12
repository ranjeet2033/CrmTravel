import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  Landmark,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  AgeingRow,
  BankAccountRecord,
  BankTransactionRecord,
  CreditDebitNoteRecord,
  PaymentRecord,
  ReceiptRecord,
  RefundRecord,
  useApproveRefundMutation,
  useBankAccountsQuery,
  useBankTransactionsQuery,
  useCreateBankAccountMutation,
  useCreateCreditNoteMutation,
  useCreatePaymentMutation,
  useCreateReceiptMutation,
  useCreditDebitNotesQuery,
  useImportBankTransactionsMutation,
  usePayablesAgeingQuery,
  usePaymentsQuery,
  useReceiptsQuery,
  useReceivablesAgeingQuery,
  useRefundsQuery,
  useUnallocateReceiptMutation,
} from '../../api/useStep12Api';
import { useInvoicesQuery, usePurchaseInvoicesQuery } from '../../api/useStep11Api';
import { useAgentsQuery, useCustomersQuery } from '../../api/useStep3Api';
import { useVendorsQuery } from '../../api/useStep4Api';
import { useBookingsQuery } from '../../api/useStep8Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

type SettleTab = 'receipts' | 'payments' | 'notes_refunds' | 'bank_recon' | 'ageing';

export default function SettlementView() {
  const { theme, can, user, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<SettleTab>('receipts');

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';

  // Queries
  const { data: receiptsRes, isLoading: loadingReceipts } = useReceiptsQuery();
  const { data: paymentsRes, isLoading: loadingPayments } = usePaymentsQuery();
  const { data: notesRes } = useCreditDebitNotesQuery();
  const { data: refundsRes } = useRefundsQuery();
  const { data: bankAccRes } = useBankAccountsQuery();
  const { data: bankTxnRes } = useBankTransactionsQuery();
  const { data: recAgeRes, isLoading: loadingRecAge } = useReceivablesAgeingQuery();
  const { data: payAgeRes, isLoading: loadingPayAge } = usePayablesAgeingQuery();

  const { data: invoicesRes } = useInvoicesQuery();
  const { data: purchaseRes } = usePurchaseInvoicesQuery();
  const { data: customersRes } = useCustomersQuery({ page_size: 100 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 100 });
  const { data: vendorsRes } = useVendorsQuery({ page_size: 100 });
  const { data: bookingsRes } = useBookingsQuery({ page_size: 100 });

  const receipts = receiptsRes?.data || [];
  const payments = paymentsRes?.data || [];
  const notes = notesRes?.data || [];
  const refunds = refundsRes?.data || [];
  const bankAccounts = bankAccRes?.data || [];
  const bankTxns = bankTxnRes?.data || [];
  const recAgeing = recAgeRes?.data || [];
  const payAgeing = payAgeRes?.data || [];

  const postedInvoices = (invoicesRes?.data || []).filter((i) => i.status !== 'draft' && i.status !== 'credited');
  const postedBills = (purchaseRes?.data || []).filter((p) => p.status === 'posted' || p.status === 'partially_paid');
  const customers = customersRes?.data || [];
  const agents = agentsRes?.data || [];
  const vendors = vendorsRes?.data || [];
  const bookings = bookingsRes?.data || [];

  // Mutations
  const createReceiptMut = useCreateReceiptMutation();
  const unallocateMut = useUnallocateReceiptMutation();
  const createPaymentMut = useCreatePaymentMutation();
  const createCnMut = useCreateCreditNoteMutation();
  const approveRefundMut = useApproveRefundMutation('approve');
  const rejectRefundMut = useApproveRefundMutation('reject');
  const createBankAccMut = useCreateBankAccountMutation();
  const importBankMut = useImportBankTransactionsMutation();

  // Receipt Form
  const [rcDate, setRcDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rcPartyType, setRcPartyType] = useState<'customer' | 'agent'>('customer');
  const [rcPartyId, setRcPartyId] = useState('');
  const [rcBookingId, setRcBookingId] = useState('');
  const [rcAmount, setRcAmount] = useState('5000.00');
  const [rcMode, setRcMode] = useState('bank_transfer');
  const [rcBankId, setRcBankId] = useState('');
  const [rcAllocInvId, setRcAllocInvId] = useState('');
  const [rcAllocAmt, setRcAllocAmt] = useState('');

  const overAllocated =
    rcAllocInvId && rcAllocAmt && Number(rcAllocAmt) > Number(rcAmount);

  // Payment Form
  const [pmDate, setPmDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pmVendorId, setPmVendorId] = useState('');
  const [pmAmount, setPmAmount] = useState('2500.00');
  const [pmMode, setPmMode] = useState('bank_transfer');
  const [pmBillId, setPmBillId] = useState('');
  const [pmIsAdv, setPmIsAdv] = useState(false);

  // Credit Note Form
  const [cnInvId, setCnInvId] = useState('');
  const [cnDate, setCnDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cnTaxable, setCnTaxable] = useState('1000.00');
  const [cnReason, setCnReason] = useState('Partial tour cancellation adjustment');

  // Bank Account & CSV Form
  const [baName, setBaName] = useState('HDFC Bank');
  const [baAccName, setBaAccName] = useState('JUST Tours Operating A/c');
  const [baAccNo, setBaAccNo] = useState('');
  const [baIfsc, setBaIfsc] = useState('HDFC0000123');
  const [baOpenBal, setBaOpenBal] = useState('0.00');
  const [csvBankId, setCsvBankId] = useState('');
  const [csvText, setCsvText] = useState('txn_date,narration,amount,direction,bank_ref\n2026-07-10,NEFT Customer Receipt,5000.00,credit,UTR123456');

  const handleCreateReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (overAllocated) {
      addToast('error', 'Allocated amount cannot exceed receipt amount');
      return;
    }
    try {
      await createReceiptMut.mutateAsync({
        receipt_date: rcDate,
        party_type: rcPartyType,
        party_id: rcPartyId,
        booking_id: rcBookingId || null,
        amount: rcAmount,
        mode: rcMode,
        bank_account_id: rcBankId || null,
        is_advance: !rcAllocInvId,
        allocations: rcAllocInvId && rcAllocAmt ? [{ invoice_id: rcAllocInvId, amount: rcAllocAmt }] : undefined,
      });
      setRcAllocAmt('');
      addToast('success', 'Receipt posted to GL & party ledger');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to post receipt');
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPaymentMut.mutateAsync({
        payment_date: pmDate,
        vendor_id: pmVendorId,
        amount: pmAmount,
        mode: pmMode,
        is_approved_advance: pmIsAdv,
        allocations: pmBillId ? [{ purchase_invoice_id: pmBillId, amount: pmAmount }] : undefined,
      });
      addToast('success', 'Vendor payment posted');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Failed to post vendor payment');
    }
  };

  const receiptCols: ColumnDef<ReceiptRecord>[] = [
    { key: 'receipt_no', header: 'Receipt #', render: (r) => <span className="font-mono text-xs">{r.receipt_no}</span> },
    { key: 'receipt_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.receipt_date)}</span> },
    { key: 'party_type', header: 'Party', render: (r) => <span className="capitalize text-xs">{r.party_type}</span> },
    { key: 'mode', header: 'Mode', render: (r) => <span className="uppercase text-xs">{r.mode}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
    { key: 'unallocated_amount', header: 'Unapplied', render: (r) => <MoneyText amount={r.unallocated_amount} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'allocations',
      header: 'Allocations',
      render: (r) => (
        <div className="space-y-1">
          {r.allocations.map((a) => (
            <div key={a.id} className="text-xs flex items-center gap-2">
              <span className="font-mono">{a.invoice?.invoice_no || 'INV'}</span>
              <MoneyText amount={a.allocated_amount} />
              <button
                type="button"
                onClick={() => unallocateMut.mutate({ receiptId: r.id, allocationId: a.id })}
                className="text-rose-400 hover:underline"
              >
                Unallocate
              </button>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const paymentCols: ColumnDef<PaymentRecord>[] = [
    { key: 'payment_no', header: 'Payment #', render: (r) => <span className="font-mono text-xs">{r.payment_no}</span> },
    { key: 'payment_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.payment_date)}</span> },
    { key: 'vendor', header: 'Vendor', render: (r) => <span>{r.vendor?.name || r.vendor_id}</span> },
    { key: 'mode', header: 'Mode', render: (r) => <span className="uppercase text-xs">{r.mode}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const noteCols: ColumnDef<CreditDebitNoteRecord>[] = [
    { key: 'note_no', header: 'Note #', render: (r) => <span className="font-mono text-xs">{r.note_no}</span> },
    { key: 'note_type', header: 'Type', render: (r) => <StatusBadge status={r.note_type} /> },
    { key: 'note_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.note_date)}</span> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
    { key: 'total', header: 'Total', render: (r) => <MoneyText amount={r.total} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const refundCols: ColumnDef<RefundRecord>[] = [
    { key: 'booking', header: 'Booking #', render: (r) => <span className="font-mono text-xs">{r.booking?.booking_no || r.booking_id}</span> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Maker-Checker',
      render: (r) =>
        r.status === 'pending' && can('invoices', 'approve') && r.requested_by !== user?.id ? (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={async () => {
                await approveRefundMut.mutateAsync(r.id);
                addToast('success', 'Refund approved & posted');
              }}
              className="px-2 py-1 text-xs rounded bg-emerald-600 text-white inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" /> Approve
            </button>
            <button
              type="button"
              onClick={async () => {
                await rejectRefundMut.mutateAsync(r.id);
                addToast('info', 'Refund rejected');
              }}
              className="px-2 py-1 text-xs rounded bg-rose-600/20 text-rose-400 inline-flex items-center gap-1"
            >
              <XCircle className="w-3 h-3" /> Reject
            </button>
          </div>
        ) : null,
    },
  ];

  const bankAccCols: ColumnDef<BankAccountRecord>[] = [
    { key: 'bank_name', header: 'Bank', render: (r) => <span className="font-medium">{r.bank_name}</span> },
    { key: 'account_name', header: 'Account Name', render: (r) => <span>{r.account_name}</span> },
    { key: 'masked_account_number', header: 'Account #', render: (r) => <span className="font-mono text-xs">{r.masked_account_number}</span> },
    { key: 'ifsc', header: 'IFSC', render: (r) => <span className="font-mono text-xs">{r.ifsc}</span> },
    { key: 'opening_balance', header: 'Opening Balance', render: (r) => <MoneyText amount={r.opening_balance} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const bankTxnCols: ColumnDef<BankTransactionRecord>[] = [
    { key: 'txn_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.txn_date)}</span> },
    { key: 'narration', header: 'Narration', render: (r) => <span className="text-xs">{r.narration}</span> },
    { key: 'direction', header: 'Dr/Cr', render: (r) => <span className="uppercase text-xs">{r.direction}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
    { key: 'bank_ref', header: 'Ref', render: (r) => <span className="font-mono text-xs">{r.bank_ref || '—'}</span> },
    { key: 'match_status', header: 'Match', render: (r) => <StatusBadge status={r.match_status} /> },
  ];

  const ageingCols: ColumnDef<AgeingRow>[] = [
    { key: 'ref', header: 'Invoice / Bill #', render: (r) => <span className="font-mono text-xs">{r.invoice_no || r.supplier_invoice_no || '—'}</span> },
    { key: 'party', header: 'Party', render: (r) => <span>{r.party_name || r.vendor_name || '—'}</span> },
    { key: 'invoice_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.invoice_date)}</span> },
    { key: 'grand_total', header: 'Total', render: (r) => <MoneyText amount={r.grand_total} /> },
    { key: 'open_balance', header: 'Open Balance', render: (r) => <MoneyText amount={r.open_balance} className="font-semibold" /> },
    { key: 'bucket', header: 'Ageing Bucket', render: (r) => <StatusBadge status={r.bucket} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settlement & Reconciliation</h1>
          <p className="text-sm text-slate-400">
            ACC-020 Receipts · ACC-021 Vendor Payments · ACC-022 Notes & Refunds · ACC-023 Bank Recon · ACC-024 Ageing
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'receipts', label: 'Receipts', icon: ArrowDownLeft },
            { id: 'payments', label: 'Vendor Payments', icon: ArrowUpRight },
            { id: 'notes_refunds', label: 'Notes & Refunds', icon: RotateCcw },
            { id: 'bank_recon', label: 'Bank Recon', icon: Landmark },
            { id: 'ageing', label: 'Ageing Reports', icon: Clock },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as SettleTab)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'receipts' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateReceipt} className={cardClass}>
            <h2 className="text-base font-semibold mb-4">Record Customer / Agent Receipt (ACC-020)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Party Type</label>
                <select value={rcPartyType} onChange={(e) => { setRcPartyType(e.target.value as 'customer' | 'agent'); setRcPartyId(''); }} className={inputClass}>
                  <option value="customer">B2C Customer</option>
                  <option value="agent">B2B Agent</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Party</label>
                <select value={rcPartyId} onChange={(e) => setRcPartyId(e.target.value)} className={inputClass} required>
                  <option value="">— Select —</option>
                  {(rcPartyType === 'customer'
                    ? customers.map((c) => ({ id: c.id, label: c.name }))
                    : agents.map((a) => ({ id: a.id, label: a.trading_name }))
                  ).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Booking (Optional)</label>
                <select value={rcBookingId} onChange={(e) => setRcBookingId(e.target.value)} className={inputClass}>
                  <option value="">— Unlinked / On-Account —</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.booking_no}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Receipt Date</label>
                <input type="date" value={rcDate} onChange={(e) => setRcDate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Amount (INR)</label>
                <input type="number" step="0.01" min="0.01" value={rcAmount} onChange={(e) => setRcAmount(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Payment Mode</label>
                <select value={rcMode} onChange={(e) => setRcMode(e.target.value)} className={inputClass}>
                  <option value="bank_transfer">Bank Transfer / NEFT</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Allocate to Invoice (Optional)</label>
                <select value={rcAllocInvId} onChange={(e) => setRcAllocInvId(e.target.value)} className={inputClass}>
                  <option value="">Advance / Unallocated</option>
                  {postedInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoice_no} (Total {inv.grand_total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Allocation Amount (INR)</label>
                <input type="number" step="0.01" min="0.01" disabled={!rcAllocInvId} value={rcAllocAmt} onChange={(e) => setRcAllocAmt(e.target.value)} className={inputClass} />
              </div>
            </div>
            {overAllocated && (
              <div className="mt-2 text-xs text-rose-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> BR-008: Allocation amount cannot exceed receipt amount.
              </div>
            )}
            <button type="submit" disabled={Boolean(overAllocated) || createReceiptMut.isPending} className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50">
              Post Receipt
            </button>
          </form>

          <div className={cardClass}>
            <DataTable title="Receipts" data={receipts} columns={receiptCols} isLoading={loadingReceipts} exportFilename="receipts" />
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePayment} className={cardClass}>
            <h2 className="text-base font-semibold mb-4">Record Vendor Payment (ACC-021)</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label className={labelClass}>Vendor</label>
                <select value={pmVendorId} onChange={(e) => setPmVendorId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Vendor —</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Payment Date</label>
                <input type="date" value={pmDate} onChange={(e) => setPmDate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Amount (INR)</label>
                <input type="number" step="0.01" min="0.01" value={pmAmount} onChange={(e) => setPmAmount(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Mode</label>
                <select value={pmMode} onChange={(e) => setPmMode(e.target.value)} className={inputClass}>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="upi">UPI</option>
                  <option value="cash">Cash</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Link Payable Bill</label>
                <select value={pmBillId} onChange={(e) => setPmBillId(e.target.value)} className={inputClass}>
                  <option value="">— None (Approved Advance) —</option>
                  {postedBills.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.supplier_invoice_no} ({b.grand_total})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="mt-3 inline-flex items-center gap-2 text-xs text-slate-300">
              <input type="checkbox" checked={pmIsAdv} onChange={(e) => setPmIsAdv(e.target.checked)} />
              Mark as Approved Vendor Advance (required when no payable bill is linked)
            </label>
            <div>
              <button type="submit" disabled={createPaymentMut.isPending} className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
                Post Vendor Payment
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <DataTable title="Vendor Payments" data={payments} columns={paymentCols} isLoading={loadingPayments} exportFilename="vendor-payments" />
          </div>
        </div>
      )}

      {tab === 'notes_refunds' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createCnMut.mutateAsync({
                  original_invoice_id: cnInvId,
                  note_date: cnDate,
                  taxable_value: cnTaxable,
                  reason: cnReason,
                });
                addToast('success', 'Credit note posted with reversing GST');
              } catch (err) {
                addToast('error', err instanceof Error ? err.message : 'Failed to create credit note');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Issue Sales Credit Note (ACC-022)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Original Posted Invoice</label>
                <select value={cnInvId} onChange={(e) => setCnInvId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Invoice —</option>
                  {postedInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoice_no} ({inv.grand_total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Note Date</label>
                <input type="date" value={cnDate} onChange={(e) => setCnDate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Taxable Reversal (INR)</label>
                <input type="number" step="0.01" min="0.01" value={cnTaxable} onChange={(e) => setCnTaxable(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Reason</label>
                <input type="text" value={cnReason} onChange={(e) => setCnReason(e.target.value)} className={inputClass} required />
              </div>
            </div>
            <button type="submit" disabled={createCnMut.isPending} className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
              Post Credit Note
            </button>
          </form>

          <div className={cardClass}>
            <DataTable title="Credit & Debit Notes" data={notes} columns={noteCols} exportFilename="credit-debit-notes" />
          </div>

          <div className={cardClass}>
            <DataTable title="Refund Approval Queue (Maker-Checker)" data={refunds} columns={refundCols} exportFilename="refund-queue" />
          </div>
        </div>
      )}

      {tab === 'bank_recon' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createBankAccMut.mutateAsync({
                  bank_name: baName,
                  account_name: baAccName,
                  account_number: baAccNo,
                  ifsc: baIfsc,
                  opening_balance: baOpenBal,
                });
                setBaAccNo('');
                addToast('success', 'Bank account added (encrypted)');
              } catch (err) {
                addToast('error', err instanceof Error ? err.message : 'Failed to add bank account');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Add Bank Account (ACC-023)</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <input placeholder="Bank Name" value={baName} onChange={(e) => setBaName(e.target.value)} className={inputClass} required />
              <input placeholder="Account Name" value={baAccName} onChange={(e) => setBaAccName(e.target.value)} className={inputClass} required />
              <input placeholder="Account Number" value={baAccNo} onChange={(e) => setBaAccNo(e.target.value)} className={inputClass} required />
              <input placeholder="IFSC (e.g. HDFC0000123)" value={baIfsc} onChange={(e) => setBaIfsc(e.target.value)} className={inputClass} required />
              <input type="number" step="0.01" placeholder="Opening Balance" value={baOpenBal} onChange={(e) => setBaOpenBal(e.target.value)} className={inputClass} required />
            </div>
            <button type="submit" className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
              Save Bank Account
            </button>
          </form>

          <div className={cardClass}>
            <DataTable title="Bank Accounts" data={bankAccounts} columns={bankAccCols} exportFilename="bank-accounts" />
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await importBankMut.mutateAsync({ bank_account_id: csvBankId || bankAccounts[0]?.id || '', csv: csvText });
              addToast('success', 'Bank statement CSV imported');
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Import Bank Statement (CSV)</h2>
            <div className="mb-2">
              <select value={csvBankId || bankAccounts[0]?.id || ''} onChange={(e) => setCsvBankId(e.target.value)} className={inputClass} required>
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bank_name} ({b.masked_account_number})
                  </option>
                ))}
              </select>
            </div>
            <textarea rows={3} value={csvText} onChange={(e) => setCsvText(e.target.value)} className={`${inputClass} font-mono text-xs`} />
            <button type="submit" className="mt-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
              Import CSV Rows
            </button>
          </form>

          <div className={cardClass}>
            <DataTable title="Imported Bank Transactions" data={bankTxns} columns={bankTxnCols} exportFilename="bank-transactions" />
          </div>
        </div>
      )}

      {tab === 'ageing' && (
        <div className="space-y-6">
          <div className={cardClass}>
            <DataTable title="Receivables Ageing (ACC-024)" data={recAgeing} columns={ageingCols} isLoading={loadingRecAge} exportFilename="receivables-ageing" />
          </div>
          <div className={cardClass}>
            <DataTable title="Payables Ageing (ACC-024)" data={payAgeing} columns={ageingCols} isLoading={loadingPayAge} exportFilename="payables-ageing" />
          </div>
        </div>
      )}
    </div>
  );
}
