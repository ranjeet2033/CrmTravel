import React, { useEffect, useState } from 'react';
import { Building, Plus, Search, Download, FileText, Columns, Edit2, Eye, CheckCircle2, XCircle, Ban, KeyRound, X, Upload, Trash2 } from 'lucide-react';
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
  useDeleteAgentMutation,
  useLinkAgentUserMutation,
  useUnlinkAgentUserMutation,
  useUpdateAgentMutation,
} from '../../api/useStep3Api';
import { useUploadFileMutation, useUsersQuery } from '../../api/useFoundationApi';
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
    status: 'active' as AgentRecord['status'],
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>('profile');
  const [docType, setDocType] = useState('kyc_document');
  const [loginPass, setLoginPass] = useState('');
  const [linkUserId, setLinkUserId] = useState('');
  const [linkPortalRole, setLinkPortalRole] = useState('agent_admin');
  const [rateFrom, setRateFrom] = useState('');
  const [rateMarkup, setRateMarkup] = useState('5');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (formOpen) setFormOpen(false);
        else if (selectedId) setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [formOpen, selectedId]);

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
  const { data: usersRes } = useUsersQuery(
    { page_size: 100, status: 'active' },
    Boolean(selectedId) && activeTab === 'login' && can('agents', 'administer') && can('users', 'view')
  );

  const createMut = useCreateAgentMutation();
  const updateMut = useUpdateAgentMutation();
  const deleteMut = useDeleteAgentMutation();
  const verifyMut = useAgentActionMutation('verify');
  const approveMut = useAgentActionMutation('approve');
  const rejectMut = useAgentActionMutation('reject');
  const blockMut = useAgentActionMutation('block');
  const createLoginMut = useCreateAgentLoginMutation();
  const linkUserMut = useLinkAgentUserMutation();
  const unlinkUserMut = useUnlinkAgentUserMutation();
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
      status: 'active',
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
      status: a.status,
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
      await addDocMut.mutateAsync({ id: selectedId, payload: { file_id: up.data.id, type: docType } });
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
      render: (a) => <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{a.agent_code}</span>,
    },
    {
      key: 'trading_name',
      label: 'Agent / Agency',
      sortable: true,
      render: (a) => (
        <div>
          <div className="font-semibold">{a.trading_name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{a.contact_name} · {a.mobile}</div>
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
          <button type="button" onClick={() => { setSelectedId(a.id); setActiveTab('profile'); }} title="View Details" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-blue-400' : 'hover:bg-slate-100 text-slate-500 hover:text-blue-600'}`}>
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('agents', 'edit') && (
            <button type="button" onClick={() => openEdit(a)} title="Edit" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-100' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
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
  const borderCls = isDark ? 'border-slate-800' : 'border-slate-200';
  const subCardBg = isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200';
  const secBtnCls = isDark ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';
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
          <button type="button" onClick={() => exportToExcelCSV('just-tours-agents', exportCols, agents)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('B2B Agents', 'just-tours-agents', exportCols, agents)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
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
          <button type="button" onClick={() => setColMenuOpen((v) => !v)} className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${secBtnCls}`}>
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
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl max-h-[90vh] overflow-y-auto ${cardBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <h2 className="text-base font-bold font-display">{editing ? 'Edit B2B Agent' : 'New B2B Agent'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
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
                <FormField label="Credit Days">
                  <input type="number" min={0} value={form.credit_days} onChange={(e) => setForm({ ...form, credit_days: Number(e.target.value) || 0 })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Negotiated Rate (%)">
                  <input type="number" step="0.01" min="0" value={form.negotiated_rate} onChange={(e) => setForm({ ...form, negotiated_rate: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Commission (%)">
                  <input type="number" step="0.01" min="0" value={form.commission} onChange={(e) => setForm({ ...form, commission: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="City">
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="State">
                  <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="PIN Code">
                  <input maxLength={10} value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                {editing && (
                  <FormField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as AgentRecord['status'] })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  </FormField>
                )}
              </div>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCls}`}>
                <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">Cancel</button>
                <button type="submit" disabled={createMut.isPending || updateMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">Save Agent</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Agent Detail Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end" onClick={() => setSelectedId(null)}>
          <div className={`w-full max-w-2xl h-full border-l p-6 flex flex-col overflow-y-auto ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-start justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.trading_name}</h2>
                  <StatusBadge status={detail.kyc_status} />
                  <StatusBadge status={detail.status} />
                </div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">{detail.agent_code} · {detail.legal_name}</p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="p-1 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>

            {/* Action Bar */}
            <div className={`flex flex-wrap gap-2 py-3 border-b ${borderCls}`}>
              {can('agents', 'edit') && (
                <button
                  type="button"
                  disabled={verifyMut.isPending}
                  onClick={async () => {
                    try {
                      await verifyMut.mutateAsync({ id: detail.id });
                      addToast('Agent KYC marked as verified.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Verify failed', 'error');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-600/15 text-sky-700 dark:text-sky-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                </button>
              )}
              {can('agents', 'approve') && (
                <>
                  <button
                    type="button"
                    disabled={approveMut.isPending}
                    onClick={async () => {
                      try {
                        await approveMut.mutateAsync({ id: detail.id });
                        addToast('Agent approved & activated.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Approve failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    disabled={rejectMut.isPending}
                    onClick={async () => {
                      try {
                        await rejectMut.mutateAsync({ id: detail.id });
                        addToast('Agent KYC rejected.', 'info');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Reject failed', 'error');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </>
              )}
              {can('agents', 'administer') && (
                <>
                  {detail.status === 'blocked' || detail.status === 'inactive' ? (
                    <button
                      type="button"
                      disabled={updateMut.isPending}
                      onClick={async () => {
                        try {
                          await updateMut.mutateAsync({ id: detail.id, payload: { status: 'active' } });
                          addToast('Agent reactivated.', 'success');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Reactivate failed', 'error');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Activate
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={blockMut.isPending}
                      onClick={async () => {
                        try {
                          await blockMut.mutateAsync({ id: detail.id });
                          addToast('Agent blocked.', 'info');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Block failed', 'error');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Ban className="h-3.5 w-3.5" /> Block
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={deleteMut.isPending}
                    onClick={async () => {
                      try {
                        await deleteMut.mutateAsync(detail.id);
                        setSelectedId(null);
                        addToast('Agent archived.', 'info');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Archive failed', 'error');
                      }
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-rose-500" /> Archive
                  </button>
                </>
              )}
            </div>

            {/* Tabs */}
            <div className={`flex flex-wrap gap-1 py-3 border-b ${borderCls}`}>
              {(['profile', 'commercial', 'documents', 'rates', 'login', 'ledger'] as DetailTab[]).map((t) => (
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

            <div className="py-4 text-xs space-y-4">
              {activeTab === 'profile' && (
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-slate-500 dark:text-slate-400">Contact:</span> {detail.contact_name}</div>
                  <div><span className="text-slate-500 dark:text-slate-400">Mobile:</span> <span className="font-mono">{detail.mobile}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">Email:</span> {detail.email}</div>
                  <div><span className="text-slate-500 dark:text-slate-400">Category:</span> <span className="capitalize">{detail.category}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">PAN:</span> <span className="font-mono">{detail.pan || '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">GSTIN:</span> <span className="font-mono">{detail.gstin || '—'}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">City / State:</span> {[detail.city, detail.state, detail.pin].filter(Boolean).join(', ') || '—'}</div>
                </div>
              )}

              {activeTab === 'commercial' && (
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-slate-500 dark:text-slate-400">Negotiated Rate:</span> <span className="font-mono">{detail.negotiated_rate}%</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">Commission:</span> <span className="font-mono">{detail.commission}%</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">Credit Limit:</span> <MoneyText value={detail.credit_limit} /></div>
                  <div><span className="text-slate-500 dark:text-slate-400">Credit Days:</span> <span className="font-mono">{detail.credit_days} days</span></div>
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={docType} onChange={(e) => setDocType(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="kyc_document">KYC Document</option>
                      <option value="pan_card">PAN Card</option>
                      <option value="gst_certificate">GST Certificate</option>
                      <option value="agreement">Partner Agreement</option>
                    </select>
                    <label className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadMut.isPending ? 'Uploading...' : 'Upload Document'}</span>
                      <input type="file" onChange={handleDocUpload} className="hidden" />
                    </label>
                  </div>
                  {(detail.documents || []).length === 0 ? (
                    <EmptyState title="No KYC documents" theme={theme} />
                  ) : (
                    detail.documents?.map((d) => (
                      <div key={d.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between`}>
                        <div>
                          <div className="font-semibold">{d.file?.file_name || d.type}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{d.type.replace(/_/g, ' ')}</div>
                        </div>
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
                      try {
                        await addRateMut.mutateAsync({
                          id: detail.id,
                          payload: { rule: { markup_percent: Number(rateMarkup) }, effective_from: rateFrom },
                        });
                        setRateFrom('');
                        addToast('Effective-dated rate added.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to add rate', 'error');
                      }
                    }}
                    className="flex flex-wrap items-end gap-2"
                  >
                    <FormField label="Effective From" required>
                      <input type="date" required value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                    </FormField>
                    <FormField label="Markup %">
                      <input type="number" step="0.01" value={rateMarkup} onChange={(e) => setRateMarkup(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    <button type="submit" disabled={addRateMut.isPending} className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">Add Rate</button>
                  </form>
                  {detail.rates?.map((r) => (
                    <div key={r.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between font-mono`}>
                      <span>From {formatDate(r.effective_from)}</span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Markup: {String((r.rule as Record<string, unknown>)?.markup_percent ?? 0)}%
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'login' && (
                <div className="space-y-4">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (loginPass.length < 8) return;
                      try {
                        await createLoginMut.mutateAsync({ id: detail.id, payload: { password: loginPass } });
                        setLoginPass('');
                        addToast('B2B Agent portal login created.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to create login', 'error');
                      }
                    }}
                    className="flex flex-wrap items-end gap-2"
                  >
                    <FormField label="Portal Password (min 8 chars)" required>
                      <input type="password" minLength={8} required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
                    </FormField>
                    <button type="submit" disabled={createLoginMut.isPending} className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
                      <KeyRound className="h-3.5 w-3.5" /> Create Login
                    </button>
                  </form>

                  {can('agents', 'administer') && can('users', 'view') && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        if (!linkUserId) return;
                        try {
                          await linkUserMut.mutateAsync({
                            id: detail.id,
                            payload: { user_id: linkUserId, portal_role: linkPortalRole },
                          });
                          setLinkUserId('');
                          addToast('Existing user linked to this B2B agency.', 'success');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Failed to link user', 'error');
                        }
                      }}
                      className={`p-3 rounded-xl border ${subCardBg} space-y-2`}
                    >
                      <div className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Link Existing User Account
                      </div>
                      <div className="flex flex-wrap items-end gap-2">
                        <FormField label="Existing Active User">
                          <select
                            required
                            value={linkUserId}
                            onChange={(e) => setLinkUserId(e.target.value)}
                            className={`px-3 py-1.5 rounded-xl border text-xs min-w-[220px] ${inputBg}`}
                          >
                            <option value="">Select verified user...</option>
                            {(usersRes?.data || [])
                              .filter((u) => !(detail.user_links || []).some((l) => l.user?.id === u.id))
                              .map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.name} ({u.email})
                                </option>
                              ))}
                          </select>
                        </FormField>
                        <FormField label="Portal Role">
                          <select
                            value={linkPortalRole}
                            onChange={(e) => setLinkPortalRole(e.target.value)}
                            className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
                          >
                            <option value="agent_admin">Agent Admin</option>
                            <option value="agent_user">Agent Staff</option>
                          </select>
                        </FormField>
                        <button
                          type="submit"
                          disabled={linkUserMut.isPending || !linkUserId || detail.status !== 'active'}
                          className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                        >
                          Link User
                        </button>
                      </div>
                      {detail.status !== 'active' && (
                        <p className="text-[11px] text-amber-500">Activate this agency before linking portal users.</p>
                      )}
                    </form>
                  )}

                  <div className="space-y-2">
                    <div className="font-semibold text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Linked Portal Accounts ({detail.user_links?.length || 0})
                    </div>
                    {(detail.user_links || []).length === 0 ? (
                      <EmptyState title="No portal accounts linked" theme={theme} />
                    ) : (
                      detail.user_links?.map((l) => (
                        <div key={l.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between gap-2`}>
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{l.user?.name || 'User'}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {l.user?.email} ({l.portal_role})
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <StatusBadge status={l.user?.status} />
                            {can('agents', 'administer') && (
                              <button
                                type="button"
                                disabled={unlinkUserMut.isPending}
                                onClick={async () => {
                                  try {
                                    await unlinkUserMut.mutateAsync({ agentId: detail.id, linkId: l.id });
                                    addToast('User unlinked from agency.', 'info');
                                  } catch (err: unknown) {
                                    addToast(err instanceof Error ? err.message : 'Unlink failed', 'error');
                                  }
                                }}
                                className="px-2.5 py-1 rounded-lg bg-rose-600/15 text-rose-500 hover:bg-rose-600/25 text-[11px] font-semibold cursor-pointer disabled:opacity-50"
                              >
                                Unlink
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'ledger' && (
                <div className="space-y-3">
                  <div className={`grid grid-cols-2 gap-3 p-3 rounded-xl border ${subCardBg}`}>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Opening Balance</div>
                      <MoneyText value={ledger?.opening_balance || '0.00'} className="text-sm font-bold" />
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Closing Balance</div>
                      <MoneyText value={ledger?.closing_balance || '0.00'} className="text-sm font-bold" />
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="font-semibold mb-1.5">Posted Invoices ({(ledger?.invoices as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                      {(ledger?.invoices as Array<Record<string, unknown>> | undefined)?.map((inv, idx) => (
                        <div key={String(inv.id || idx)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between font-mono mb-1`}>
                          <span>{String(inv.invoice_no || 'Invoice')} · {(inv.invoice_date || inv.issue_date) ? formatDate(String(inv.invoice_date || inv.issue_date)) : ''}</span>
                          <MoneyText value={String(inv.grand_total ?? inv.total ?? '0.00')} className="font-bold" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold mb-1.5">Receipts ({(ledger?.receipts as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                      {(ledger?.receipts as Array<Record<string, unknown>> | undefined)?.map((rec, idx) => (
                        <div key={String(rec.id || idx)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between font-mono mb-1`}>
                          <span>{String(rec.receipt_no || 'Receipt')} · {(rec.receipt_date || rec.payment_date) ? formatDate(String(rec.receipt_date || rec.payment_date)) : ''}</span>
                          <MoneyText value={String(rec.amount || '0.00')} className="font-bold text-emerald-700 dark:text-emerald-400" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold mb-1.5">Credit / Debit Notes ({(ledger?.credit_debit_notes as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                      {(ledger?.credit_debit_notes as Array<Record<string, unknown>> | undefined)?.map((cn, idx) => (
                        <div key={String(cn.id || idx)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between font-mono mb-1`}>
                          <span>{String(cn.note_no || 'Note')} ({String(cn.note_type || cn.type || 'note')})</span>
                          <MoneyText value={String(cn.total ?? cn.amount ?? '0.00')} className="font-bold" />
                        </div>
                      ))}
                    </div>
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
