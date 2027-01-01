import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  classifyVoucherCategory,
  generateBookingVoucherPdf,
  generateCategorizedBookingVoucherPdf,
  toPdfCompanyMeta,
  type VoucherCategory,
} from '../../utils/pdfDocuments';
import { useCompanyQuery } from '../../api/useFoundationApi';
import { Briefcase, Plus, Search, Download, Printer, FileText, Eye, CheckCircle2, ShieldCheck, Send, Edit3, Ban, X, UserPlus, ExternalLink, XCircle, Trash2 } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  BookingRecord,
  useAddBookingAmendmentMutation,
  useAddBookingTravellerMutation,
  useAmendmentActionMutation,
  useBookingActionMutation,
  useBookingDetailQuery,
  useBookingsQuery,
  useCancelBookingMutation,
  useCreateBookingMutation,
  useDeleteBookingMutation,
  useDeletePaymentScheduleMutation,
  useSavePaymentScheduleMutation,
} from '../../api/useStep8Api';
import { useQuotationsQuery } from '../../api/useStep7Api';
import { BOOKING_FINANCIAL_STATUSES, BOOKING_OPERATIONS_STATUSES } from '../../constants/statuses';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

type BookingTab = 'overview' | 'travellers' | 'services' | 'payments' | 'amendments' | 'operations' | 'documents' | 'timeline';

