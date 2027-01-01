import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  RotateCcw,
  Landmark,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Link2,
  Trash2,
  X,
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
  useAllocatePaymentMutation,
  useAllocateReceiptMutation,
  useApproveRefundMutation,
  useBankAccountsQuery,
  useBankTransactionsQuery,
  useCreateBankAccountMutation,
  useCreateCreditNoteMutation,
  useCreateDebitNoteMutation,
  useCreatePaymentMutation,
  useCreateReceiptMutation,
  useCreateRefundMutation,
  useCreditDebitNotesQuery,
  useDeletePaymentMutation,
  useDeleteReceiptMutation,
  useImportBankTransactionsMutation,
  useMatchBankTransactionMutation,
  usePayablesAgeingQuery,
  usePaymentsQuery,
  useReceiptsQuery,
  useReceivablesAgeingQuery,
  useRefundsQuery,
  useUnallocateReceiptMutation,
  useUnmatchBankTransactionMutation,
} from '../../api/useStep12Api';
import { useInvoicesQuery, usePurchaseInvoicesQuery } from '../../api/useStep11Api';
import { useJournalEntriesQuery } from '../../api/useStep10Api';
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
  const [rcPage, setRcPage] = useState(1);
  const [pmPage, setPmPage] = useState(1);

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';
  const modalBoxClass = isDark
    ? 'w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl'
    : 'w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 text-slate-900 shadow-2xl';

  // Queries
  const { data: receiptsRes, isLoading: loadingReceipts } = useReceiptsQuery(rcPage);
  const { data: paymentsRes, isLoading: loadingPayments } = usePaymentsQuery(pmPage);
  const { data: notesRes, isLoading: loadingNotes } = useCreditDebitNotesQuery();
  const { data: refundsRes, isLoading: loadingRefunds } = useRefundsQuery();
  const { data: bankAccRes, isLoading: loadingBankAcc } = useBankAccountsQuery();
  const { data: bankTxnRes, isLoading: loadingBankTxns } = useBankTransactionsQuery();
  const { data: recAgeRes, isLoading: loadingRecAge } = useReceivablesAgeingQuery();
  const { data: payAgeRes, isLoading: loadingPayAge } = usePayablesAgeingQuery();
  const [journalPage, setJournalPage] = useState(1);
  const { data: journalsRes } = useJournalEntriesQuery(journalPage);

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
  const recAgeing = useMemo(
    () => (recAgeRes?.data || []).map((r, idx) => ({ ...r, id: r.invoice_id || `rec-${idx}` })),
    [recAgeRes]
  );
  const payAgeing = useMemo(
    () => (payAgeRes?.data || []).map((r, idx) => ({ ...r, id: r.purchase_invoice_id || `pay-${idx}` })),
    [payAgeRes]
  );

  const postedInvoices = (invoicesRes?.data || []).filter((i) => i.status !== 'draft' && i.status !== 'credited');
  const postedBills = (purchaseRes?.data || []).filter((p) => p.status === 'posted' || p.status === 'partially_paid');
  const customers = customersRes?.data || [];
  const agents = agentsRes?.data || [];
  const vendors = vendorsRes?.data || [];
  const bookings = bookingsRes?.data || [];

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c.name])), [customers]);
  const agentMap = useMemo(() => new Map(agents.map((a) => [a.id, a.trading_name])), [agents]);

  const postedJournalLines = useMemo(() => {
    const entries = (journalsRes?.data || []).filter((je) => je.status === 'posted');
    return entries.flatMap((je) =>
      (je.lines || [])
        .filter((ln) => Boolean(ln.id))
        .map((ln) => ({
          id: ln.id as string,
          debit: Number(ln.debit || 0),
          credit: Number(ln.credit || 0),
          accountId: ln.account_id,
          label: `${je.voucher_no || 'JE'} · ${formatDate(je.voucher_date)} · ${ln.account?.account_code || ''} ${ln.account?.name || ln.account_id} (${
            Number(ln.debit) > 0 ? `Dr ₹${ln.debit}` : `Cr ₹${ln.credit}`
          })`,
        }))
    );
  }, [journalsRes]);

  function matchingLines(txn: BankTransactionRecord) {
    const accountId = bankAccounts.find((bank) => bank.id === txn.bank_account_id)?.account_id;
    return postedJournalLines.filter((line) => (!accountId || line.accountId === accountId)
      && (txn.direction === 'credit' ? line.debit > 0 : line.credit > 0));
  }

  const recAgeTotal = useMemo(
    () => recAgeing.reduce((acc, r) => acc + Number(r.open_balance || 0), 0),
    [recAgeing]
  );
  const payAgeTotal = useMemo(
    () => payAgeing.reduce((acc, r) => acc + Number(r.open_balance || 0), 0),
    [payAgeing]
  );

  // Mutations
  const createReceiptMut = useCreateReceiptMutation();
  const allocateReceiptMut = useAllocateReceiptMutation();
  const unallocateMut = useUnallocateReceiptMutation();
  const deleteReceiptMut = useDeleteReceiptMutation();
  const createPaymentMut = useCreatePaymentMutation();
  const allocatePaymentMut = useAllocatePaymentMutation();
  const deletePaymentMut = useDeletePaymentMutation();
  const createCnMut = useCreateCreditNoteMutation();
  const createDnMut = useCreateDebitNoteMutation();
  const createRefundMut = useCreateRefundMutation();
  const approveRefundMut = useApproveRefundMutation('approve');
  const rejectRefundMut = useApproveRefundMutation('reject');
  const createBankAccMut = useCreateBankAccountMutation();
  const importBankMut = useImportBankTransactionsMutation();
  const matchBankMut = useMatchBankTransactionMutation();
  const unmatchBankMut = useUnmatchBankTransactionMutation();

  // Receipt Form
  const [rcDate, setRcDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rcPartyType, setRcPartyType] = useState<'customer' | 'agent'>('customer');
  const [rcPartyId, setRcPartyId] = useState('');
  const [rcBookingId, setRcBookingId] = useState('');
  const [rcAmount, setRcAmount] = useState('5000.00');
  const [rcMode, setRcMode] = useState('bank_transfer');
  const [rcBankId, setRcBankId] = useState('');
  const [rcRef, setRcRef] = useState('');
  const [rcAllocInvId, setRcAllocInvId] = useState('');
  const [rcAllocAmt, setRcAllocAmt] = useState('');

  const overAllocated = rcAllocInvId && rcAllocAmt && Number(rcAllocAmt) > Number(rcAmount);
  const receiptInFlightRef = React.useRef(false);
  const [receiptBusy, setReceiptBusy] = useState(false);

  // Payment Form
  const [pmDate, setPmDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [pmVendorId, setPmVendorId] = useState('');
  const [pmAmount, setPmAmount] = useState('2500.00');
  const [pmMode, setPmMode] = useState('bank_transfer');
  const [pmBankId, setPmBankId] = useState('');
  const [pmRef, setPmRef] = useState('');
  const [pmBillId, setPmBillId] = useState('');
  const [pmIsAdv, setPmIsAdv] = useState(false);

  // Credit Note Form
  const [cnInvId, setCnInvId] = useState('');
  const [cnDate, setCnDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [cnTaxable, setCnTaxable] = useState('1000.00');
  const [cnReason, setCnReason] = useState('Partial tour cancellation adjustment');

  // Debit Note Form
  const [dnBillId, setDnBillId] = useState('');
  const [dnDate, setDnDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dnTaxable, setDnTaxable] = useState('500.00');
  const [dnReason, setDnReason] = useState('Supplier rate adjustment / service shortfall');

  // Refund Request Form
  const [rfBookingId, setRfBookingId] = useState('');
  const [rfAmount, setRfAmount] = useState('2000.00');
  const [rfMode, setRfMode] = useState<'bank_transfer' | 'upi' | 'cheque'>('bank_transfer');
  const [rfBankId, setRfBankId] = useState('');
  const [rfReason, setRfReason] = useState('Customer requested cancellation refund');

  // Bank Account & CSV Form
  const [baName, setBaName] = useState('HDFC Bank');
  const [baAccName, setBaAccName] = useState('JUST Tours Operating A/c');
  const [baAccNo, setBaAccNo] = useState('');
  const [baIfsc, setBaIfsc] = useState('HDFC0000123');
  const [baOpenBal, setBaOpenBal] = useState('0.00');
  const [csvBankId, setCsvBankId] = useState('');
  const [csvText, setCsvText] = useState(
    'txn_date,narration,amount,direction,bank_ref\n2026-07-10,NEFT Customer Receipt,5000.00,credit,UTR123456'
  );

  // Modals
  const [allocReceiptTarget, setAllocReceiptTarget] = useState<ReceiptRecord | null>(null);
  const [allocReceiptInvId, setAllocReceiptInvId] = useState('');
  const [allocReceiptAmt, setAllocReceiptAmt] = useState('');

  const [allocPaymentTarget, setAllocPaymentTarget] = useState<PaymentRecord | null>(null);
  const [allocPaymentBillId, setAllocPaymentBillId] = useState('');
  const [allocPaymentAmt, setAllocPaymentAmt] = useState('');

  const [matchTxnTarget, setMatchTxnTarget] = useState<BankTransactionRecord | null>(null);
  const [matchJournalLineId, setMatchJournalLineId] = useState('');
  const [matchAmt, setMatchAmt] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAllocReceiptTarget(null);
        setAllocPaymentTarget(null);
        setMatchTxnTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleCreateReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (receiptInFlightRef.current || receiptBusy || createReceiptMut.isPending) return;
    if (overAllocated) {
      addToast('Allocated amount cannot exceed receipt amount', 'error');
      return;
    }
    receiptInFlightRef.current = true;
    setReceiptBusy(true);
    try {
      await createReceiptMut.mutateAsync({
        receipt_date: rcDate,
        party_type: rcPartyType,
        party_id: rcPartyId,
        booking_id: rcBookingId || null,
        amount: rcAmount,
        mode: rcMode,
        bank_account_id: rcBankId || null,
        gateway_ref: rcRef.trim() || null,
        is_advance: !rcAllocInvId,
        allocations: rcAllocInvId && rcAllocAmt ? [{ invoice_id: rcAllocInvId, amount: rcAllocAmt }] : undefined,
      });
      setRcAllocAmt('');
      setRcRef('');
      addToast('Receipt posted to GL & party ledger', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to post receipt', 'error');
    } finally {
      receiptInFlightRef.current = false;
      setReceiptBusy(false);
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
        bank_account_id: pmBankId || null,
        reference: pmRef.trim() || null,
        is_approved_advance: pmIsAdv,
        allocations: pmBillId ? [{ purchase_invoice_id: pmBillId, amount: pmAmount }] : undefined,
      });
      setPmRef('');
      addToast('Vendor payment posted', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to post vendor payment', 'error');
    }
  };

  const handleAllocateReceiptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocReceiptTarget) return;
    try {
      await allocateReceiptMut.mutateAsync({
        receiptId: allocReceiptTarget.id,
        allocations: [{ invoice_id: allocReceiptInvId, amount: allocReceiptAmt }],
      });
      addToast('Receipt allocated to invoice', 'success');
      setAllocReceiptTarget(null);
      setAllocReceiptInvId('');
      setAllocReceiptAmt('');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to allocate receipt', 'error');
    }
  };

  const handleAllocatePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocPaymentTarget) return;
    try {
      await allocatePaymentMut.mutateAsync({
        paymentId: allocPaymentTarget.id,
        allocations: [{ purchase_invoice_id: allocPaymentBillId, amount: allocPaymentAmt }],
      });
      addToast('Payment allocated to vendor bill', 'success');
      setAllocPaymentTarget(null);
      setAllocPaymentBillId('');
      setAllocPaymentAmt('');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to allocate payment', 'error');
    }
  };

  const handleMatchBankSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchTxnTarget) return;
    try {
      await matchBankMut.mutateAsync({
        bank_transaction_id: matchTxnTarget.id,
        journal_line_id: matchJournalLineId,
        matched_amount: matchAmt,
      });
      addToast('Bank transaction matched to journal line', 'success');
      setMatchTxnTarget(null);
      setMatchJournalLineId('');
      setMatchAmt('');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to match bank transaction', 'error');
    }
  };

  const selectedBookingSummary = useMemo(() => {
    const bk = bookings.find((b) => b.id === rcBookingId);
    return bk?.financial_summary || null;
  }, [bookings, rcBookingId]);

  const receiptCols: ColumnDef<ReceiptRecord>[] = [
    { key: 'receipt_no', header: 'Receipt #', render: (r) => <span className="font-mono text-xs">{r.receipt_no}</span> },
    { key: 'receipt_date', header: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.receipt_date)}</span> },
    {
      key: 'party_type',
      header: 'Party',
      render: (r) => {
        const lookupName = r.party_type === 'customer' ? customerMap.get(r.party_id) : agentMap.get(r.party_id);
        const resolvedName = r.party_name || lookupName;
        const typeLabel = r.party_type === 'agent' ? 'B2B Agent' : 'B2C Customer';
        const fallbackLabel = r.party_missing
          ? `Missing ${typeLabel} (${String(r.party_id || '').slice(0, 8)})`
          : `${typeLabel} (${String(r.party_id || '').slice(0, 8)})`;
        return (
          <div className="text-xs">
            <div className="font-medium flex flex-wrap items-center gap-1.5">
              <span>{resolvedName || fallbackLabel}</span>
              {r.party_archived && (
                <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-600 dark:text-amber-300">
                  Archived
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400">
              {typeLabel}
              {r.party_code ? ` · ${r.party_code}` : ''}
              {r.booking?.booking_no ? ` · ${r.booking.booking_no}` : ''}
            </div>
          </div>
        );
      },
    },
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
                disabled={unallocateMut.isPending}
                onClick={async () => {
                  try {
                    await unallocateMut.mutateAsync({ receiptId: r.id, allocationId: a.id });
                    addToast('Allocation removed', 'info');
                  } catch (err) {
                    addToast(err instanceof Error ? err.message : 'Failed to unallocate', 'error');
                  }
                }}
                className={`${isDark ? 'text-rose-400' : 'text-rose-600'} hover:underline disabled:opacity-50`}
              >
                Unallocate
              </button>
            </div>
          ))}
          {Number(r.unallocated_amount) > 0 && postedInvoices.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setAllocReceiptTarget(r);
                setAllocReceiptInvId(postedInvoices[0]?.id || '');
                setAllocReceiptAmt(r.unallocated_amount);
              }}
              className={`text-xs font-medium inline-flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'} hover:underline`}
            >
              <Link2 className="w-3 h-3" /> Allocate
            </button>
          )}
          {(r.allocations || []).length === 0 && (
            <button
              type="button"
              disabled={deleteReceiptMut.isPending}
              onClick={async () => {
                if (!window.confirm(`Delete receipt ${r.receipt_no}?`)) return;
                try {
                  await deleteReceiptMut.mutateAsync(r.id);
                  addToast('Receipt deleted.', 'info');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                }
              }}
              title="Delete Receipt"
              className="text-xs text-rose-500 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3 h-3" /> Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  const paymentCols: ColumnDef<PaymentRecord>[] = [
    { key: 'payment_no', header: 'Payment #', render: (r) => <span className="font-mono text-xs">{r.payment_no}</span> },
    { key: 'payment_date', header: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.payment_date)}</span> },
    { key: 'vendor', header: 'Vendor', render: (r) => <span>{r.vendor?.name || r.vendor_id}</span> },
    { key: 'mode', header: 'Mode', render: (r) => <span className="uppercase text-xs">{r.mode}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
    { key: 'unallocated_amount', header: 'Unapplied', render: (r) => <MoneyText amount={r.unallocated_amount} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'allocations',
      header: 'Allocations',
      render: (r) => (
        <div className="space-y-1">
          {(r.allocations || []).map((a) => (
            <div key={a.id} className="text-xs flex items-center gap-2">
              <span className="font-mono">{a.purchase_invoice?.supplier_invoice_no || 'BILL'}</span>
              <MoneyText amount={a.allocated_amount} />
            </div>
          ))}
          {Number(r.unallocated_amount) > 0 && postedBills.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setAllocPaymentTarget(r);
                setAllocPaymentBillId(postedBills[0]?.id || '');
                setAllocPaymentAmt(r.unallocated_amount);
              }}
              className={`text-xs font-medium inline-flex items-center gap-1 ${isDark ? 'text-blue-400' : 'text-blue-600'} hover:underline`}
            >
              <Link2 className="w-3 h-3" /> Allocate
            </button>
          )}
          {(r.allocations || []).length === 0 && (
            <button
              type="button"
              disabled={deletePaymentMut.isPending}
              onClick={async () => {
                if (!window.confirm(`Delete payment ${r.payment_no}?`)) return;
                try {
                  await deletePaymentMut.mutateAsync(r.id);
                  addToast('Payment deleted.', 'info');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                }
              }}
              title="Delete Payment"
              className="text-xs text-rose-500 hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3 h-3" /> Delete
            </button>
          )}
        </div>
      ),
    },
  ];

  const noteCols: ColumnDef<CreditDebitNoteRecord>[] = [
    { key: 'note_no', header: 'Note #', render: (r) => <span className="font-mono text-xs">{r.note_no}</span> },
    { key: 'note_type', header: 'Type', render: (r) => <StatusBadge status={r.note_type} /> },
    { key: 'note_date', header: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.note_date)}</span> },
    {
      key: 'party_name',
      header: 'Party',
      render: (r) => (
        <div className="text-xs">
          <div className="font-medium">{r.party_name || '—'}</div>
          <div className="text-[10px] text-slate-400 uppercase">{r.party_type}</div>
        </div>
      ),
    },
    {
      key: 'original_doc',
      header: 'Ref Doc',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.original_invoice?.invoice_no || r.original_purchase_invoice?.supplier_invoice_no || '—'}
        </span>
      ),
    },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
    { key: 'total', header: 'Total', render: (r) => <MoneyText amount={r.total} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  const refundCols: ColumnDef<RefundRecord>[] = [
    { key: 'booking', header: 'Booking #', render: (r) => <span className="font-mono text-xs">{r.booking?.booking_no || r.booking_id}</span> },
    {
      key: 'party_name',
      header: 'Party',
      render: (r) => (
        <div className="text-xs">
          <div className="font-medium">{r.party_name || '—'}</div>
          <div className="text-[10px] text-slate-400 uppercase">{r.party_type === 'agent' ? 'B2B Agent' : 'B2C Customer'}</div>
        </div>
      ),
    },
    { key: 'mode', header: 'Mode', render: (r) => <span className="uppercase text-xs">{r.mode}</span> },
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
              disabled={approveRefundMut.isPending || rejectRefundMut.isPending}
              onClick={async () => {
                try {
                  await approveRefundMut.mutateAsync(r.id);
                  addToast('Refund approved & posted', 'success');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to approve refund', 'error');
                }
              }}
              className="px-2 py-1 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" /> Approve
            </button>
            <button
              type="button"
              disabled={approveRefundMut.isPending || rejectRefundMut.isPending}
              onClick={async () => {
                try {
                  await rejectRefundMut.mutateAsync(r.id);
                  addToast('Refund rejected', 'info');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to reject refund', 'error');
                }
              }}
              className={`px-2 py-1 text-xs rounded disabled:opacity-50 inline-flex items-center gap-1 ${
                isDark ? 'bg-rose-600/20 text-rose-400 hover:bg-rose-600/30' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
              }`}
            >
              <XCircle className="w-3 h-3" /> Reject
            </button>
          </div>
        ) : r.status === 'pending' && r.requested_by === user?.id ? (
          <span className="text-[11px] text-slate-400">Awaiting checker</span>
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
    { key: 'txn_date', header: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.txn_date)}</span> },
    { key: 'narration', header: 'Narration', render: (r) => <span className="text-xs">{r.narration}</span> },
    { key: 'direction', header: 'Dr/Cr', render: (r) => <span className="uppercase text-xs">{r.direction}</span> },
    {
      key: 'amount',
      header: 'Amount',
      render: (r) => (
        <div className="text-xs">
          <MoneyText amount={r.amount} />
          {r.match_status === 'partially_matched' && r.remaining_amount && (
            <div className="text-[10px] text-amber-500">Rem: ₹{r.remaining_amount}</div>
          )}
        </div>
      ),
    },
    { key: 'bank_ref', header: 'Ref', render: (r) => <span className="font-mono text-xs">{r.bank_ref || '—'}</span> },
    { key: 'match_status', header: 'Match', render: (r) => <StatusBadge status={r.match_status} /> },
    {
      key: 'actions',
      header: 'Reconcile',
      render: (r) => {
        const remaining = r.remaining_amount ?? r.amount;
        return (
          <div className="space-y-1">
            {(r.matches || []).map((m) => (
              <div key={m.id} className="flex items-center gap-1.5 text-[11px]">
                <span className="font-mono text-emerald-500">
                  {m.journal_line?.journal_entry?.voucher_no || 'GL'} (₹{m.matched_amount})
                </span>
                <button
                  type="button"
                  disabled={unmatchBankMut.isPending}
                  onClick={async () => {
                    try {
                      await unmatchBankMut.mutateAsync(m.id);
                      addToast('Bank match removed', 'info');
                    } catch (err) {
                      addToast(err instanceof Error ? err.message : 'Unmatch failed', 'error');
                    }
                  }}
                  className="text-rose-500 hover:underline disabled:opacity-50"
                >
                  Unmatch
                </button>
              </div>
            ))}
            {r.match_status !== 'matched' && (
              <button
                type="button"
                onClick={() => {
                  setMatchTxnTarget(r);
                  setJournalPage(1);
                  setMatchJournalLineId('');
                  setMatchAmt(remaining);
                }}
                className={`px-2 py-1 text-xs rounded font-medium inline-flex items-center gap-1 ${
                  isDark ? 'bg-blue-600/20 text-blue-300 hover:bg-blue-600/30' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                <Link2 className="w-3 h-3" /> Match GL
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const ageingCols: ColumnDef<AgeingRow>[] = [
    { key: 'ref', header: 'Invoice / Bill #', render: (r) => <span className="font-mono text-xs">{r.invoice_no || r.supplier_invoice_no || '—'}</span> },
    { key: 'party', header: 'Party', render: (r) => <span>{r.party_name || r.vendor_name || '—'}</span> },
    { key: 'invoice_date', header: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.invoice_date)}</span> },
    { key: 'grand_total', header: 'Total', render: (r) => <MoneyText amount={r.grand_total} /> },
    { key: 'open_balance', header: 'Open Balance', render: (r) => <MoneyText amount={r.open_balance} className="font-semibold" /> },
    { key: 'bucket', header: 'Ageing Bucket', render: (r) => <StatusBadge status={r.bucket} /> },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settlement & Reconciliation</h1>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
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
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label className={labelClass}>Party Type</label>
                <select
                  value={rcPartyType}
                  onChange={(e) => {
                    setRcPartyType(e.target.value as 'customer' | 'agent');
                    setRcPartyId('');
                  }}
                  className={inputClass}
                >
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
                <label className={labelClass}>Deposit Bank Account</label>
                <select value={rcBankId} onChange={(e) => setRcBankId(e.target.value)} className={inputClass}>
                  <option value="">— Default / Cash —</option>
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bank_name} ({b.masked_account_number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>UTR / Gateway Ref</label>
                <input type="text" placeholder="UTR / Txn ID" value={rcRef} onChange={(e) => setRcRef(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Allocate to Invoice (Optional)</label>
                <select
                  value={rcAllocInvId}
                  onChange={(e) => {
                    const invId = e.target.value;
                    setRcAllocInvId(invId);
                    const inv = postedInvoices.find((x) => x.id === invId);
                    if (inv) {
                      const open = Number(inv.open_balance ?? inv.grand_total);
                      const recAmt = Number(rcAmount) || 0;
                      const suggested = recAmt > 0 ? Math.min(recAmt, open) : open;
                      setRcAllocAmt(suggested > 0 ? suggested.toFixed(2) : '');
                    } else {
                      setRcAllocAmt('');
                    }
                  }}
                  className={inputClass}
                >
                  <option value="">Advance / Unallocated</option>
                  {postedInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoice_no} (Total {inv.grand_total} · Open {inv.open_balance ?? inv.grand_total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Allocation Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  disabled={!rcAllocInvId}
                  value={rcAllocAmt}
                  onChange={(e) => setRcAllocAmt(e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
            {selectedBookingSummary && (
              <div className={`mt-3 p-3 rounded-xl border text-xs space-y-2 ${Number(selectedBookingSummary.booking_vs_invoice_variance) > 0 ? (isDark ? 'bg-amber-950/30 border-amber-700 text-amber-200' : 'bg-amber-50 border-amber-300 text-amber-900') : isDark ? 'bg-slate-950/50 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
                  <div><span className="block text-[10px] uppercase text-slate-400">Booking Value</span><MoneyText amount={selectedBookingSummary.booking_total} className="font-mono font-semibold" /></div>
                  <div><span className="block text-[10px] uppercase text-slate-400">Invoiced (Net)</span><MoneyText amount={selectedBookingSummary.invoiced_total} className="font-mono font-semibold" /></div>
                  <div><span className="block text-[10px] uppercase text-slate-400">Received</span><MoneyText amount={selectedBookingSummary.received_total} className="font-mono font-semibold" /></div>
                  <div><span className="block text-[10px] uppercase text-slate-400">Allocated</span><MoneyText amount={selectedBookingSummary.allocated_total} className="font-mono font-semibold" /></div>
                  <div><span className="block text-[10px] uppercase text-slate-400">Unapplied Credit</span><MoneyText amount={selectedBookingSummary.unapplied_total} className="font-mono font-semibold" /></div>
                  <div><span className="block text-[10px] uppercase text-slate-400">Invoice Open</span><MoneyText amount={selectedBookingSummary.invoice_open_balance} className="font-mono font-semibold" /></div>
                </div>
                <div className="text-[11px]">{selectedBookingSummary.explanation}</div>
              </div>
            )}
            {overAllocated && (
              <div className={`mt-2 text-xs flex items-center gap-1 ${isDark ? 'text-rose-400' : 'text-rose-600'}`}>
                <AlertTriangle className="w-3.5 h-3.5" /> BR-008: Allocation amount cannot exceed receipt amount.
              </div>
            )}
            <button
              type="submit"
              disabled={Boolean(overAllocated) || receiptBusy || createReceiptMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {receiptBusy || createReceiptMut.isPending ? 'Posting...' : 'Post Receipt'}
            </button>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Receipts"
              data={receipts}
              columns={receiptCols}
              isLoading={loadingReceipts}
              exportFilename="receipts"
              totalRecords={receiptsRes?.meta?.total}
              currentPage={receiptsRes?.meta?.current_page ?? rcPage}
              totalPages={receiptsRes?.meta?.last_page ?? 1}
              onPageChange={setRcPage}
              theme={theme}
            />
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePayment} className={cardClass}>
            <h2 className="text-base font-semibold mb-4">Record Vendor Payment (ACC-021)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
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
                  <option value="card">Card</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Pay From Bank Account</label>
                <select value={pmBankId} onChange={(e) => setPmBankId(e.target.value)} className={inputClass}>
                  <option value="">— Default / Cash —</option>
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bank_name} ({b.masked_account_number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>UTR / Reference</label>
                <input type="text" placeholder="NEFT / IMPS Ref" value={pmRef} onChange={(e) => setPmRef(e.target.value)} className={inputClass} />
              </div>
              <div className="md:col-span-2">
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
            <label className={`mt-3 inline-flex items-center gap-2 text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <input type="checkbox" checked={pmIsAdv} onChange={(e) => setPmIsAdv(e.target.checked)} />
              Mark as Approved Vendor Advance (required when no payable bill is linked)
            </label>
            <div>
              <button
                type="submit"
                disabled={createPaymentMut.isPending}
                className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
              >
                {createPaymentMut.isPending ? 'Posting...' : 'Post Vendor Payment'}
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Vendor Payments"
              data={payments}
              columns={paymentCols}
              isLoading={loadingPayments}
              exportFilename="vendor-payments"
              totalRecords={paymentsRes?.meta?.total}
              currentPage={paymentsRes?.meta?.current_page ?? pmPage}
              totalPages={paymentsRes?.meta?.last_page ?? 1}
              onPageChange={setPmPage}
              theme={theme}
            />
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
                addToast('Credit note posted with reversing GST', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to create credit note', 'error');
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
            <button
              type="submit"
              disabled={createCnMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {createCnMut.isPending ? 'Posting...' : 'Post Credit Note'}
            </button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createDnMut.mutateAsync({
                  original_purchase_invoice_id: dnBillId,
                  note_date: dnDate,
                  taxable_value: dnTaxable,
                  reason: dnReason,
                });
                addToast('Vendor debit note posted', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to create debit note', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Issue Vendor Debit Note (ACC-022)</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Original Purchase Bill</label>
                <select value={dnBillId} onChange={(e) => setDnBillId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Vendor Bill —</option>
                  {postedBills.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.supplier_invoice_no} ({b.grand_total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Note Date</label>
                <input type="date" value={dnDate} onChange={(e) => setDnDate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Taxable Adjustment (INR)</label>
                <input type="number" step="0.01" min="0.01" value={dnTaxable} onChange={(e) => setDnTaxable(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Reason</label>
                <input type="text" value={dnReason} onChange={(e) => setDnReason(e.target.value)} className={inputClass} required />
              </div>
            </div>
            <button
              type="submit"
              disabled={createDnMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
            >
              {createDnMut.isPending ? 'Posting...' : 'Post Debit Note'}
            </button>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Credit & Debit Notes"
              data={notes}
              columns={noteCols}
              isLoading={loadingNotes}
              exportFilename="credit-debit-notes"
              theme={theme}
            />
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createRefundMut.mutateAsync({
                  booking_id: rfBookingId,
                  amount: rfAmount,
                  mode: rfMode,
                  bank_account_id: rfBankId || null,
                  reason: rfReason,
                });
                addToast('Refund request submitted for checker approval', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to request refund', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Request Booking Refund (Maker-Checker)</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label className={labelClass}>Booking</label>
                <select value={rfBookingId} onChange={(e) => setRfBookingId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Booking —</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.booking_no}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Refund Amount (INR)</label>
                <input type="number" step="0.01" min="0.01" value={rfAmount} onChange={(e) => setRfAmount(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Mode</label>
                <select value={rfMode} onChange={(e) => setRfMode(e.target.value as 'bank_transfer' | 'upi' | 'cheque')} className={inputClass}>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="upi">UPI</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Bank Account (Optional)</label>
                <select value={rfBankId} onChange={(e) => setRfBankId(e.target.value)} className={inputClass}>
                  <option value="">— Default —</option>
                  {bankAccounts.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bank_name} ({b.masked_account_number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Reason</label>
                <input type="text" value={rfReason} onChange={(e) => setRfReason(e.target.value)} className={inputClass} required />
              </div>
            </div>
            <button
              type="submit"
              disabled={createRefundMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-500 disabled:opacity-50"
            >
              {createRefundMut.isPending ? 'Submitting...' : 'Submit Refund Request'}
            </button>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Refund Approval Queue (Maker-Checker)"
              data={refunds}
              columns={refundCols}
              isLoading={loadingRefunds}
              exportFilename="refund-queue"
              theme={theme}
            />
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
                addToast('Bank account added (encrypted)', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to add bank account', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Add Bank Account (ACC-023)</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label className={labelClass}>Bank Name</label>
                <input placeholder="Bank Name" value={baName} onChange={(e) => setBaName(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Account Name</label>
                <input placeholder="Account Name" value={baAccName} onChange={(e) => setBaAccName(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Account Number</label>
                <input placeholder="Account Number" value={baAccNo} onChange={(e) => setBaAccNo(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>IFSC Code</label>
                <input placeholder="IFSC (e.g. HDFC0000123)" value={baIfsc} onChange={(e) => setBaIfsc(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Opening Balance (INR)</label>
                <input type="number" step="0.01" placeholder="Opening Balance" value={baOpenBal} onChange={(e) => setBaOpenBal(e.target.value)} className={inputClass} required />
              </div>
            </div>
            <button
              type="submit"
              disabled={createBankAccMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {createBankAccMut.isPending ? 'Saving...' : 'Save Bank Account'}
            </button>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Bank Accounts"
              data={bankAccounts}
              columns={bankAccCols}
              isLoading={loadingBankAcc}
              exportFilename="bank-accounts"
              theme={theme}
            />
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const targetBankId = csvBankId || bankAccounts[0]?.id || '';
              if (!targetBankId) {
                addToast('Please add/select a bank account first', 'error');
                return;
              }
              try {
                await importBankMut.mutateAsync({ bank_account_id: targetBankId, csv: csvText });
                addToast('Bank statement CSV imported', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to import CSV rows', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Import Bank Statement (CSV)</h2>
            <div className="mb-2">
              <label className={labelClass}>Target Bank Account</label>
              <select value={csvBankId || bankAccounts[0]?.id || ''} onChange={(e) => setCsvBankId(e.target.value)} className={inputClass} required>
                {bankAccounts.length === 0 && <option value="">— No bank accounts —</option>}
                {bankAccounts.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bank_name} ({b.masked_account_number})
                  </option>
                ))}
              </select>
            </div>
            <textarea rows={3} value={csvText} onChange={(e) => setCsvText(e.target.value)} className={`${inputClass} font-mono text-xs`} />
            <button
              type="submit"
              disabled={importBankMut.isPending || bankAccounts.length === 0}
              className="mt-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {importBankMut.isPending ? 'Importing...' : 'Import CSV Rows'}
            </button>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Imported Bank Transactions"
              data={bankTxns}
              columns={bankTxnCols}
              isLoading={loadingBankTxns}
              exportFilename="bank-transactions"
              theme={theme}
            />
          </div>
        </div>
      )}

      {tab === 'ageing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className={cardClass}>
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Receivables Open Balance</div>
              <div className="text-2xl font-bold mt-1">
                <MoneyText amount={recAgeTotal.toFixed(2)} />
              </div>
            </div>
            <div className={cardClass}>
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Payables Open Balance</div>
              <div className="text-2xl font-bold mt-1">
                <MoneyText amount={payAgeTotal.toFixed(2)} />
              </div>
            </div>
          </div>

          <div className={cardClass}>
            <DataTable
              title="Receivables Ageing (ACC-024)"
              data={recAgeing}
              columns={ageingCols}
              isLoading={loadingRecAge}
              exportFilename="receivables-ageing"
              theme={theme}
            />
          </div>
          <div className={cardClass}>
            <DataTable
              title="Payables Ageing (ACC-024)"
              data={payAgeing}
              columns={ageingCols}
              isLoading={loadingPayAge}
              exportFilename="payables-ageing"
              theme={theme}
            />
          </div>
        </div>
      )}

      {/* Allocate Unapplied Receipt Modal */}
      {allocReceiptTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setAllocReceiptTarget(null)}
        >
          <div className={modalBoxClass} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Allocate Receipt {allocReceiptTarget.receipt_no}</h3>
              <button type="button" onClick={() => setAllocReceiptTarget(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAllocateReceiptSubmit} className="space-y-3">
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Available Unapplied: <MoneyText amount={allocReceiptTarget.unallocated_amount} className="font-semibold" />
              </div>
              <div>
                <label className={labelClass}>Target Posted Invoice</label>
                <select value={allocReceiptInvId} onChange={(e) => setAllocReceiptInvId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Invoice —</option>
                  {postedInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoice_no} (Total {inv.grand_total} · Open {inv.open_balance ?? inv.grand_total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Allocation Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={allocReceiptTarget.unallocated_amount}
                  value={allocReceiptAmt}
                  onChange={(e) => setAllocReceiptAmt(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAllocReceiptTarget(null)} className="px-3 py-1.5 rounded-lg text-sm border border-slate-600/40">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={allocateReceiptMut.isPending}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                >
                  {allocateReceiptMut.isPending ? 'Allocating...' : 'Apply Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Allocate Unapplied Payment Modal */}
      {allocPaymentTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setAllocPaymentTarget(null)}
        >
          <div className={modalBoxClass} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Allocate Payment {allocPaymentTarget.payment_no}</h3>
              <button type="button" onClick={() => setAllocPaymentTarget(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAllocatePaymentSubmit} className="space-y-3">
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Available Unapplied: <MoneyText amount={allocPaymentTarget.unallocated_amount} className="font-semibold" />
              </div>
              <div>
                <label className={labelClass}>Target Vendor Bill</label>
                <select value={allocPaymentBillId} onChange={(e) => setAllocPaymentBillId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Bill —</option>
                  {postedBills.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.supplier_invoice_no} (Total {b.grand_total})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Allocation Amount (INR)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={allocPaymentTarget.unallocated_amount}
                  value={allocPaymentAmt}
                  onChange={(e) => setAllocPaymentAmt(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAllocPaymentTarget(null)} className="px-3 py-1.5 rounded-lg text-sm border border-slate-600/40">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={allocatePaymentMut.isPending}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                >
                  {allocatePaymentMut.isPending ? 'Allocating...' : 'Apply Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Match Bank Transaction Modal */}
      {matchTxnTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setMatchTxnTarget(null)}
        >
          <div className={modalBoxClass} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Match Bank Transaction</h3>
              <button type="button" onClick={() => setMatchTxnTarget(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleMatchBankSubmit} className="space-y-3">
              <div className={`text-xs space-y-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                <div>
                  <span className="font-semibold">Narration:</span> {matchTxnTarget.narration}
                </div>
                <div>
                  <span className="font-semibold">Amount:</span> <MoneyText amount={matchTxnTarget.amount} /> ({matchTxnTarget.direction})
                </div>
              </div>
              <div>
                <label className={labelClass}>
                  Posted Journal Line ({matchTxnTarget.direction === 'credit' ? 'GL Debit / Deposit lines' : 'GL Credit / Withdrawal lines'})
                </label>
                <select value={matchJournalLineId} onChange={(e) => setMatchJournalLineId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Journal Line —</option>
                  {matchingLines(matchTxnTarget)
                    .map((jl) => (
                      <option key={jl.id} value={jl.id}>
                        {jl.label}
                      </option>
                    ))}
                </select>
                {(journalPage > 1 || (journalsRes?.meta.last_page ?? 1) > 1) && (
                  <div className="mt-2 flex items-center gap-3 text-xs">
                    <button type="button" disabled={journalPage === 1} onClick={() => { setMatchJournalLineId(''); setJournalPage(journalPage - 1); }}>Previous journals</button>
                    <span>Page {journalPage}</span>
                    <button type="button" disabled={journalPage >= (journalsRes?.meta.last_page ?? 1)} onClick={() => { setMatchJournalLineId(''); setJournalPage(journalPage + 1); }}>Next journals</button>
                  </div>
                )}
              </div>
              <div>
                <label className={labelClass}>Matched Amount (INR · Remaining ₹{matchTxnTarget.remaining_amount ?? matchTxnTarget.amount})</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={matchTxnTarget.remaining_amount ?? matchTxnTarget.amount}
                  value={matchAmt}
                  onChange={(e) => setMatchAmt(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setMatchTxnTarget(null)} className="px-3 py-1.5 rounded-lg text-sm border border-slate-600/40">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={matchBankMut.isPending}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                >
                  {matchBankMut.isPending ? 'Matching...' : 'Confirm Match'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
