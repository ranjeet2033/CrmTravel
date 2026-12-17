import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/justToursClient';
import { Store, Plus, Search, Download, FileText, Columns, Edit2, Eye, CheckCircle2, AlertTriangle, X, Trash2 } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  useAddVendorPerformanceMutation,
  useAddVendorRateMutation,
  useCreateVendorMutation,
  useDeleteVendorMutation,
  useRequestVendorBankChangeMutation,
  useRevealVendorBankMutation,
  useUpdateVendorMutation,
  useVendorActionMutation,
  useVendorDetailQuery,
  useVendorLedgerQuery,
  useVendorsQuery,
  useVerifyVendorBankChangeMutation,
  VendorRecord,
} from '../../api/useStep4Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

type VendorTab = 'profile' | 'tax_bank' | 'rates' | 'performance' | 'ledger';

export default function VendorsView() {
  const { theme, can, user, addToast } = useAuthStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<VendorRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    vendor_code: '',
    name: '',
    category: 'hotel' as VendorRecord['category'],
    contact: '',
    mobile: '',
    email: '',
    gstin: '',
    pan: '',
    bank_ref: '',
    ifsc: '',
    payment_terms: 'Net 15',
    status: 'active' as VendorRecord['status'],
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<VendorTab>('profile');
  const [revealedBank, setRevealedBank] = useState<{ bank_ref: string | null; ifsc: string | null } | null>(null);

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

  // Sub-forms
  const [newBankRef, setNewBankRef] = useState('');
  const [newIfsc, setNewIfsc] = useState('');
  const [rateSvc, setRateSvc] = useState('');
  const [rateAmt, setRateAmt] = useState('');
  const [rateFrom, setRateFrom] = useState('');
  const [rateTo, setRateTo] = useState('');
  const [perfRating, setPerfRating] = useState('5');
  const [perfNotes, setPerfNotes] = useState('');

  const { data: listRes, isLoading, isError, refetch } = useVendorsQuery({
    search: search || undefined,
    category: categoryFilter || undefined,
    status: statusFilter || undefined,
    page,
    page_size: pageSize,
    sort_by: sortBy,
    sort_dir: sortDir,
  });

  const { data: detailRes } = useVendorDetailQuery(selectedId);
  const { data: ledgerRes } = useVendorLedgerQuery(activeTab === 'ledger' ? selectedId : null);

  const createMut = useCreateVendorMutation();
  const updateMut = useUpdateVendorMutation();
  const deleteMut = useDeleteVendorMutation();
  const verifyMut = useVendorActionMutation('verify');
  const approveMut = useVendorActionMutation('approve');
  const addRateMut = useAddVendorRateMutation();
  const reqBankMut = useRequestVendorBankChangeMutation();
  const verifyBankMut = useVerifyVendorBankChangeMutation();
  const revealBankMut = useRevealVendorBankMutation();
  const addPerfMut = useAddVendorPerformanceMutation();

  const vendors = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const pendingBankChanges = (detail?.bank_changes || []).filter((b) => b.status === 'pending');

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setForm({
      vendor_code: '',
      name: '',
      category: 'hotel',
      contact: '',
      mobile: '',
      email: '',
      gstin: '',
      pan: '',
      bank_ref: '',
      ifsc: '',
      payment_terms: 'Net 15',
      status: 'active',
    });
    setFormOpen(true);
  };

  const openEdit = (v: VendorRecord) => {
    setEditing(v);
    setFormError(null);
    setForm({
      vendor_code: v.vendor_code,
      name: v.name,
      category: v.category,
      contact: v.contact,
      mobile: v.mobile,
      email: v.email || '',
      gstin: v.gstin || '',
      pan: v.pan || '',
      bank_ref: '',
      ifsc: '',
      payment_terms: v.payment_terms || '',
      status: v.status,
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload: Record<string, string | null | undefined> = {
        vendor_code: form.vendor_code,
        name: form.name,
        category: form.category,
        contact: form.contact,
        mobile: form.mobile,
        email: form.email.trim() || null,
        gstin: form.gstin.trim().toUpperCase() || null,
        pan: form.pan.trim().toUpperCase() || null,
        payment_terms: form.payment_terms || null,
      };
      if (!editing) {
        payload.bank_ref = form.bank_ref.trim() || null;
        payload.ifsc = form.ifsc.trim().toUpperCase() || null;
        await createMut.mutateAsync(payload);
        addToast('Vendor created.', 'success');
      } else {
        payload.status = form.status;
        await updateMut.mutateAsync({ id: editing.id, payload });
        addToast('Vendor updated.', 'success');
      }
      setFormOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to save vendor');
    }
  };

  const allColumns: ColumnDef<VendorRecord>[] = [
    { key: 'vendor_code', label: 'Code', sortable: true, render: (v) => <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{v.vendor_code}</span> },
    {
      key: 'name',
      label: 'Vendor',
      sortable: true,
      render: (v) => (
        <div>
          <div className="font-semibold">{v.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{v.category} · {v.contact}</div>
        </div>
      ),
    },
    { key: 'gstin', label: 'GSTIN', render: (v) => <span className="font-mono text-xs">{v.gstin || '—'}</span> },
    { key: 'kyc_status', label: 'KYC', sortable: true, render: (v) => <StatusBadge status={v.kyc_status} /> },
    { key: 'status', label: 'Status', sortable: true, render: (v) => <StatusBadge status={v.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (v) => (
        <div className="flex items-center justify-end gap-1">
          <button type="button" onClick={() => { setSelectedId(v.id); setActiveTab('profile'); setRevealedBank(null); }} title="View Details" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-blue-400' : 'hover:bg-slate-100 text-slate-500 hover:text-blue-600'}`}>
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('suppliers', 'edit') && (
            <button type="button" onClick={() => openEdit(v)} title="Edit" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-100' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const visibleColumns = allColumns.filter((c) => !hiddenCols[c.key]);
  const exportCols = [
    { key: 'vendor_code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'gstin', label: 'GSTIN', accessor: (v: VendorRecord) => v.gstin || '' },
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
            <Store className="h-6 w-6 text-blue-500" />
            Vendors & Suppliers
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-090..094 · Hotels, transport, DMCs, effective-dated rates, and dual-verified bank changes.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exportToExcelCSV('just-tours-vendors', exportCols, vendors)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Vendors', 'just-tours-vendors', exportCols, vendors)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('suppliers', 'create') && (
            <button type="button" onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> Add Vendor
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
          <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
            <option value="">All Categories</option>
            <option value="hotel">Hotel</option>
            <option value="transport">Transport</option>
            <option value="airline">Airline</option>
            <option value="dmc">DMC</option>
            <option value="activity">Activity</option>
            <option value="guide">Guide</option>
          </select>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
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
        data={vendors}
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setFormOpen(false)}>
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl max-h-[90vh] overflow-y-auto ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <h2 className="text-base font-bold font-display">{editing ? 'Edit Vendor' : 'Add Vendor'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {formError && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">{formError}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Vendor Code" required>
                  <input required disabled={Boolean(editing)} value={form.vendor_code} onChange={(e) => setForm({ ...form, vendor_code: e.target.value })} placeholder="VND-001" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Category" required>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as VendorRecord['category'] })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="hotel">Hotel</option>
                    <option value="transport">Transport</option>
                    <option value="airline">Airline</option>
                    <option value="dmc">DMC</option>
                    <option value="activity">Activity</option>
                    <option value="guide">Guide</option>
                  </select>
                </FormField>
                <FormField label="Vendor Name" required>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Contact Person" required>
                  <input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Mobile (+91)" required>
                  <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Email">
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="GSTIN">
                  <input maxLength={15} value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="PAN">
                  <input maxLength={10} value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Payment Terms">
                  <input value={form.payment_terms} onChange={(e) => setForm({ ...form, payment_terms: e.target.value })} placeholder="Net 15" className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                {editing && (
                  <FormField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as VendorRecord['status'] })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="blocked">Blocked</option>
                    </select>
                  </FormField>
                )}
                {!editing && (
                  <>
                    <FormField label="Bank Account Ref (encrypted)">
                      <input value={form.bank_ref} onChange={(e) => setForm({ ...form, bank_ref: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                    <FormField label="IFSC">
                      <input maxLength={11} value={form.ifsc} onChange={(e) => setForm({ ...form, ifsc: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                    </FormField>
                  </>
                )}
              </div>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCls}`}>
                <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">Cancel</button>
                <button type="submit" disabled={createMut.isPending || updateMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">Save Vendor</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end" onClick={() => setSelectedId(null)}>
          <div className={`w-full max-w-2xl h-full border-l p-6 flex flex-col overflow-y-auto ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-start justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.name}</h2>
                  <StatusBadge status={detail.kyc_status} />
                  <StatusBadge status={detail.status} />
                </div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">{detail.vendor_code} · {detail.category}</p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)} className="p-1 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>

            {pendingBankChanges.length > 0 && (
              <div className="mt-3 p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Pending bank change verification ({pendingBankChanges[0].new_bank_masked})
                  {pendingBankChanges[0].requested_by === user?.id && ' — awaiting second-person approval'}
                </span>
                {can('suppliers', 'approve') && pendingBankChanges[0].requested_by !== user?.id && (
                  <button
                    type="button"
                    disabled={verifyBankMut.isPending}
                    onClick={async () => {
                      try {
                        await verifyBankMut.mutateAsync({ id: detail.id, changeId: pendingBankChanges[0].id });
                        addToast('Bank change verified and applied.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Verification failed', 'error');
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-semibold text-[11px] cursor-pointer disabled:opacity-50"
                  >
                    Verify Change
                  </button>
                )}
              </div>
            )}

            <div className={`flex flex-wrap gap-2 py-3 border-b ${borderCls} text-xs`}>
              {can('suppliers', 'edit') && (
                <button
                  type="button"
                  disabled={verifyMut.isPending}
                  onClick={async () => {
                    try {
                      await verifyMut.mutateAsync(detail.id);
                      addToast('Vendor KYC marked as verified.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Verify failed', 'error');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-sky-600/15 text-sky-700 dark:text-sky-400 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                </button>
              )}
              {can('suppliers', 'approve') && (
                <button
                  type="button"
                  disabled={approveMut.isPending}
                  onClick={async () => {
                    try {
                      await approveMut.mutateAsync(detail.id);
                      addToast('Vendor approved & activated.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Approve failed', 'error');
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                </button>
              )}
              <button type="button" onClick={() => navigate('/settlement')} className={`px-3 py-1.5 rounded-lg border cursor-pointer ${secBtnCls}`}>
                Record Payment
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await apiRequest<{ data: { lines: Array<Record<string, unknown>> } }>(`/vendors/${detail.id}/statement`);
                    exportToExcelCSV(`vendor-statement-${detail.vendor_code}`, [
                      { key: 'date', label: 'Date' },
                      { key: 'type', label: 'Type' },
                      { key: 'ref', label: 'Reference' },
                      { key: 'debit', label: 'Debit' },
                      { key: 'credit', label: 'Credit' },
                    ], res.data.lines);
                    addToast('Statement downloaded.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Statement export failed', 'error');
                  }
                }}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer ${secBtnCls}`}
              >
                Download Statement
              </button>
              {can('suppliers', 'administer') && (
                <button
                  type="button"
                  disabled={deleteMut.isPending}
                  onClick={async () => {
                    try {
                      await deleteMut.mutateAsync(detail.id);
                      setSelectedId(null);
                      addToast('Vendor archived.', 'info');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Archive failed', 'error');
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${secBtnCls}`}
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-500" /> Archive
                </button>
              )}
            </div>

            <div className={`flex flex-wrap gap-1 py-3 border-b ${borderCls}`}>
              {(['profile', 'tax_bank', 'rates', 'performance', 'ledger'] as VendorTab[]).map((t) => (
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
                  {t.replace('_', ' & ')}
                </button>
              ))}
            </div>

            <div className="py-4 text-xs space-y-4">
              {activeTab === 'profile' && (
                <div className="grid grid-cols-2 gap-3">
                  <div><span className="text-slate-500 dark:text-slate-400">Contact:</span> {detail.contact}</div>
                  <div><span className="text-slate-500 dark:text-slate-400">Mobile:</span> <span className="font-mono">{detail.mobile}</span></div>
                  <div><span className="text-slate-500 dark:text-slate-400">Email:</span> {detail.email || '—'}</div>
                  <div><span className="text-slate-500 dark:text-slate-400">Terms:</span> {detail.payment_terms || '—'}</div>
                </div>
              )}

              {activeTab === 'tax_bank' && (
                <div className="space-y-4">
                  <div className={`grid grid-cols-2 gap-3 p-3 rounded-xl border ${subCardBg}`}>
                    <div><span className="text-slate-500 dark:text-slate-400">PAN:</span> <span className="font-mono">{detail.pan || '—'}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">GSTIN:</span> <span className="font-mono">{detail.gstin || '—'}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">Bank:</span> <span className="font-mono">{revealedBank?.bank_ref ?? detail.bank_ref_masked ?? '—'}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">IFSC:</span> <span className="font-mono">{revealedBank?.ifsc ?? detail.ifsc_masked ?? '—'}</span></div>
                  </div>
                  {can('suppliers', 'reveal') && !revealedBank && (
                    <button
                      type="button"
                      disabled={revealBankMut.isPending}
                      onClick={async () => {
                        try {
                          const r = await revealBankMut.mutateAsync(detail.id);
                          setRevealedBank(r.data);
                          addToast('Bank details revealed (audit-logged).', 'info');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Reveal failed', 'error');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Reveal Bank & IFSC
                    </button>
                  )}

                  {can('suppliers', 'edit') && (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        try {
                          await reqBankMut.mutateAsync({ id: detail.id, new_bank_ref: newBankRef, new_ifsc: newIfsc.toUpperCase() });
                          setNewBankRef('');
                          setNewIfsc('');
                          addToast('Bank change submitted for second-person verification.', 'info');
                        } catch (err: unknown) {
                          addToast(err instanceof Error ? err.message : 'Bank change failed', 'error');
                        }
                      }}
                      className={`p-3 rounded-xl border ${subCardBg} space-y-2`}
                    >
                      <div className="font-semibold">Request Bank Change</div>
                      <div className="grid grid-cols-2 gap-2">
                        <input required placeholder="New Bank Account Ref" value={newBankRef} onChange={(e) => setNewBankRef(e.target.value)} className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                        <input required maxLength={11} placeholder="New IFSC" value={newIfsc} onChange={(e) => setNewIfsc(e.target.value.toUpperCase())} className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                      </div>
                      <button type="submit" disabled={reqBankMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Submit Change Request</button>
                    </form>
                  )}
                </div>
              )}

              {activeTab === 'rates' && (
                <div className="space-y-3">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addRateMut.mutateAsync({
                          id: detail.id,
                          payload: { service: rateSvc, rate: rateAmt, effective_from: rateFrom, effective_to: rateTo || undefined },
                        });
                        setRateSvc(''); setRateAmt(''); setRateFrom(''); setRateTo('');
                        addToast('Rate added.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Rate overlap rejected', 'error');
                      }
                    }}
                    className={`grid grid-cols-2 sm:grid-cols-5 gap-2 p-3 rounded-xl border ${subCardBg}`}
                  >
                    <input required placeholder="Service" value={rateSvc} onChange={(e) => setRateSvc(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <input required type="number" step="0.01" placeholder="INR Rate" value={rateAmt} onChange={(e) => setRateAmt(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                    <input required type="date" value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} title="Effective From" className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <input type="date" value={rateTo} onChange={(e) => setRateTo(e.target.value)} title="Effective To (Optional)" className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <button type="submit" disabled={addRateMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Add Rate</button>
                  </form>
                  {detail.rates.map((r) => (
                    <div key={r.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between`}>
                      <div>
                        <div className="font-semibold">{r.service}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">{formatDate(r.effective_from)} → {formatDate(r.effective_to)}</div>
                      </div>
                      <MoneyText value={r.rate} className="font-bold text-emerald-700 dark:text-emerald-400" />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'performance' && (
                <div className="space-y-3">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addPerfMut.mutateAsync({
                          id: detail.id,
                          payload: { service_confirmations: 1, incidents: 0, rating: Number(perfRating), notes: perfNotes },
                        });
                        setPerfNotes('');
                        addToast('Performance logged.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to log performance', 'error');
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input type="number" min="1" max="5" step="0.5" value={perfRating} onChange={(e) => setPerfRating(e.target.value)} className={`w-20 px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                    <input placeholder="Performance notes..." value={perfNotes} onChange={(e) => setPerfNotes(e.target.value)} className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <button type="submit" disabled={addPerfMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Log</button>
                  </form>
                  {detail.performances.map((p) => (
                    <div key={p.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between`}>
                      <span>{p.notes || 'Service review'}</span>
                      <span className="font-mono text-amber-600 dark:text-amber-400 font-semibold">★ {p.rating}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'ledger' && (
                <div className="space-y-3">
                  <div className={`grid grid-cols-2 gap-3 p-3 rounded-xl border ${subCardBg}`}>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Opening Balance</div>
                      <MoneyText value={ledgerRes?.data.opening_balance || '0.00'} className="font-bold" />
                    </div>
                    <div>
                      <div className="text-slate-500 dark:text-slate-400">Closing Balance</div>
                      <MoneyText value={ledgerRes?.data.closing_balance || '0.00'} className="font-bold" />
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <div className="font-semibold mb-1.5">Purchase Bills ({(ledgerRes?.data.bills as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                      {(ledgerRes?.data.bills as Array<Record<string, unknown>> | undefined)?.map((bill, idx) => (
                        <div key={String(bill.id || idx)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between items-center font-mono mb-1`}>
                          <span>
                            {String(bill.supplier_invoice_no || bill.bill_no || bill.invoice_no || 'Bill')}
                            {(bill.invoice_date || bill.bill_date) ? ` · ${formatDate(String(bill.invoice_date || bill.bill_date))}` : ''}
                          </span>
                          <MoneyText value={String(bill.grand_total || bill.total || '0.00')} className="font-bold" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <div className="font-semibold mb-1.5">Payments ({(ledgerRes?.data.payments as Array<Record<string, unknown>> | undefined)?.length || 0})</div>
                      {(ledgerRes?.data.payments as Array<Record<string, unknown>> | undefined)?.map((pay, idx) => (
                        <div key={String(pay.id || idx)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between items-center font-mono mb-1`}>
                          <span>{String(pay.payment_no || 'Payment')} · {String(pay.mode || '')} · {pay.payment_date ? formatDate(String(pay.payment_date)) : ''}</span>
                          <MoneyText value={String(pay.amount || '0.00')} className="font-bold text-emerald-700 dark:text-emerald-400" />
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
