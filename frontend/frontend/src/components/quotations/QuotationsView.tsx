import React, { useEffect, useState } from 'react';
import { FileCheck, Plus, Search, Download, FileText, Eye, Calculator, Send, GitBranch, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  QuotationItemRecord,
  QuotationRecord,
  useCalculateQuotationMutation,
  useCreateQuotationMutation,
  useQuotationActionMutation,
  useQuotationDetailQuery,
  useQuotationsQuery,
  useSendQuotationMutation,
} from '../../api/useStep7Api';
import { useLeadsQuery } from '../../api/useStep5Api';
import { usePackagesQuery } from '../../api/useStep6Api';
import { useTaxCodesQuery } from '../../api/useStep11Api';
import { QUOTATION_STATUSES } from '../../constants/statuses';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function QuotationsView() {
  const { theme, can, user, addToast } = useAuthStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [leadId, setLeadId] = useState('');
  const [packageId, setPackageId] = useState('');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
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

  const createMut = useCreateQuotationMutation();
  const calcMut = useCalculateQuotationMutation();
  const submitAppMut = useQuotationActionMutation('submit-approval');
  const approveMut = useQuotationActionMutation('approve');
  const reviseMut = useQuotationActionMutation('revise');
  const withdrawMut = useQuotationActionMutation('withdraw');
  const acceptMut = useQuotationActionMutation('accept');
  const sendMut = useSendQuotationMutation();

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
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Quotation ${detail.quotation_no} (Rev ${detail.revision_no})`, 14, 18);
    doc.setFontSize(10);
    doc.text(`Issue: ${formatDate(detail.issue_date)} · Valid Until: ${formatDate(detail.valid_until)}`, 14, 25);
    doc.text(`Grand Total: ${formatINR(detail.grand_total)}`, 14, 32);

    let y = 42;
    detail.items.forEach((it, idx) => {
      if (y > 270) { doc.addPage(); y = 18; }
      doc.text(`${idx + 1}. ${it.description} | Qty ${it.qty} x ${formatINR(it.unit_rate)} = ${formatINR(it.total)}`, 14, y);
      y += 7;
    });
    doc.save(`${detail.quotation_no}-rev${detail.revision_no}.pdf`);
  };

  const columns: ColumnDef<QuotationRecord>[] = [
    {
      key: 'quotation_no',
      label: 'Quotation No',
      render: (q) => (
        <div>
          <span className="font-mono font-semibold text-blue-400">{q.quotation_no}</span>
          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 font-mono">R{q.revision_no}</span>
        </div>
      ),
    },
    {
      key: 'client',
      label: 'Lead / Client',
      render: (q) => <span>{q.lead?.contact_name || q.customer?.name || q.agent?.trading_name || '—'}</span>,
    },
    { key: 'valid_until', label: 'Valid Until', render: (q) => <span className="font-mono">{formatDate(q.valid_until)}</span> },
    { key: 'grand_total', label: 'Grand Total', render: (q) => <MoneyText value={q.grand_total} className="font-bold text-emerald-400" /> },
    { key: 'status', label: 'Status', render: (q) => <StatusBadge status={q.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (q) => (
        <button type="button" onClick={() => setSelectedId(q.id)} title="Open Builder" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-blue-400 cursor-pointer">
          <Eye className="h-3.5 w-3.5" />
        </button>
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
          <button type="button" onClick={() => exportToExcelCSV('just-tours-quotations', exportCols, quotations)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Quotations', 'just-tours-quotations', exportCols, quotations)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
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
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold font-display">Create Quotation</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <FormField label="Linked Lead" required>
                <select required value={leadId} onChange={(e) => setLeadId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Select Lead</option>
                  {(leadsRes?.data || []).map((l) => <option key={l.id} value={l.id}>{l.lead_no} — {l.contact_name}</option>)}
                </select>
              </FormField>
              <FormField label="Snapshot from Package (optional)">
                <select value={packageId} onChange={(e) => setPackageId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  <option value="">Custom Quotation</option>
                  {(pkgRes?.data || []).map((p) => <option key={p.id} value={p.id}>{p.package_code} — {p.name}</option>)}
                </select>
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Issue Date" required>
                  <input type="date" required value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Valid Until" required>
                  <input type="date" required value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
              </div>
              <FormField label="Terms">
                <textarea rows={2} value={terms} onChange={(e) => setTerms(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setCreateOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quotation Builder & Revision Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-4xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-5 ${cardBg}`}>
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.quotation_no} · Rev {detail.revision_no}</h2>
                  <StatusBadge status={detail.status} />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Valid Until: <span className="font-mono">{formatDate(detail.valid_until)}</span> · Grand Total: <MoneyText value={detail.grand_total} className="text-emerald-400 font-bold" />
                </p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)}><X className="h-4 w-4" /></button>
            </div>

            {requiresApproval && detail.status !== 'approved' && (
              <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs flex items-center justify-between">
                <span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" /> Discount exceeds approval limit. Manager approval required before sending.</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => submitAppMut.mutate({ id: detail.id })} className="px-2.5 py-1 rounded bg-amber-500 text-slate-950 font-semibold">Submit Approval</button>
                  {can('quotations', 'approve') && detail.prepared_by !== user?.id && (
                    <button type="button" onClick={() => approveMut.mutate({ id: detail.id })} className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold">Approve</button>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 text-xs">
              {!isOlderRevision && (
                <>
                  <button type="button" onClick={() => calcMut.mutate({ id: detail.id, items: draftItems })} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <Calculator className="h-3.5 w-3.5" /> Calculate
                  </button>
                  <button type="button" onClick={() => sendMut.mutate({ id: detail.id, channel: 'email' })} className="px-3 py-1.5 rounded-lg border border-slate-800 inline-flex items-center gap-1 cursor-pointer">
                    <Send className="h-3.5 w-3.5" /> Send Email
                  </button>
                  <button type="button" onClick={() => sendMut.mutate({ id: detail.id, channel: 'whatsapp' })} className="px-3 py-1.5 rounded-lg border border-slate-800 inline-flex items-center gap-1 cursor-pointer">
                    <Send className="h-3.5 w-3.5" /> Send WhatsApp
                  </button>
                  <button type="button" onClick={async () => { const r = await reviseMut.mutateAsync({ id: detail.id }); setSelectedId(r.data.id); }} className="px-3 py-1.5 rounded-lg border border-slate-800 inline-flex items-center gap-1 cursor-pointer">
                    <GitBranch className="h-3.5 w-3.5" /> Revise
                  </button>
                  <button type="button" onClick={() => acceptMut.mutate({ id: detail.id })} className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                  </button>
                  <button type="button" onClick={() => withdrawMut.mutate({ id: detail.id })} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-400 font-semibold cursor-pointer">
                    Withdraw
                  </button>
                </>
              )}
              <button type="button" onClick={downloadQuotePdf} className="px-3 py-1.5 rounded-lg border border-slate-800 inline-flex items-center gap-1 cursor-pointer">
                <Download className="h-3.5 w-3.5" /> Preview PDF
              </button>
              <button
                type="button"
                disabled={detail.status !== 'accepted'}
                onClick={() => addToast('Convert to Booking routes to Step 8 (TODO)', 'info')}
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
                    className="text-xs text-blue-400 hover:underline cursor-pointer"
                  >
                    + Add Line
                  </button>
                )}
              </div>
              {draftItems.map((it, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 text-xs">
                  <input disabled={isOlderRevision} value={it.description} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], description: e.target.value }; setDraftItems(c); }} className={`col-span-3 px-2.5 py-1.5 rounded-lg border ${inputBg}`} />
                  <input disabled={isOlderRevision} type="number" step="0.01" value={it.qty} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], qty: e.target.value }; setDraftItems(c); }} className={`col-span-2 px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input disabled={isOlderRevision} type="number" step="0.01" value={it.unit_rate} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], unit_rate: e.target.value }; setDraftItems(c); }} className={`col-span-2 px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input disabled={isOlderRevision} type="number" step="0.01" value={it.discount} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], discount: e.target.value }; setDraftItems(c); }} placeholder="Disc" className={`col-span-2 px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <select disabled={isOlderRevision} value={it.tax_code_id || ''} onChange={(e) => { const c = [...draftItems]; c[idx] = { ...c[idx], tax_code_id: e.target.value || null }; setDraftItems(c); }} className={`col-span-2 px-2 py-1.5 rounded-lg border ${inputBg}`}>
                    <option value="">Tax Code</option>
                    {taxCodes.map((tc) => (
                      <option key={tc.id} value={tc.id}>{tc.code}</option>
                    ))}
                  </select>
                  <div className="col-span-1 flex items-center justify-end font-mono"><MoneyText value={it.total || '0.00'} /></div>
                </div>
              ))}
            </div>

            {/* Revision History */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Revision History (Immutable)</h3>
              <div className="flex flex-wrap gap-2">
                {revisions.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono cursor-pointer ${
                      r.id === detail.id ? 'border-blue-500 bg-blue-600/15 text-blue-400' : 'border-slate-800 text-slate-400'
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
