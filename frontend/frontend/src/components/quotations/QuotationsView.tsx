import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileCheck, Plus, Search, Download, FileText, Eye, Calculator, Send, GitBranch, CheckCircle2, AlertTriangle, X, Layers, Trash2, Sparkles } from 'lucide-react';
import { generateQuotationPdf } from '../../utils/pdfDocuments';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  QuotationItemRecord,
  QuotationRecord,
  useCalculateQuotationMutation,
  useCreateQuotationMutation,
  useDeleteQuotationMutation,
  useQuotationActionMutation,
  useQuotationDetailQuery,
  useQuotationsQuery,
  useSendQuotationMutation,
} from '../../api/useStep7Api';
import { useLeadsQuery } from '../../api/useStep5Api';
import { usePackagesQuery } from '../../api/useStep6Api';
import PackageSuggestionsPanel from './PackageSuggestionsPanel';
import { useCreateBookingMutation } from '../../api/useStep8Api';
import { useTaxCodesQuery } from '../../api/useStep11Api';
import { QUOTATION_STATUSES } from '../../constants/statuses';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR, toLocalDateInputValue } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function QuotationsView() {
  const { theme, can, user, addToast } = useAuthStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [leadId, setLeadId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [issueDate, setIssueDate] = useState(() => toLocalDateInputValue(0));
  const [validUntil, setValidUntil] = useState(() => toLocalDateInputValue(7));
  const [terms, setTerms] = useState('Standard booking & cancellation terms apply.');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftItems, setDraftItems] = useState<QuotationItemRecord[]>([]);

  const { data: listRes, isLoading, isError, refetch } = useQuotationsQuery({
    search: search || undefined,
    status: statusFilter || undefined,
    page,
    page_size: 20,
  });
  const { data: taxCodesRes } = useTaxCodesQuery();
  const taxCodes = taxCodesRes?.data || [];
  const { data: detailRes } = useQuotationDetailQuery(selectedId);
  const { data: leadsRes } = useLeadsQuery({ page_size: 100 });
  const { data: pkgRes } = usePackagesQuery({ page_size: 100 });
  const selectedLead = (leadsRes?.data || []).find((l) => l.id === leadId) || null;
  const leadDurationDays =
    selectedLead?.travel_start && selectedLead?.travel_end
      ? Math.max(
          1,
          Math.round(
            (new Date(selectedLead.travel_end).getTime() - new Date(selectedLead.travel_start).getTime()) / 86_400_000
          ) + 1
        )
      : null;

  const createMut = useCreateQuotationMutation();
  const calcMut = useCalculateQuotationMutation();
  const submitAppMut = useQuotationActionMutation('submit-approval');
  const approveMut = useQuotationActionMutation('approve');
  const reviseMut = useQuotationActionMutation('revise');
  const withdrawMut = useQuotationActionMutation('withdraw');
  const acceptMut = useQuotationActionMutation('accept');
  const sendMut = useSendQuotationMutation();
  const deleteMut = useDeleteQuotationMutation();
  const createBookingMut = useCreateBookingMutation();

  const quotations = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const revisions = detailRes?.meta?.revisions || [];
  const requiresApproval = detailRes?.meta?.requires_approval || false;
  const latestRev = revisions[0]?.revision_no ?? detail?.revision_no ?? 1;
  const isOlderRevision = Boolean(detail && detail.revision_no < latestRev);

  useEffect(() => {
    if (detail?.items) {
      setDraftItems(detail.items);
    }
  }, [detail]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createMut.mutateAsync({
        lead_id: leadId,
        package_id: packageId || null,
        issue_date: issueDate,
        valid_until: validUntil,
        terms,
      });
      setCreateOpen(false);
      setSelectedId(res.data.id);
      addToast(`Quotation ${res.data.quotation_no} created.`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create quotation', 'error');
    }
  };

  const downloadQuotePdf = () => {
    if (!detail) return;
    generateQuotationPdf(detail);
  };

  const columns: ColumnDef<QuotationRecord>[] = [
    {
      key: 'quotation_no',
      label: 'Quotation No',
      render: (q) => (
        <div>
          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{q.quotation_no}</span>
          <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded font-mono ${isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700 border border-slate-200'}`}>R{q.revision_no}</span>
        </div>
      ),
    },
    {
      key: 'client',
      label: 'Lead / Client',
      render: (q) => <span>{q.lead?.contact_name || q.customer?.name || q.agent?.trading_name || '—'}</span>,
    },
    { key: 'valid_until', label: 'Valid Until', render: (q) => <span className="font-mono">{formatDate(q.valid_until)}</span> },
    { key: 'grand_total', label: 'Grand Total', render: (q) => <MoneyText value={q.grand_total} className="font-bold text-emerald-700 dark:text-emerald-400" /> },
    { key: 'status', label: 'Status', render: (q) => <StatusBadge status={q.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (q) => (
        <div className="inline-flex items-center gap-1.5">
          <Link
            to={`/quotations/${q.id}`}
            title="Open Itinerary Builder"
            className="px-2 py-1 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 hover:bg-blue-600/25 text-[11px] font-semibold inline-flex items-center gap-1"
          >
            <Layers className="h-3 w-3" /> Builder
          </Link>
          <button type="button" onClick={() => setSelectedId(q.id)} title="Quick View" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-blue-400' : 'hover:bg-slate-100 text-slate-500 hover:text-blue-600'}`}>
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('quotations', 'edit') && (
            <button
              type="button"
              disabled={deleteMut.isPending}
              onClick={async () => {
                if (!window.confirm(`Delete proposal ${q.quotation_no}?`)) return;
                try {
                  await deleteMut.mutateAsync(q.id);
                  if (selectedId === q.id) setSelectedId(null);
                  addToast('Quotation deleted.', 'info');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                }
              }}
              title="Delete Quotation"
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
    { key: 'quotation_no', label: 'Quotation No' },
    { key: 'revision_no', label: 'Rev' },
    { key: 'grand_total', label: 'Grand Total', accessor: (q: QuotationRecord) => formatINR(q.grand_total) },
    { key: 'status', label: 'Status' },
  ];

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const borderCls = isDark ? 'border-slate-800' : 'border-slate-200';
  const secBtnCls = isDark ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <FileCheck className="h-6 w-6 text-blue-500" />
            Quotations
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-043..047 · Immutable revisions, approval limits, client PDF, and acceptance.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exportToExcelCSV('just-tours-quotations', exportCols, quotations)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Quotations', 'just-tours-quotations', exportCols, quotations)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('quotations', 'create') && can('files', 'create') && (
            <Link to="/ai/itinerary-generator" className="px-3.5 py-2 rounded-xl border border-sky-500/40 text-sky-500 hover:bg-sky-500/10 text-xs font-semibold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Import Doc (AI)
            </Link>
          )}
          {can('quotations', 'create') && (
            <button type="button" onClick={() => setCreateOpen(true)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> Create Quotation
            </button>
          )}
        </div>
      </div>

      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-2 ${cardBg}`}>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search quotation no..." className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Statuses</option>
          {QUOTATION_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={quotations}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        onPageChange={setPage}
        theme={theme}
      />

      {/* Create Quotation Modal */}
      {createOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <h2 className="text-base font-bold font-display">Create Quotation</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <FormField label="Linked Lead" required>
                <select required value={leadId} onChange={(e) => setLeadId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Lead</option>
                  {(leadsRes?.data || []).map((l) => <option key={l.id} value={l.id}>{l.lead_no} — {l.contact_name}</option>)}
                </select>
              </FormField>
              <FormField label="Insert / Snapshot from Existing Package (optional)">
                <div className="space-y-2">
                  {packageId && (
                    <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-blue-600/10 border border-blue-500/30 text-xs">
                      <span className="truncate font-semibold text-blue-600 dark:text-blue-400">
                        Selected: {(() => {
                          const p = (pkgRes?.data || []).find((x) => x.id === packageId);
                          return p ? `${p.package_code} — ${p.name}` : 'Selected package';
                        })()}
                      </span>
                      <button
                        type="button"
                        onClick={() => setPackageId('')}
                        className="text-[11px] text-slate-500 hover:text-rose-500 font-semibold cursor-pointer ml-2"
                      >
                        Clear
                      </button>
                    </div>
                  )}
                  <PackageSuggestionsPanel
                    selectedPackageId={packageId}
                    destinationHint={selectedLead?.destination_name}
                    durationDaysHint={leadDurationDays}
                    theme={theme}
                    actionLabel="Use Package"
                    onSelect={(pkg) => setPackageId(packageId === pkg.id ? '' : pkg.id)}
                  />
                </div>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Issue Date" required>
                  <input
                    type="date"
                    required
                    value={issueDate}
                    onChange={(e) => {
                      const nextIssue = e.target.value;
                      setIssueDate(nextIssue);
                      if (validUntil && nextIssue && validUntil < nextIssue) {
                        setValidUntil(nextIssue);
                      }
                    }}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                </FormField>
                <FormField label="Valid Until" required>
                  <input type="date" required min={issueDate || undefined} value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
              </div>
              <FormField label="Terms">
                <textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCls}`}>
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer">Cancel</button>
                <button type="submit" disabled={createMut.isPending} className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quotation Builder & Revision Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-4xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-5 ${cardBg}`}>
            <div className={`flex items-start justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.quotation_no} · Rev {detail.revision_no}</h2>
                  <StatusBadge status={detail.status} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Valid Until: <span className="font-mono">{formatDate(detail.valid_until)}</span> · Grand Total: <MoneyText value={detail.grand_total} className="text-emerald-700 dark:text-emerald-400 font-bold" />
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/quotations/${detail.id}`}
                  className="px-3 py-1.5 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 hover:bg-blue-600/25 text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Layers className="h-3.5 w-3.5" /> Open Builder
                </Link>
                <button type="button" onClick={() => setSelectedId(null)} className="p-1 cursor-pointer"><X className="h-4 w-4" /></button>
              </div>
            </div>

            {requiresApproval && detail.status !== 'approved' && (
              <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between">
                <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Discount exceeds approval limit. Manager approval required before sending.</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={submitAppMut.isPending}
                    onClick={async () => {
                      try {
                        await submitAppMut.mutateAsync({ id: detail.id });
                        addToast('Submitted for approval.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Submit failed', 'error');
                      }
                    }}
                    className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Submit Approval
                  </button>
                  {can('quotations', 'approve') && detail.prepared_by !== user?.id && (
                    <button
                      type="button"
                      disabled={approveMut.isPending}
                      onClick={async () => {
                        try {
                          await approveMut.mutateAsync({ id: detail.id });
                          addToast('Quotation approved.', 'success');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Approve failed', 'error');
                        }
                      }}
                      className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 text-xs">
              {!isOlderRevision && (
                <>
                  <button
                    type="button"
                    disabled={calcMut.isPending}
                    onClick={async () => {
                      try {
                        await calcMut.mutateAsync({ id: detail.id, items: draftItems });
                        addToast('Quotation totals recalculated.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Calculate failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Calculator className="h-3.5 w-3.5" /> Calculate
                  </button>
                  <button
                    type="button"
                    disabled={sendMut.isPending}
                    onClick={async () => {
                      try {
                        await sendMut.mutateAsync({ id: detail.id, channel: 'email' });
                        addToast('Quotation sent via Email.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Send Email failed', 'error');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                  >
                    <Send className="h-3.5 w-3.5" /> Send Email
                  </button>
                  <button
                    type="button"
                    disabled={sendMut.isPending}
                    onClick={async () => {
                      try {
                        await sendMut.mutateAsync({ id: detail.id, channel: 'whatsapp' });
                        addToast('Quotation sent via WhatsApp.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Send WhatsApp failed', 'error');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                  >
                    <Send className="h-3.5 w-3.5" /> Send WhatsApp
                  </button>
                  <button
                    type="button"
                    disabled={reviseMut.isPending}
                    onClick={async () => {
                      try {
                        const r = await reviseMut.mutateAsync({ id: detail.id });
                        setSelectedId(r.data.id);
                        addToast(`Created Revision R${r.data.revision_no}.`, 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Revise failed', 'error');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                  >
                    <GitBranch className="h-3.5 w-3.5" /> Revise
                  </button>
                  <button
                    type="button"
                    disabled={detail.status === 'accepted' || detail.status === 'withdrawn' || acceptMut.isPending}
                    onClick={async () => {
                      try {
                        await acceptMut.mutateAsync({ id: detail.id });
                        addToast('Quotation marked as Accepted.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Accept failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                  </button>
                  <button
                    type="button"
                    disabled={detail.status === 'withdrawn' || withdrawMut.isPending}
                    onClick={async () => {
                      try {
                        await withdrawMut.mutateAsync({ id: detail.id });
                        addToast('Quotation withdrawn.', 'info');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Withdraw failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 font-semibold cursor-pointer disabled:opacity-40"
                  >
                    Withdraw
                  </button>
                </>
              )}
              <button type="button" onClick={downloadQuotePdf} className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer ${secBtnCls}`}>
                <Download className="h-3.5 w-3.5" /> Download PDF
              </button>
              <button
                type="button"
                disabled={detail.status !== 'accepted' || createBookingMut.isPending}
                onClick={async () => {
                  try {
                    await createBookingMut.mutateAsync({
                      booking_type: detail.agent_id ? 'B2B' : 'B2C',
                      lead_id: detail.lead_id,
                      quotation_id: detail.id,
                      agent_id: detail.agent_id || undefined,
                      customer_id: detail.customer_id || undefined,
                      booking_date: new Date().toISOString().slice(0, 10),
                      travel_start: detail.travel_start || undefined,
                      travel_end: detail.travel_end || undefined,
                      selling_value: detail.taxable_total || detail.subtotal,
                      discount: detail.discount_total || '0.00',
                      tax: detail.tax_total || '0.00',
                      total: detail.grand_total,
                    });
                    addToast('Booking created from accepted quotation!', 'success');
                    setSelectedId(null);
                    navigate('/bookings');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Conversion failed', 'error');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold disabled:opacity-40 cursor-pointer"
              >
                Convert to Booking
              </button>
            </div>

            {/* Service Lines */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Service Lines</h3>
                {!isOlderRevision && (
                  <button
                    type="button"
                    onClick={() => setDraftItems([...draftItems, { service_type: 'hotel', description: 'New Service', qty: '1', unit_rate: '1000.00', discount: '0.00', tax_amount: '0.00' }])}
                    className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                  >
                    + Add Line
                  </button>
                )}
              </div>
              {draftItems.map((it, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center text-xs">
                  <input disabled={isOlderRevision} value={it.description} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], description: e.target.value }; setDraftItems(c); }} className={`col-span-3 px-2.5 py-1.5 rounded-lg border ${inputBg}`} />
                  <input disabled={isOlderRevision} type="number" step="0.01" value={it.qty} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], qty: e.target.value }; setDraftItems(c); }} className={`col-span-2 px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input disabled={isOlderRevision} type="number" step="0.01" value={it.unit_rate} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], unit_rate: e.target.value }; setDraftItems(c); }} className={`col-span-2 px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input disabled={isOlderRevision} type="number" step="0.01" value={it.discount} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], discount: e.target.value }; setDraftItems(c); }} placeholder="Disc" className={`col-span-1 px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <select disabled={isOlderRevision} value={it.tax_code_id || ''} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], tax_code_id: e.target.value || null }; setDraftItems(c); }} className={`col-span-2 px-2 py-1.5 rounded-lg border ${inputBg}`}>
                    <option value="">Tax Code</option>
                    {taxCodes.map((tc) => (
                      <option key={tc.id} value={tc.id}>{tc.code}</option>
                    ))}
                  </select>
                  <div className="col-span-2 flex items-center justify-end gap-1.5 font-mono">
                    <MoneyText value={it.total || '0.00'} />
                    {!isOlderRevision && (
                      <button
                        type="button"
                        title="Remove Line"
                        onClick={() => setDraftItems(draftItems.filter((_, i) => i !== idx))}
                        className="p-1 rounded hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Revision History */}
            <div className={`pt-4 border-t ${borderCls} space-y-2`}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Revision History (Immutable)</h3>
              <div className="flex flex-wrap gap-2">
                {revisions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono cursor-pointer ${
                      r.id === detail.id
                        ? 'border-blue-500 bg-blue-600/15 text-blue-700 dark:text-blue-400 font-semibold'
                        : isDark
                        ? 'border-slate-800 text-slate-300 hover:bg-slate-800/50'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Rev {r.revision_no} · {r.status} · {formatINR(r.grand_total)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
