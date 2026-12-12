import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, Plus, Search, Download, FileText, Eye, CheckCircle2, ShieldCheck, Send, Edit3, Ban, X } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  BookingRecord,
  useAddBookingAmendmentMutation,
  useAmendmentActionMutation,
  useBookingActionMutation,
  useBookingDetailQuery,
  useBookingsQuery,
  useCancelBookingMutation,
  useCreateBookingMutation,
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
  const [advReq, setAdvReq] = useState('5000.00');
  const [advRec, setAdvRec] = useState('5000.00');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<BookingTab>('overview');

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
  const { data: quotesRes } = useQuotationsQuery({ status: 'accepted', page_size: 100 });

  const createMut = useCreateBookingMutation();
  const confirmMut = useBookingActionMutation('confirm');
  const creditMut = useBookingActionMutation('approve-credit');
  const sendMut = useBookingActionMutation('send-confirmation');
  const docsMut = useBookingActionMutation('generate-documents');
  const invMut = useBookingActionMutation('generate-invoice');
  const addAmendMut = useAddBookingAmendmentMutation();
  const approveAmendMut = useAmendmentActionMutation('approve');
  const cancelMut = useCancelBookingMutation();
  const schedMut = useSavePaymentScheduleMutation();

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

  const columns: ColumnDef<BookingRecord>[] = [
    { key: 'booking_no', label: 'Booking No', render: (b) => <span className="font-mono font-semibold text-blue-400">{b.booking_no}</span> },
    {
      key: 'client',
      label: 'Client / Agency',
      render: (b) => (
        <div>
          <div className="font-semibold">{b.customer?.name || b.agent?.trading_name || '—'}</div>
          <div className="text-[11px] text-slate-400 font-mono">{b.booking_type} · {formatDate(b.booking_date)}</div>
        </div>
      ),
    },
    { key: 'total', label: 'Total / Balance', render: (b) => <div><MoneyText value={b.total} className="font-bold" /><div className="text-[11px] text-slate-400">Bal: <MoneyText value={b.balance} /></div></div> },
    { key: 'financial_status', label: 'Financial', render: (b) => <StatusBadge status={b.financial_status} /> },
    { key: 'operations_status', label: 'Operations', render: (b) => <StatusBadge status={b.operations_status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (b) => (
        <button type="button" onClick={() => { setSelectedId(b.id); setActiveTab('overview'); }} title="View Booking" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-blue-400 cursor-pointer">
          <Eye className="h-3.5 w-3.5" />
        </button>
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
          <button type="button" onClick={() => exportToExcelCSV('just-tours-bookings', exportCols, bookings)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Bookings', 'just-tours-bookings', exportCols, bookings)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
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
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold font-display">Create Booking from Accepted Quote</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <FormField label="Accepted Quotation" required>
                <select required value={quoteId} onChange={(e) => setQuoteId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Accepted Quotation</option>
                  {(quotesRes?.data || []).map((q) => (
                    <option key={q.id} value={q.id}>{q.quotation_no} Rev {q.revision_no} ({formatINR(q.grand_total)})</option>
                  ))}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Advance Required (INR)">
                  <input type="number" step="0.01" value={advReq} onChange={(e) => setAdvReq(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Advance Received (INR)">
                  <input type="number" step="0.01" value={advRec} onChange={(e) => setAdvRec(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Create Booking</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Booking Detail Drawer (8 Tabs) */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-4xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-4 ${cardBg}`}>
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.booking_no}</h2>
                  <StatusBadge status={detail.financial_status} />
                  <StatusBadge status={detail.operations_status} />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Total: <MoneyText value={detail.total} className="font-bold text-slate-200" /> · Balance: <MoneyText value={detail.balance} className="font-bold text-amber-400" />
                </p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)}><X className="h-4 w-4" /></button>
            </div>

            {/* Action Buttons (Read-only when cancelled X-13) */}
            {!isCancelled && (
              <div className="flex flex-wrap gap-2 text-xs pb-2 border-b border-slate-800">
                {detail.operations_status === 'pending' && (
                  <button type="button" onClick={() => confirmMut.mutate(detail.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                  </button>
                )}
                {can('bookings', 'approve') && !detail.credit_approved_by && (
                  <button type="button" onClick={() => creditMut.mutate(detail.id)} className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <ShieldCheck className="h-3.5 w-3.5" /> Approve Credit
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await invMut.mutateAsync(detail.id);
                    addToast('success', 'Draft GST Invoice generated from booking');
                    navigate('/gst');
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-800 cursor-pointer"
                >
                  Generate Invoice
                </button>
                <button type="button" onClick={() => sendMut.mutate(detail.id)} className="px-3 py-1.5 rounded-lg border border-slate-800 inline-flex items-center gap-1 cursor-pointer"><Send className="h-3.5 w-3.5" /> Send Confirmation</button>
                <button type="button" onClick={() => setAmendOpen(true)} className="px-3 py-1.5 rounded-lg border border-slate-800 inline-flex items-center gap-1 cursor-pointer"><Edit3 className="h-3.5 w-3.5" /> Amend</button>
                <button type="button" onClick={() => docsMut.mutate(detail.id)} className="px-3 py-1.5 rounded-lg border border-slate-800 cursor-pointer">Generate Documents</button>
                {can('bookings', 'cancel') && (
                  <button type="button" onClick={() => setCancelOpen(true)} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <Ban className="h-3.5 w-3.5" /> Cancel
                  </button>
                )}
              </div>
            )}

            {/* 8 Tabs */}
            <div className="flex flex-wrap gap-1 border-b border-slate-800 pb-2">
              {(['overview', 'travellers', 'services', 'payments', 'amendments', 'operations', 'documents', 'timeline'] as BookingTab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setActiveTab(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                    activeTab === t ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800/50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="text-xs space-y-3">
              {activeTab === 'overview' && (
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl border border-slate-800">
                  <div><span className="text-slate-400">Booking Date:</span> <span className="font-mono">{formatDate(detail.booking_date)}</span></div>
                  <div><span className="text-slate-400">Travel:</span> <span className="font-mono">{formatDate(detail.travel_start)} → {formatDate(detail.travel_end)}</span></div>
                  <div><span className="text-slate-400">Advance Required:</span> <MoneyText value={detail.advance_required} /></div>
                  <div><span className="text-slate-400">Advance Received:</span> <MoneyText value={detail.advance_received} /></div>
                </div>
              )}

              {activeTab === 'travellers' && (
                <div className="space-y-2">
                  {detail.travellers.length === 0 ? <p className="text-slate-400">No travellers snapshotted yet.</p> : detail.travellers.map((t) => (
                    <div key={t.id} className="p-3 rounded-xl border border-slate-800 flex justify-between">
                      <span>{t.full_name} ({t.nationality})</span>
                      <span className="font-mono">{t.document_ref_masked || '—'}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'services' && (
                <div className="space-y-2">
                  {detail.services.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl border border-slate-800 flex justify-between">
                      <span>{s.description} ({s.service_type})</span>
                      <MoneyText value={s.selling_value} className="font-semibold" />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'payments' && (
                <div className="space-y-3">
                  {!isCancelled && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await schedMut.mutateAsync({ id: detail.id, items: [{ due_date: schedDate, amount: schedAmt }] });
                        addToast('Payment schedule updated.', 'success');
                      }}
                      className="flex gap-2"
                    >
                      <input required type="date" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} className={`px-3 py-1.5 rounded-lg border ${inputBg}`} />
                      <input required type="number" step="0.01" placeholder="Amount INR" value={schedAmt} onChange={(e) => setSchedAmt(e.target.value)} className={`px-3 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                      <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold">Schedule Payment</button>
                    </form>
                  )}
                  {detail.payment_schedules.map((ps) => (
                    <div key={ps.id} className="p-3 rounded-xl border border-slate-800 flex justify-between">
                      <span className="font-mono">{formatDate(ps.due_date)}</span>
                      <MoneyText value={ps.amount} />
                      <StatusBadge status={ps.status} />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'amendments' && (
                <div className="space-y-2">
                  {detail.amendments.map((a) => (
                    <div key={a.id} className="p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="flex justify-between">
                        <span className="font-semibold">Amendment #{a.amendment_no}: {a.reason}</span>
                        <StatusBadge status={a.approval_status} />
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">Delta: <MoneyText value={a.amount_delta} /></div>
                      {a.approval_status === 'pending' && can('bookings', 'approve') && (
                        <button type="button" onClick={() => approveAmendMut.mutate(a.id)} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px]">Approve</button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'operations' && (
                <div className="p-3 rounded-xl border border-slate-800">
                  Operations status: <StatusBadge status={detail.operations_status} />
                  {detail.cancellation && (
                    <div className="mt-2 text-rose-400">
                      Cancelled: {detail.cancellation.reason} · Charges: <MoneyText value={detail.cancellation.charges} /> · Refund Due: <MoneyText value={detail.cancellation.refund_due} />
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="p-3 rounded-xl border border-slate-800 text-slate-400">
                  Confirmation vouchers and itinerary summaries are generated via "Generate Documents".
                </div>
              )}

              {activeTab === 'timeline' && (
                <div className="space-y-2">
                  {detail.status_history.map((h) => (
                    <div key={h.id} className="p-2.5 rounded-xl border border-slate-800/60 flex justify-between">
                      <span>{h.status_type}: {h.from_status || 'init'} → {h.to_status} {h.remarks ? `(${h.remarks})` : ''}</span>
                      <span className="font-mono text-[10px] text-slate-400">{formatDate(h.occurred_at, true)}</span>
                    </div>
                  ))}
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
                await addAmendMut.mutateAsync({
                  id: detail.id,
                  payload: { reason: amendReason, amount_delta: amendDelta, new_values: { special_instructions: amendInstr } },
                });
                setAmendOpen(false);
                addToast('Amendment submitted for approval.', 'info');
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
                await cancelMut.mutateAsync({ id: detail.id, reason: cancelReason, charges: cancelCharges });
                setCancelOpen(false);
                addToast('Booking cancelled (history preserved).', 'info');
              }}
              className="mt-4 space-y-3"
            >
              <FormField label="Cancellation Reason" required><textarea required value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} /></FormField>
              <FormField label="Cancellation Charges (INR)"><input type="number" step="0.01" min="0" value={cancelCharges} onChange={(e) => setCancelCharges(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} /></FormField>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                Refund Due Preview: <MoneyText value={previewRefund} className="font-bold text-emerald-400" />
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
