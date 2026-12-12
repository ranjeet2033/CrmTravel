import React, { useState } from 'react';
import { Building, Plus, Search, Download, FileText, Columns, Edit2, Eye, CheckCircle2, XCircle, Ban, KeyRound, X, Upload } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import EmptyState from '../common/EmptyState';
import {
  AgentRecord,
  useAddAgentDocumentMutation,
  useAddAgentRateMutation,
  useAgentActionMutation,
  useAgentDetailQuery,
  useAgentLedgerQuery,
  useAgentsQuery,
  useCreateAgentLoginMutation,
  useCreateAgentMutation,
  useUpdateAgentMutation,
} from '../../api/useStep3Api';
import { useUploadFileMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

type DetailTab = 'profile' | 'commercial' | 'documents' | 'rates' | 'login' | 'ledger';

export default function AgentsView() {
  const { theme, can, addToast } = useAuthStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [kycFilter, setKycFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AgentRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    agent_code: '',
    legal_name: '',
    trading_name: '',
    contact_name: '',
    mobile: '',
    email: '',
    city: '',
    state: '',
    pin: '',
    pan: '',
    gstin: '',
    category: 'retail' as AgentRecord['category'],
    negotiated_rate: '0.00',
    commission: '0.00',
    credit_limit: '0.00',
    credit_days: 0,
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('profile');
  const [loginPass, setLoginPass] = useState('');
  const [rateFrom, setRateFrom] = useState('');
  const [rateMarkup, setRateMarkup] = useState('5');

  const { data: listRes, isLoading, isError, refetch } = useAgentsQuery({
    search: search || undefined,
    status: statusFilter || undefined,
    kyc_status: kycFilter || undefined,
    page,
    page_size: pageSize,
    sort_by: sortBy,
    sort_dir: sortDir,
  });

  const { data: detailRes } = useAgentDetailQuery(selectedId);
  const { data: ledgerRes } = useAgentLedgerQuery(activeTab === 'ledger' ? selectedId : null);

  const createMut = useCreateAgentMutation();
  const updateMut = useUpdateAgentMutation();
  const verifyMut = useAgentActionMutation('verify');
  const approveMut = useAgentActionMutation('approve');
  const rejectMut = useAgentActionMutation('reject');
  const blockMut = useAgentActionMutation('block');
  const createLoginMut = useCreateAgentLoginMutation();
  const addRateMut = useAddAgentRateMutation();
  const addDocMut = useAddAgentDocumentMutation();
  const uploadMut = useUploadFileMutation();

  const agents = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const ledger = ledgerRes?.data;

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setForm({
      agent_code: '',
      legal_name: '',
      trading_name: '',
      contact_name: '',
      mobile: '',
      email: '',
      city: '',
      state: '',
      pin: '',
      pan: '',
      gstin: '',
      category: 'retail',
      negotiated_rate: '0.00',
      commission: '0.00',
      credit_limit: '0.00',
      credit_days: 0,
    });
    setFormOpen(true);
  };

  const openEdit = (a: AgentRecord) => {
    setEditing(a);
    setFormError(null);
    setForm({
      agent_code: a.agent_code,
      legal_name: a.legal_name,
      trading_name: a.trading_name,
      contact_name: a.contact_name,
      mobile: a.mobile,
      email: a.email,
      city: a.city || '',
      state: a.state || '',
      pin: a.pin || '',
      pan: a.pan || '',
      gstin: a.gstin || '',
      category: a.category,
      negotiated_rate: a.negotiated_rate,
      commission: a.commission,
      credit_limit: a.credit_limit,
      credit_days: a.credit_days,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = {
        ...form,
        pan: form.pan.trim().toUpperCase() || null,
        gstin: form.gstin.trim().toUpperCase() || null,
        pin: form.pin.trim() || null,
      };
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload });
        addToast('Agent updated.', 'success');
      } else {
        await createMut.mutateAsync(payload);
        addToast('Agent created.', 'success');
      }
      setFormOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to save agent');
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedId) return;
    try {
      const up = await uploadMut.mutateAsync(file);
      await addDocMut.mutateAsync({ id: selectedId, payload: { file_id: up.data.id, type: 'kyc_document' } });
      addToast('KYC document attached.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  const allColumns: ColumnDef<AgentRecord>[] = [
    {
      key: 'agent_code',
      label: 'Code',
      sortable: true,
      render: (a) => <span className="font-mono font-semibold text-blue-400">{a.agent_code}</span>,
    },
    {
      key: 'trading_name',
      label: 'Agent / Agency',
      sortable: true,
      render: (a) => (
        <div>
          <div className="font-semibold">{a.trading_name}</div>
          <div className="text-[11px] text-slate-400">{a.contact_name} · {a.mobile}</div>
        </div>
      ),
    },
    { key: 'gstin', label: 'GSTIN', render: (a) => <span className="font-mono text-xs">{a.gstin || '—'}</span> },
    { key: 'credit_limit', label: 'Credit Limit', render: (a) => <MoneyText value={a.credit_limit} /> },
    { key: 'kyc_status', label: 'KYC', sortable: true, render: (a) => <StatusBadge status={a.kyc_status} /> },
    { key: 'status', label: 'Status', sortable: true, render: (a) => <StatusBadge status={a.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (a) => (
        <div className="flex items-center justify-end gap-1">
          <button type="button" onClick={() => { setSelectedId(a.id); setActiveTab('profile'); }} title="View Details" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-blue-400 cursor-pointer">
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('agents', 'edit') && (
            <button type="button" onClick={() => openEdit(a)} title="Edit" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-slate-100 cursor-pointer">
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const visibleColumns = allColumns.filter((c) => !hiddenCols[c.key]);
  const exportCols = [
    { key: 'agent_code', label: 'Code' },
    { key: 'trading_name', label: 'Trading Name' },
    { key: 'contact_name', label: 'Contact' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'gstin', label: 'GSTIN', accessor: (a: AgentRecord) => a.gstin || '' },
    { key: 'kyc_status', label: 'KYC' },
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
            <Building className="h-6 w-6 text-blue-500" />
            B2B Agents
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-020..024 · Partner agencies, KYC, effective-dated rates, portal logins, and ledger.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exportToExcelCSV('just-tours-agents', exportCols, agents)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('B2B Agents', 'just-tours-agents', exportCols, agents)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('agents', 'create') && (
            <button type="button" onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> Add Agent
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search code, name, GSTIN..." className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
          <select value={kycFilter} onChange={(e) => { setKycFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
            <option value="">All KYC</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="relative">
          <button type="button" onClick={() => setColMenuOpen((v) => !v)} className="px-3 py-1.5 rounded-xl border border-slate-800 text-xs flex items-center gap-1.5 cursor-pointer">
            <Columns className="h-3.5 w-3.5" /> Columns
          </button>
          {colMenuOpen && (
            <div className={`absolute right-0 mt-2 w-44 rounded-xl border p-2 shadow-xl z-20 space-y-1 ${cardBg}`}>
              {allColumns.filter((c) => c.key !== 'actions').map((c) => (
                <label key={c.key} className="flex items-center gap-2 text-xs px-2 py-1 rounded-lg cursor-pointer">
                  <input type="checkbox" checked={!hiddenCols[c.key]} onChange={() => setHiddenCols((p) => ({ ...p, [c.key]: !p[c.key] }))} />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={visibleColumns}
        data={agents}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        sortBy={sortBy}
        sortOrder={sortDir}
        onSort={(key) => {
          if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
          else { setSortBy(key); setSortDir('asc'); }
        }}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        perPage={pageSize}
        onPageChange={setPage}
        onPerPageChange={(l) => { setPageSize(l); setPage(1); }}
        theme={theme}
      />

      {/* Create/Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold font-display">{editing ? 'Edit B2B Agent' : 'New B2B Agent'}</h2>
              <button type="button" onClick={() => setFormOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {formError && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">{formError}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Agent Code" required>
                  <input required disabled={Boolean(editing)} value={form.agent_code} onChange={(e) => setForm({ ...form, agent_code: e.target.value })} placeholder="AGT-001" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Category">
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as AgentRecord['category'] })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="retail">Retail</option>
                    <option value="corporate">Corporate</option>
                    <option value="dmc">DMC</option>
                    <option value="consolidator">Consolidator</option>
                  </select>
                </FormField>
                <FormField label="Legal Name" required>
                  <input required value={form.legal_name} onChange={(e) => setForm({ ...form, legal_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Trading Name" required>
                  <input required value={form.trading_name} onChange={(e) => setForm({ ...form, trading_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Contact Person" required>
                  <input required value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Mobile (+91)" required>
                  <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Email" required>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="PAN">
                  <input maxLength={10} value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="GSTIN">
                  <input maxLength={15} value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Credit Limit (INR)">
                  <input type="number" step="0.01" min="0" value={form.credit_limit} onChange={(e) => setForm({ ...form, credit_limit: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">Save Agent</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agent Detail Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-2xl h-full border-l p-6 flex flex-col overflow-y-auto ${cardBg}`}>
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.trading_name}</h2>
                  <StatusBadge status={detail.kyc_status} />
                  <StatusBadge status={detail.status} />
                </div>
                <p className="text-xs font-mono text-slate-400 mt-0.5">{detail.agent_code} · {detail.legal_name}</p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)}><X className="h-4 w-4" /></button>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap gap-2 py-3 border-b border-slate-800">
              {can('agents', 'edit') && (
                <button type="button" onClick={() => verifyMut.mutate({ id: detail.id })} className="px-3 py-1.5 rounded-lg bg-sky-600/15 text-sky-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                </button>
              )}
              {can('agents', 'approve') && (
                <>
                  <button type="button" onClick={() => approveMut.mutate({ id: detail.id })} className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button type="button" onClick={() => rejectMut.mutate({ id: detail.id })} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </>
              )}
              {can('agents', 'administer') && (
                <button type="button" onClick={() => blockMut.mutate({ id: detail.id })} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <Ban className="h-3.5 w-3.5" /> Block
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1 py-3 border-b border-slate-800">
              {(['profile', 'commercial', 'documents', 'rates', 'login', 'ledger'] as DetailTab[]).map((t) => (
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

            <div className="py-4 text-xs space-y-4">
              {activeTab === 'profile' && (
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-slate-400">Contact:</span> {detail.contact_name}</div>
                  <div><span className="text-slate-400">Mobile:</span> <span className="font-mono">{detail.mobile}</span></div>
                  <div><span className="text-slate-400">Email:</span> {detail.email}</div>
                  <div><span className="text-slate-400">Category:</span> <span className="capitalize">{detail.category}</span></div>
                  <div><span className="text-slate-400">PAN:</span> <span className="font-mono">{detail.pan || '—'}</span></div>
                  <div><span className="text-slate-400">GSTIN:</span> <span className="font-mono">{detail.gstin || '—'}</span></div>
                </div>
              )}

              {activeTab === 'commercial' && (
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-slate-400">Negotiated Rate:</span> <span className="font-mono">{detail.negotiated_rate}%</span></div>
                  <div><span className="text-slate-400">Commission:</span> <span className="font-mono">{detail.commission}%</span></div>
                  <div><span className="text-slate-400">Credit Limit:</span> <MoneyText value={detail.credit_limit} /></div>
                  <div><span className="text-slate-400">Credit Days:</span> <span className="font-mono">{detail.credit_days} days</span></div>
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="space-y-3">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-800 hover:bg-slate-800/50 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload KYC Document</span>
                    <input type="file" onChange={handleDocUpload} className="hidden" />
                  </label>
                  {(detail.documents || []).length === 0 ? (
                    <EmptyState title="No KYC documents" theme={theme} />
                  ) : (
                    detail.documents?.map((d) => (
                      <div key={d.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                        <span>{d.file?.file_name || d.type}</span>
                        <StatusBadge status={d.verification_status} />
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'rates' && (
                <div className="space-y-3">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!rateFrom) return;
                      await addRateMut.mutateAsync({
                        id: detail.id,
                        payload: { rule: { markup_percent: Number(rateMarkup) }, effective_from: rateFrom },
                      });
                      addToast('Effective-dated rate added.', 'success');
                    }}
                    className="flex flex-wrap items-end gap-2"
                  >
                    <FormField label="Effective From" required>
                      <input type="date" required value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Markup %">
                      <input type="number" step="0.01" value={rateMarkup} onChange={(e) => setRateMarkup(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    <button type="submit" className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">Add Rate</button>
                  </form>
                  {detail.rates?.map((r) => (
                    <div key={r.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between font-mono">
                      <span>From {formatDate(r.effective_from)}</span>
                      <span>{JSON.stringify(r.rule)}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'login' && (
                <div className="space-y-3">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (loginPass.length < 8) return;
                      await createLoginMut.mutateAsync({ id: detail.id, payload: { password: loginPass } });
                      setLoginPass('');
                      addToast('B2B Agent portal login created.', 'success');
                    }}
                    className="flex items-end gap-2"
                  >
                    <FormField label="Portal Password (min 8 chars)" required>
                      <input type="password" minLength={8} required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                    </FormField>
                    <button type="submit" className="px-3 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1">
                      <KeyRound className="h-3.5 w-3.5" /> Create Login
                    </button>
                  </form>
                  {detail.user_links?.map((l) => (
                    <div key={l.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                      <span>{l.user?.email} ({l.portal_role})</span>
                      <StatusBadge status={l.user?.status} />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'ledger' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl border border-slate-800">
                    <div>
                      <div className="text-slate-400">Opening Balance</div>
                      <MoneyText value={ledger?.opening_balance || '0.00'} className="text-sm font-bold" />
                    </div>
                    <div>
                      <div className="text-slate-400">Closing Balance</div>
                      <MoneyText value={ledger?.closing_balance || '0.00'} className="text-sm font-bold" />
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="font-semibold text-slate-300">Posted Invoices ({(ledger?.invoices as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                    <div className="font-semibold text-slate-300">Receipts ({(ledger?.receipts as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                    <div className="font-semibold text-slate-300">Credit / Debit Notes ({(ledger?.credit_debit_notes as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