export default function BookingsView() {
  const { theme, can, addToast } = useAuthStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [finFilter, setFinFilter] = useState('');
  const [opsFilter, setOpsFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [quoteId, setQuoteId] = useState('');
  const [advReq, setAdvReq] = useState('0.00');
  const [advRec, setAdvRec] = useState('0.00');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BookingTab>('overview');
  const [generatedDocs, setGeneratedDocs] = useState<string[]>([]);

  // Traveller form
  const [travName, setTravName] = useState('');
  const [travNat, setTravNat] = useState('Indian');
  const [travDoc, setTravDoc] = useState('');

  // Amend modal
  const [amendOpen, setAmendOpen] = useState(false);
  const [amendReason, setAmendReason] = useState('');
  const [amendDelta, setAmendDelta] = useState('0.00');
  const [amendInstr, setAmendInstr] = useState('');

  // Cancel modal
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelCharges, setCancelCharges] = useState('0.00');

  // Schedule editor
  const [schedDate, setSchedDate] = useState('');
  const [schedAmt, setSchedAmt] = useState('');

  const { data: listRes, isLoading, isError, refetch } = useBookingsQuery({
    search: search || undefined,
    financial_status: finFilter || undefined,
    operations_status: opsFilter || undefined,
    page,
    page_size: 20,
  });
  const { data: detailRes } = useBookingDetailQuery(selectedId);
  const { data: companyRes } = useCompanyQuery();
  const { data: quotesRes } = useQuotationsQuery({ status: 'accepted', page_size: 100 });

  const createMut = useCreateBookingMutation();
  const confirmMut = useBookingActionMutation('confirm');
  const creditMut = useBookingActionMutation('approve-credit');
  const sendMut = useBookingActionMutation('send-confirmation');
  const docsMut = useBookingActionMutation('generate-documents');
  const invMut = useBookingActionMutation('generate-invoice');
  const addAmendMut = useAddBookingAmendmentMutation();
  const approveAmendMut = useAmendmentActionMutation('approve');
  const rejectAmendMut = useAmendmentActionMutation('reject');
  const addTravMut = useAddBookingTravellerMutation();
  const cancelMut = useCancelBookingMutation();
  const deleteMut = useDeleteBookingMutation();
  const schedMut = useSavePaymentScheduleMutation();
  const deleteSchedMut = useDeletePaymentScheduleMutation();

  const bookings = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const isCancelled = detail?.operations_status === 'cancelled';

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createMut.mutateAsync({
        quotation_id: quoteId,
        advance_required: advReq,
        advance_received: advRec,
      });
      setCreateOpen(false);
      setSelectedId(res.data.id);
      addToast(`Booking ${res.data.booking_no} created.`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create booking', 'error');
    }
  };

  const downloadBookingVoucherPdf = () => {
    if (!detail) return;
    generateBookingVoucherPdf(detail, toPdfCompanyMeta(companyRes?.data));
  };

  const columns: ColumnDef<BookingRecord>[] = [
    { key: 'booking_no', label: 'Booking No', render: (b) => <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{b.booking_no}</span> },
    {
      key: 'client',
      label: 'Client / Agency',
      render: (b) => (
        <div>
          <div className="font-semibold">{b.customer?.name || b.agent?.trading_name || b.lead?.contact_name || '—'}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{b.booking_type.toUpperCase()} · {formatDate(b.booking_date)}</div>
        </div>
      ),
    },
    { key: 'total', label: 'Total / Balance', render: (b) => <div><MoneyText value={b.total} className="font-bold" /><div className="text-[11px] text-slate-500 dark:text-slate-400">Bal: <MoneyText value={b.balance} /></div></div> },
    { key: 'financial_status', label: 'Financial', render: (b) => <StatusBadge status={b.financial_status} /> },
    { key: 'operations_status', label: 'Operations', render: (b) => <StatusBadge status={b.operations_status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (b) => (
        <div className="inline-flex items-center gap-1">
          <button type="button" onClick={() => { setSelectedId(b.id); setActiveTab('overview'); setGeneratedDocs([]); }} title="View Booking" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-blue-400' : 'hover:bg-slate-100 text-slate-500 hover:text-blue-600'}`}>
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('bookings', 'cancel') && (
            <button
              type="button"
              disabled={deleteMut.isPending}
              onClick={async () => {
                if (!window.confirm(`Delete booking ${b.booking_no}?`)) return;
                try {
                  await deleteMut.mutateAsync(b.id);
                  if (selectedId === b.id) setSelectedId(null);
                  addToast('Booking deleted.', 'info');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                }
              }}
              title="Delete Booking"
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const exportCols = [
    { key: 'booking_no', label: 'Booking No' },
    { key: 'booking_type', label: 'Type' },
    { key: 'total', label: 'Total', accessor: (b: BookingRecord) => formatINR(b.total) },
    { key: 'financial_status', label: 'Financial' },
    { key: 'operations_status', label: 'Operations' },
  ];

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const borderCls = isDark ? 'border-slate-800' : 'border-slate-200';
  const secBtnCls = isDark ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  const previewRefund = detail
    ? Math.max(0, Number(detail.advance_received) - Number(cancelCharges || 0))
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Briefcase className="h-6 w-6 text-blue-500" />
            Bookings
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-050..057 · Independent financial & operations statuses, amendments, and cancellations.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exportToExcelCSV('just-tours-bookings', exportCols, bookings)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Bookings', 'just-tours-bookings', exportCols, bookings)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('bookings', 'create') && (
            <button type="button" onClick={() => setCreateOpen(true)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> New Booking
            </button>
          )}
        </div>
      </div>

      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-2 ${cardBg}`}>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search booking no..." className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
        </div>
        <select value={finFilter} onChange={(e) => { setFinFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Financial Statuses</option>
          {BOOKING_FINANCIAL_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={opsFilter} onChange={(e) => { setOpsFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Operations Statuses</option>
          {BOOKING_OPERATIONS_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={bookings}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        onPageChange={setPage}
        theme={theme}
      />

      {/* Create Booking Modal */}
      {createOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <h2 className="text-base font-bold font-display">Create Booking from Accepted Quote</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <FormField label="Accepted Quotation" required>
                <select
                  required
                  value={quoteId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setQuoteId(id);
                    const q = (quotesRes?.data || []).find((item) => item.id === id);
                    if (q) {
                      const adv = (parseFloat(String(q.grand_total || '0')) * 0.25).toFixed(2);
                      setAdvReq(adv);
                      setAdvRec('0.00');
                    } else {
                      setAdvReq('0.00');
                      setAdvRec('0.00');
                    }
                  }}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                >
                  <option value="">Select Accepted Quotation</option>
                  {(quotesRes?.data || []).map((q) => (
                    <option key={q.id} value={q.id}>{q.quotation_no} Rev {q.revision_no} ({formatINR(q.grand_total)})</option>
                  ))}
                </select>
                {(quotesRes?.data || []).length === 0 && (
                  <p className="mt-1 text-[11px] text-amber-500">
                    No accepted quotations available. Mark a sent quotation as Accepted in Quotations first.
                  </p>
                )}
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Advance Required (INR)">
                  <input type="number" step="0.01" value={advReq} onChange={(e) => setAdvReq(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Advance Received (INR)">
                  <input type="number" step="0.01" value={advRec} onChange={(e) => setAdvRec(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
              </div>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCls}`}>
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3 py-1.5 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">Cancel</button>
                <button type="submit" disabled={createMut.isPending} className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">Create Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Detail Drawer (8 Tabs) */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-4xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-4 ${cardBg}`}>
            <div className={`flex items-start justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.booking_no}</h2>
                  <StatusBadge status={detail.financial_status} />
                  <StatusBadge status={detail.operations_status} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Total: <MoneyText value={detail.total} className="font-bold text-slate-900 dark:text-slate-100" /> · Balance: <MoneyText value={detail.balance} className="font-bold text-amber-700 dark:text-amber-400" />
                </p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="p-1 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>

            {/* Action Buttons (Read-only when cancelled X-13) */}
            {!isCancelled && (
              <div className={`flex flex-wrap gap-2 text-xs pb-2 border-b ${borderCls}`}>
                {detail.operations_status === 'pending' && (
                  <button
                    type="button"
                    disabled={confirmMut.isPending}
                    onClick={async () => {
                      try {
                        await confirmMut.mutateAsync(detail.id);
                        addToast('Booking confirmed.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Confirm failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                  </button>
                )}
                {can('bookings', 'approve') && !detail.credit_approved_by && (
                  <button
                    type="button"
                    disabled={creditMut.isPending}
                    onClick={async () => {
                      try {
                        await creditMut.mutateAsync(detail.id);
                        addToast('Credit approved for booking.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Credit approval failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" /> Approve Credit
                  </button>
                )}
                <button
                  type="button"
                  disabled={invMut.isPending}
                  onClick={async () => {
                    try {
                      await invMut.mutateAsync(detail.id);
                      addToast('Draft GST Invoice generated from booking.', 'success');
                      navigate('/gst');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Invoice generation failed', 'error');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                >
                  Generate Invoice
                </button>
                <button
                  type="button"
                  disabled={sendMut.isPending}
                  onClick={async () => {
                    try {
                      await sendMut.mutateAsync(detail.id);
                      addToast('Booking confirmation queued.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Send failed', 'error');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                >
                  <Send className="h-3.5 w-3.5" /> Send Confirmation
                </button>
                <button type="button" onClick={() => setAmendOpen(true)} className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer ${secBtnCls}`}>
                  <Edit3 className="h-3.5 w-3.5" /> Amend
                </button>
                <button
                  type="button"
                  disabled={docsMut.isPending}
                  onClick={async () => {
                    try {
                      const res = await docsMut.mutateAsync(detail.id);
                      setGeneratedDocs(res?.data?.documents || ['confirmation_voucher', 'itinerary_summary']);
                      setActiveTab('documents');
                      addToast('Documents generated.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Generate documents failed', 'error');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                >
                  Generate Documents
                </button>
                {can('bookings', 'cancel') && (
                  <button type="button" onClick={() => setCancelOpen(true)} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <Ban className="h-3.5 w-3.5" /> Cancel
                  </button>
                )}
              </div>
            )}

            {/* 8 Tabs */}
            <div className={`flex flex-wrap gap-1 border-b ${borderCls} pb-2`}>
              {(['overview', 'travellers', 'services', 'payments', 'amendments', 'operations', 'documents', 'timeline'] as BookingTab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    activeTab === t
                      ? 'bg-blue-600 text-white'
                      : isDark
                      ? 'text-slate-400 hover:bg-slate-800/50'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="text-xs space-y-3">
              {activeTab === 'overview' && (
                <div className="space-y-3">
                  <div className={`grid grid-cols-2 gap-3 p-3 rounded-xl border ${borderCls}`}>
                    <div><span className="text-slate-500 dark:text-slate-400">Booking Date:</span> <span className="font-mono">{formatDate(detail.booking_date)}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">Travel:</span> <span className="font-mono">{formatDate(detail.travel_start)} → {formatDate(detail.travel_end)}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">Advance Required:</span> <MoneyText value={detail.advance_required} /></div>
                    <div><span className="text-slate-500 dark:text-slate-400">Advance Received:</span> <MoneyText value={detail.advance_received} /></div>
                  </div>
                  {detail.financial_summary && (
                    <div className={`p-3 rounded-xl border space-y-2 ${Number(detail.financial_summary.booking_vs_invoice_variance) > 0 ? (isDark ? 'bg-amber-950/30 border-amber-700' : 'bg-amber-50 border-amber-300') : borderCls}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[11px] uppercase tracking-wider">Booking &amp; Invoice Settlement Reconciliation</span>
                        <StatusBadge status={detail.financial_summary.reconciliation_status} />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-[11px]">
                        <div><span className="block text-slate-400">Booking Value</span><MoneyText value={detail.financial_summary.booking_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Invoiced (Net)</span><MoneyText value={detail.financial_summary.invoiced_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Received</span><MoneyText value={detail.financial_summary.received_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Allocated</span><MoneyText value={detail.financial_summary.allocated_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Unapplied Credit</span><MoneyText value={detail.financial_summary.unapplied_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Invoice Open</span><MoneyText value={detail.financial_summary.invoice_open_balance} className="font-bold" /></div>
                      </div>
                      {Number(detail.financial_summary.booking_vs_invoice_variance) !== 0 && (
                        <div className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                          Variance: {Number(detail.financial_summary.booking_vs_invoice_variance) > 0 ? '+' : ''}
                          <MoneyText value={detail.financial_summary.booking_vs_invoice_variance} /> · {detail.financial_summary.explanation}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'travellers' && (
                <div className="space-y-3">
                  {!isCancelled && can('bookings', 'edit') && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await addTravMut.mutateAsync({
                            bookingId: detail.id,
                            payload: {
                              full_name: travName,
                              nationality: travNat || 'Indian',
                              document_ref_masked: travDoc || undefined,
                            },
                          });
                          setTravName('');
                          setTravDoc('');
                          addToast('Traveller added to booking.', 'success');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Failed to add traveller', 'error');
                        }
                      }}
                      className={`grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-xl border ${borderCls}`}
                    >
                      <input
                        required
                        minLength={2}
                        placeholder="Full Name *"
                        value={travName}
                        onChange={(e) => setTravName(e.target.value)}
                        className={`px-3 py-1.5 rounded-lg border ${inputBg}`}
                      />
                      <input
                        placeholder="Nationality"
                        value={travNat}
                        onChange={(e) => setTravNat(e.target.value)}
                        className={`px-3 py-1.5 rounded-lg border ${inputBg}`}
                      />
                      <input
                        placeholder="Passport / ID (Optional)"
                        value={travDoc}
                        onChange={(e) => setTravDoc(e.target.value)}
                        className={`px-3 py-1.5 rounded-lg border ${inputBg}`}
                      />
                      <button
                        type="submit"
                        disabled={addTravMut.isPending}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Add Traveller
                      </button>
                    </form>
                  )}
                  {detail.travellers.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">No travellers snapshotted yet.</p>
                  ) : (
                    detail.travellers.map((t) => (
                      <div key={t.id} className={`p-3 rounded-xl border ${borderCls} flex justify-between`}>
                        <span className="font-medium">{t.full_name} ({t.nationality})</span>
                        <span className="font-mono">{t.document_ref_masked || '—'}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'services' && (
                <div className="space-y-2">
                  {detail.services.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">No services attached to this booking yet.</p>
                  ) : (
                    detail.services.map((s) => (
                      <div key={s.id} className={`p-3 rounded-xl border ${borderCls} flex justify-between`}>
                        <span>{s.description} ({s.service_type})</span>
                        <MoneyText value={s.selling_value} className="font-semibold" />
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'payments' && (() => {
                const scheduledTotal = detail.payment_schedules.reduce((sum, ps) => sum + Number(ps.amount || 0), 0);
                const unscheduledBalance = Math.max(0, Number(detail.balance || 0) - scheduledTotal);
                const sortedSchedules = [...detail.payment_schedules].sort((a, b) => a.due_date.localeCompare(b.due_date));
                return (
                <div className="space-y-3">
                  {detail.financial_summary && (
                    <div className={`p-3 rounded-xl border space-y-1.5 text-[11px] ${Number(detail.financial_summary.booking_vs_invoice_variance) > 0 ? (isDark ? 'bg-amber-950/30 border-amber-700' : 'bg-amber-50 border-amber-300') : borderCls}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold uppercase tracking-wider">Settlement Summary</span>
                        <StatusBadge status={detail.financial_summary.reconciliation_status} />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        <div><span className="block text-slate-400">Booking</span><MoneyText value={detail.financial_summary.booking_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Invoiced</span><MoneyText value={detail.financial_summary.invoiced_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Received</span><MoneyText value={detail.financial_summary.received_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Allocated</span><MoneyText value={detail.financial_summary.allocated_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Unapplied</span><MoneyText value={detail.financial_summary.unapplied_total} className="font-bold" /></div>
                        <div><span className="block text-slate-400">Open Balance</span><MoneyText value={detail.financial_summary.invoice_open_balance} className="font-bold" /></div>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">{detail.financial_summary.explanation}</div>
                    </div>
                  )}
                  {!isCancelled && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await schedMut.mutateAsync({
                            id: detail.id,
                            mode: 'append',
                            items: [{ due_date: schedDate, amount: schedAmt }],
                          });
                          setSchedDate('');
                          setSchedAmt('');
                          addToast('Payment installment scheduled.', 'success');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Failed to schedule payment', 'error');
                        }
                      }}
                      className="flex flex-wrap gap-2"
                    >
                      <input required type="date" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} className={`px-3 py-1.5 rounded-lg border ${inputBg}`} />
                      <input required type="number" step="0.01" min="0.01" placeholder="Amount INR" value={schedAmt} onChange={(e) => setSchedAmt(e.target.value)} className={`px-3 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                      <button type="submit" disabled={schedMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">+ Schedule Payment</button>
                      <button type="button" onClick={() => navigate('/settlement')} className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer ${secBtnCls}`}>
                        <ExternalLink className="h-3.5 w-3.5" /> Record Receipt
                      </button>
                    </form>
                  )}

                  {detail.payment_schedules.length > 0 && (
                    <div className={`px-3 py-2 rounded-xl border ${borderCls} flex flex-wrap items-center justify-between gap-2 text-[11px]`}>
                      <span>
                        Scheduled ({detail.payment_schedules.length} installment{detail.payment_schedules.length > 1 ? 's' : ''}):{' '}
                        <MoneyText value={scheduledTotal.toFixed(2)} className="font-bold text-blue-600 dark:text-blue-400" />
                      </span>
                      <span>
                        Unscheduled Balance:{' '}
                        <MoneyText value={unscheduledBalance.toFixed(2)} className="font-bold text-amber-600 dark:text-amber-400" />
                      </span>
                    </div>
                  )}

                  {sortedSchedules.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">No payment schedule installments added yet.</p>
                  ) : (
                    sortedSchedules.map((ps, idx) => (
                      <div key={ps.id} className={`p-3 rounded-xl border ${borderCls} flex flex-wrap justify-between items-center gap-2`}>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            #{idx + 1}
                          </span>
                          <span className="font-mono">{formatDate(ps.due_date)}</span>
                        </div>
                        <MoneyText value={ps.amount} className="font-semibold" />
                        <div className="flex items-center gap-2">
                          <StatusBadge status={ps.status} />
                          {!isCancelled && ps.status !== 'paid' && can('bookings', 'edit') && (
                            <button
                              type="button"
                              disabled={deleteSchedMut.isPending}
                              onClick={async () => {
                                try {
                                  await deleteSchedMut.mutateAsync({ bookingId: detail.id, scheduleId: ps.id });
                                  addToast('Scheduled installment removed.', 'info');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Failed to remove installment', 'error');
                                }
                              }}
                              className="text-[11px] text-rose-500 hover:underline cursor-pointer disabled:opacity-50"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                );
              })()}

              {activeTab === 'amendments' && (
                <div className="space-y-2">
                  {detail.amendments.length === 0 ? (
                    <div className={`p-3 rounded-xl border ${borderCls} flex items-center justify-between`}>
                      <span className="text-slate-500 dark:text-slate-400">No amendments requested for this booking.</span>
                      {!isCancelled && (
                        <button type="button" onClick={() => setAmendOpen(true)} className="px-3 py-1 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer">
                          Request Amendment
                        </button>
                      )}
                    </div>
                  ) : (
                    detail.amendments.map((a) => (
                      <div key={a.id} className={`p-3 rounded-xl border ${borderCls} space-y-1.5`}>
                        <div className="flex justify-between items-center">
                          <span className="font-semibold">Amendment #{a.amendment_no}: {a.reason}</span>
                          <StatusBadge status={a.approval_status} />
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">Delta: <MoneyText value={a.amount_delta} /></div>
                        {a.approval_status === 'pending' && can('bookings', 'approve') && (
                          <div className="flex gap-2 pt-1">
                            <button
                              type="button"
                              disabled={approveAmendMut.isPending}
                              onClick={async () => {
                                try {
                                  await approveAmendMut.mutateAsync(a.id);
                                  addToast('Amendment approved & booking updated.', 'success');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Approve failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={rejectAmendMut.isPending}
                              onClick={async () => {
                                try {
                                  await rejectAmendMut.mutateAsync(a.id);
                                  addToast('Amendment rejected.', 'info');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Reject failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded bg-rose-600/15 text-rose-700 dark:text-rose-400 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <XCircle className="h-3 w-3" /> Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'operations' && (
                <div className={`p-3 rounded-xl border ${borderCls} space-y-2`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span>Operations status:</span>
                      <StatusBadge status={detail.operations_status} />
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/operations')}
                      className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer ${secBtnCls}`}
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Open Operations & Reservations
                    </button>
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Services: <strong>{detail.services.length}</strong> · Travellers: <strong>{detail.travellers.length}</strong>
                  </div>
                  {detail.cancellation && (
                    <div className="mt-2 text-rose-700 dark:text-rose-400">
                      Cancelled: {detail.cancellation.reason} · Charges: <MoneyText value={detail.cancellation.charges} /> · Refund Due: <MoneyText value={detail.cancellation.refund_due} />
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'documents' && (() => {
                const voucherCards: Array<{
                  cat: VoucherCategory;
                  title: string;
                  subtitle: string;
                  btnClass: string;
                  badgeClass: string;
                }> = [
                  {
                    cat: 'flight',
                    title: 'Flight / Air Ticket Voucher',
                    subtitle: 'PNR, flight segments, baggage & airport check-in instructions.',
                    btnClass: 'bg-blue-700 hover:bg-blue-600 text-white',
                    badgeClass: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
                  },
                  {
                    cat: 'hotel',
                    title: 'Hotel Reservation Voucher',
                    subtitle: 'Property, room plan, check-in/out times & guest manifest.',
                    btnClass: 'bg-emerald-700 hover:bg-emerald-600 text-white',
                    badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                  },
                  {
                    cat: 'vehicle',
                    title: 'Vehicle / Transfer Voucher',
                    subtitle: 'Assigned cab/coach, pickup instructions & driver coordination.',
                    btnClass: 'bg-amber-700 hover:bg-amber-600 text-white',
                    badgeClass: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
                  },
                  {
                    cat: 'activity',
                    title: 'Activity / Excursion Voucher',
                    subtitle: 'Sightseeing, events, reporting time & venue instructions.',
                    btnClass: 'bg-violet-700 hover:bg-violet-600 text-white',
                    badgeClass: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
                  },
                ];
                const counts = voucherCards.reduce<Record<VoucherCategory, number>>(
                  (acc, vc) => {
                    acc[vc.cat] = detail.services.filter(
                      (s) => classifyVoucherCategory(s.service_type, s.description) === vc.cat
                    ).length;
                    return acc;
                  },
                  { flight: 0, hotel: 0, vehicle: 0, activity: 0 }
                );
                const availableCards = voucherCards.filter((vc) => counts[vc.cat] > 0);
                const companyMeta = toPdfCompanyMeta(companyRes?.data);

                return (
                <div className={`p-3 rounded-xl border ${borderCls} space-y-3`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-xs">Service-Wise Confirmation Vouchers</div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Separate vouchers per service type (Flight, Hotel, Vehicle, Activity) · <strong>Zero pricing displayed</strong>.
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableCards.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            availableCards.forEach((vc) =>
                              generateCategorizedBookingVoucherPdf(detail, vc.cat, companyMeta)
                            );
                            addToast(`Downloaded ${availableCards.length} separate service vouchers.`, 'success');
                          }}
                          className="no-print px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" /> Download All ({availableCards.length})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={downloadBookingVoucherPdf}
                        className="no-print px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" /> Summary Voucher
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className={`no-print px-3 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1 cursor-pointer ${secBtnCls}`}
                      >
                        <Printer className="h-3.5 w-3.5" /> Print
                      </button>
                    </div>
                  </div>

                  {availableCards.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {availableCards.map((vc) => (
                        <div key={vc.cat} className={`p-3 rounded-xl border ${borderCls} flex flex-col justify-between gap-2.5`}>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-xs">{vc.title}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${vc.badgeClass}`}>
                                {counts[vc.cat]} item{counts[vc.cat] > 1 ? 's' : ''}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{vc.subtitle}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              generateCategorizedBookingVoucherPdf(detail, vc.cat, companyMeta);
                              addToast(`${vc.title} downloaded (no pricing shown).`, 'success');
                            }}
                            className={`no-print w-full px-3 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${vc.btnClass}`}
                          >
                            <Download className="h-3.5 w-3.5" /> Download {vc.cat.charAt(0).toUpperCase() + vc.cat.slice(1)} Voucher
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      No booked services attached yet. Add services to generate separate Flight, Hotel, Vehicle, or Activity vouchers.
                    </p>
                  )}

                  {generatedDocs.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {generatedDocs.map((docName) => (
                        <span key={docName} className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-[11px] font-semibold">
                          ✓ {docName.replace(/_/g, ' ')}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                );
              })()}

              {activeTab === 'timeline' && (
                <div className="space-y-2">
                  {detail.status_history.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400">No status history recorded yet.</p>
                  ) : (
                    detail.status_history.map((h) => (
                      <div key={h.id} className={`p-2.5 rounded-xl border ${borderCls} flex justify-between`}>
                        <span>{h.status_type}: {h.from_status || 'init'} → {h.to_status} {h.remarks ? `(${h.remarks})` : ''}</span>
                        <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">{formatDate(h.occurred_at, true)}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Amend Modal */}
      {amendOpen && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <h3 className="text-base font-bold font-display">Amend {detail.booking_no}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await addAmendMut.mutateAsync({
                    id: detail.id,
                    payload: { reason: amendReason, amount_delta: amendDelta, new_values: { special_instructions: amendInstr } },
                  });
                  setAmendOpen(false);
                  setAmendReason('');
                  setAmendDelta('0.00');
                  setAmendInstr('');
                  addToast('Amendment submitted for approval.', 'info');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Amendment failed', 'error');
                }
              }}
              className="mt-4 space-y-3"
            >
              <FormField label="Reason" required><input required value={amendReason} onChange={(e) => setAmendReason(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} /></FormField>
              <FormField label="Amount Delta (INR)"><input type="number" step="0.01" value={amendDelta} onChange={(e) => setAmendDelta(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} /></FormField>
              <FormField label="New Instructions"><input value={amendInstr} onChange={(e) => setAmendInstr(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} /></FormField>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setAmendOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Submit Amendment</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {cancelOpen && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <h3 className="text-base font-bold font-display">Cancel {detail.booking_no}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await cancelMut.mutateAsync({ id: detail.id, reason: cancelReason, charges: cancelCharges });
                  setCancelOpen(false);
                  addToast('Booking cancelled (history preserved).', 'info');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Cancel failed', 'error');
                }
              }}
              className="mt-4 space-y-3"
            >
              <FormField label="Cancellation Reason" required><textarea required value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} /></FormField>
              <FormField label="Cancellation Charges (INR)"><input type="number" step="0.01" min="0" value={cancelCharges} onChange={(e) => setCancelCharges(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} /></FormField>
              <div className={`p-3 rounded-xl border text-xs ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                Refund Due Preview: <MoneyText value={previewRefund} className="font-bold text-emerald-500" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCancelOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Back</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold">Confirm Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
