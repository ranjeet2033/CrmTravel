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
  useAddVendorRateBatchMutation,
  useAddVendorRateMutation,
  useCreateVendorMutation,
  useDeleteVendorMutation,
  useDeleteVendorRateMutation,
  useRequestVendorBankChangeMutation,
  useRevealVendorBankMutation,
  useUpdateVendorMutation,
  useUpdateVendorRateMutation,
  useVendorActionMutation,
  useVendorDetailQuery,
  useVendorLedgerQuery,
  useVendorsQuery,
  useVerifyVendorBankChangeMutation,
  VendorRateRecord,
  VendorRecord,
} from '../../api/useStep4Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR, toLocalDateInputValue } from '../../utils/formatters';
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
  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [rateEntryLayout, setRateEntryLayout] = useState<'matrix' | 'single'>('matrix');
  const [dmcRateTab, setDmcRateTab] = useState<'hotel' | 'transport' | 'activity'>('hotel');
  const [rateHotelId, setRateHotelId] = useState('');
  const [rateRoomCategory, setRateRoomCategory] = useState('Deluxe Room');
  const [rateMealPlan, setRateMealPlan] = useState<'EP' | 'CP' | 'MAP' | 'AP'>('CP');
  const [rateSeasonName, setRateSeasonName] = useState('');
  const [ratePricingUnit, setRatePricingUnit] = useState<'per_night' | 'per_day' | 'per_trip' | 'per_person' | 'per_unit' | 'per_couple' | 'per_event' | 'per_ticket'>('per_day');
  const [rateVehicleCategory, setRateVehicleCategory] = useState('Swift Dzire / Etios');
  const [rateActivityName, setRateActivityName] = useState('');
  const [rateSvc, setRateSvc] = useState('');
  const [rateAmt, setRateAmt] = useState('');
  const [rateExtraPerson, setRateExtraPerson] = useState('');
  const [rateChildNoBed, setRateChildNoBed] = useState('');
  const [rateChildRate, setRateChildRate] = useState('');
  const [rateFrom, setRateFrom] = useState(() => toLocalDateInputValue(0));
  const [rateTo, setRateTo] = useState('');
  const [hotelPlanMatrix, setHotelPlanMatrix] = useState<Record<'EP' | 'CP' | 'MAP' | 'AP', { rate: string; extra: string; cwob: string }>>({
    EP: { rate: '', extra: '', cwob: '' },
    CP: { rate: '', extra: '', cwob: '' },
    MAP: { rate: '', extra: '', cwob: '' },
    AP: { rate: '', extra: '', cwob: '' },
  });
  const [transportSeasonMatrix, setTransportSeasonMatrix] = useState<Record<'Off Season' | 'Mid Season' | 'Peak Season', { rate: string; from: string; to: string }>>({
    'Off Season': { rate: '', from: '', to: '' },
    'Mid Season': { rate: '', from: '', to: '' },
    'Peak Season': { rate: '', from: '', to: '' },
  });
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
  const addRateBatchMut = useAddVendorRateBatchMutation();
  const updateRateMut = useUpdateVendorRateMutation();
  const deleteRateMut = useDeleteVendorRateMutation();
  const reqBankMut = useRequestVendorBankChangeMutation();
  const verifyBankMut = useVerifyVendorBankChangeMutation();
  const revealBankMut = useRevealVendorBankMutation();
  const addPerfMut = useAddVendorPerformanceMutation();

  const vendors = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const pendingBankChanges = (detail?.bank_changes || []).filter((b) => b.status === 'pending');

  useEffect(() => {
    if (!detail) return;
    if (detail.category === 'transport') {
      setDmcRateTab('transport');
      setRatePricingUnit('per_day');
    } else if (detail.category === 'activity') {
      setDmcRateTab('activity');
      setRatePricingUnit('per_person');
    } else {
      setDmcRateTab('hotel');
    }
    setRateEntryLayout('matrix');
    setEditingRateId(null);
  }, [detail?.id, detail?.category]);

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
        <button
          type="button"
          onClick={() => { setSelectedId(v.id); setActiveTab('rates'); setRevealedBank(null); }}
          className="text-left group cursor-pointer"
        >
          <div className="font-semibold group-hover:text-blue-500 transition">{v.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">{v.category} · {v.contact}</div>
        </button>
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
          <button
            type="button"
            onClick={() => { setSelectedId(v.id); setActiveTab('rates'); setRevealedBank(null); }}
            title="Open Rate Cards (Hotel / Transport / Activity)"
            className="px-2 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold cursor-pointer"
          >
            Rates
          </button>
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
          <div className={`w-full max-w-4xl h-full border-l p-5 sm:p-6 flex flex-col overflow-y-auto overflow-x-hidden ${cardBg}`} onClick={(e) => e.stopPropagation()}>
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

            <div className="py-4 text-xs space-y-4 min-w-0">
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

              {activeTab === 'rates' && (() => {
                const HOTEL_PLANS = ['EP', 'CP', 'MAP', 'AP'] as const;
                const TRANSPORT_SEASONS = ['Off Season', 'Mid Season', 'Peak Season'] as const;
                const supportsTypedTariff = ['hotel', 'transport', 'activity', 'dmc'].includes(detail.category);
                const resolvedCategory = supportsTypedTariff ? dmcRateTab : 'general';
                const activeRateType = resolvedCategory;
                const isMatrixCapable = !editingRateId && (activeRateType === 'hotel' || activeRateType === 'transport');
                const showMatrixForm = isMatrixCapable && rateEntryLayout === 'matrix';

                const resetRateForm = () => {
                  setEditingRateId(null);
                  setRateHotelId('');
                  setRateRoomCategory('Deluxe Room');
                  setRateMealPlan('CP');
                  setRateSeasonName('');
                  setRatePricingUnit(activeRateType === 'activity' ? 'per_person' : 'per_day');
                  setRateVehicleCategory('Swift Dzire / Etios');
                  setRateActivityName('');
                  setRateSvc('');
                  setRateAmt('');
                  setRateExtraPerson('');
                  setRateChildNoBed('');
                  setRateChildRate('');
                  setRateFrom(toLocalDateInputValue(0));
                  setRateTo('');
                  setHotelPlanMatrix({
                    EP: { rate: '', extra: '', cwob: '' },
                    CP: { rate: '', extra: '', cwob: '' },
                    MAP: { rate: '', extra: '', cwob: '' },
                    AP: { rate: '', extra: '', cwob: '' },
                  });
                  setTransportSeasonMatrix({
                    'Off Season': { rate: '', from: '', to: '' },
                    'Mid Season': { rate: '', from: '', to: '' },
                    'Peak Season': { rate: '', from: '', to: '' },
                  });
                };

                const inferRateType = (r: VendorRateRecord): 'hotel' | 'transport' | 'activity' | 'general' => {
                  if (r.rate_type === 'hotel' || r.rate_type === 'transport' || r.rate_type === 'activity' || r.rate_type === 'general') {
                    return r.rate_type;
                  }
                  if (r.room_category || r.meal_plan) return 'hotel';
                  if (r.vehicle_category) return 'transport';
                  if (r.activity_name) return 'activity';
                  return 'general';
                };

                const startEditRate = (r: VendorRateRecord) => {
                  const inferred = inferRateType(r);
                  if (supportsTypedTariff && (inferred === 'hotel' || inferred === 'transport' || inferred === 'activity')) {
                    setDmcRateTab(inferred);
                  }
                  setRateEntryLayout('single');
                  setEditingRateId(r.id);
                  setRateHotelId(r.hotel_id || '');
                  setRateRoomCategory(r.room_category || r.service || 'Deluxe Room');
                  setRateMealPlan((r.meal_plan as 'EP' | 'CP' | 'MAP' | 'AP') || 'CP');
                  setRateSeasonName(r.season_name || '');
                  setRatePricingUnit((r.pricing_unit as 'per_night' | 'per_day' | 'per_trip' | 'per_person' | 'per_unit' | 'per_couple' | 'per_event' | 'per_ticket') || (inferred === 'activity' ? 'per_person' : 'per_day'));
                  setRateVehicleCategory(r.vehicle_category || r.service || 'Swift Dzire / Etios');
                  setRateActivityName(r.activity_name || r.service || '');
                  setRateSvc(r.service);
                  setRateAmt(String(r.rate ?? ''));
                  setRateExtraPerson(String(r.extra_person_rate ?? '0'));
                  setRateChildNoBed(String(r.child_without_bed_rate ?? '0'));
                  setRateChildRate(String(r.child_rate ?? '0'));
                  setRateFrom(r.effective_from ? String(r.effective_from).slice(0, 10) : toLocalDateInputValue(0));
                  setRateTo(r.effective_to ? String(r.effective_to).slice(0, 10) : '');
                };

                const hotelRates = detail.rates.filter((r) => inferRateType(r) === 'hotel');
                const transportRates = detail.rates.filter((r) => inferRateType(r) === 'transport');

                const hotelMatrixGroups = hotelRates.reduce<Record<string, { label: string; hotelName?: string; season?: string; plans: Partial<Record<'EP' | 'CP' | 'MAP' | 'AP', VendorRateRecord>> }>>((acc, r) => {
                  const key = `${r.hotel_id || 'vendor'}__${r.room_category || r.service}__${r.season_name || ''}`;
                  if (!acc[key]) {
                    acc[key] = {
                      label: r.room_category || r.service,
                      hotelName: r.hotel?.name,
                      season: r.season_name || undefined,
                      plans: {},
                    };
                  }
                  const plan = (r.meal_plan as 'EP' | 'CP' | 'MAP' | 'AP') || 'EP';
                  acc[key].plans[plan] = r;
                  return acc;
                }, {});

                const transportMatrixGroups = transportRates.reduce<Record<string, { vehicle: string; unit: string; seasons: Record<string, VendorRateRecord> }>>((acc, r) => {
                  const vehicle = r.vehicle_category || r.service;
                  const unit = r.pricing_unit || 'per_day';
                  const key = `${vehicle}__${unit}`;
                  if (!acc[key]) {
                    acc[key] = { vehicle, unit, seasons: {} };
                  }
                  const seasonKey = r.season_name || 'Standard';
                  acc[key].seasons[seasonKey] = r;
                  return acc;
                }, {});

                return (
                <div className="space-y-3 min-w-0">
                  {supportsTypedTariff && !editingRateId && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500 mr-1">Rate Card Type:</span>
                      {([
                        { id: 'hotel', label: 'Hotel Room Matrix (EP/CP/MAP/AP)' },
                        { id: 'transport', label: 'Transport (Off / Mid / Peak Season)' },
                        { id: 'activity', label: 'Hotel Services / Activity' },
                      ] as const).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => {
                            setDmcRateTab(t.id);
                            setRateEntryLayout('matrix');
                            setRatePricingUnit(t.id === 'activity' ? 'per_person' : 'per_day');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                            dmcRateTab === t.id
                              ? 'bg-blue-600 text-white'
                              : `${subCardBg} text-slate-600 dark:text-slate-300 border`
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        if (showMatrixForm && activeRateType === 'hotel') {
                          const batch = HOTEL_PLANS.filter((p) => Number(hotelPlanMatrix[p].rate || 0) > 0).map((p) => ({
                            rate_type: 'hotel' as const,
                            hotel_id: rateHotelId || null,
                            room_category: rateRoomCategory.trim(),
                            meal_plan: p,
                            season_name: rateSeasonName.trim() || null,
                            pricing_unit: 'per_night' as const,
                            rate: hotelPlanMatrix[p].rate,
                            extra_person_rate: hotelPlanMatrix[p].extra || '0',
                            child_without_bed_rate: hotelPlanMatrix[p].cwob || '0',
                            effective_from: rateFrom,
                            effective_to: rateTo || null,
                          }));
                          if (batch.length === 0) {
                            addToast('Enter a room rate for at least one plan (EP / CP / MAP / AP).', 'error');
                            return;
                          }
                          await addRateBatchMut.mutateAsync({ id: detail.id, rates: batch });
                          addToast(`Saved ${batch.length} plan rate(s) for ${rateRoomCategory.trim()}.`, 'success');
                          resetRateForm();
                          return;
                        }

                        if (showMatrixForm && activeRateType === 'transport') {
                          const batch = TRANSPORT_SEASONS.filter((s) => Number(transportSeasonMatrix[s].rate || 0) > 0).map((s) => ({
                            rate_type: 'transport' as const,
                            vehicle_category: rateVehicleCategory.trim(),
                            season_name: s,
                            pricing_unit: ratePricingUnit,
                            rate: transportSeasonMatrix[s].rate,
                            effective_from: transportSeasonMatrix[s].from || rateFrom,
                            effective_to: transportSeasonMatrix[s].to || rateTo || null,
                          }));
                          if (batch.length === 0) {
                            addToast('Enter a rate for at least one season (Off / Mid / Peak).', 'error');
                            return;
                          }
                          await addRateBatchMut.mutateAsync({ id: detail.id, rates: batch });
                          addToast(`Saved ${batch.length} seasonal transport rate(s) for ${rateVehicleCategory.trim()}.`, 'success');
                          resetRateForm();
                          return;
                        }

                        const payload =
                          activeRateType === 'hotel'
                            ? {
                                rate_type: 'hotel' as const,
                                hotel_id: rateHotelId || null,
                                room_category: rateRoomCategory.trim(),
                                meal_plan: rateMealPlan,
                                season_name: rateSeasonName.trim() || null,
                                pricing_unit: 'per_night' as const,
                                rate: rateAmt,
                                extra_person_rate: rateExtraPerson || '0',
                                child_without_bed_rate: rateChildNoBed || '0',
                                effective_from: rateFrom,
                                effective_to: rateTo || null,
                              }
                            : activeRateType === 'transport'
                            ? {
                                rate_type: 'transport' as const,
                                vehicle_category: rateVehicleCategory.trim(),
                                season_name: rateSeasonName.trim() || null,
                                pricing_unit: ratePricingUnit,
                                rate: rateAmt,
                                effective_from: rateFrom,
                                effective_to: rateTo || null,
                              }
                            : activeRateType === 'activity'
                            ? {
                                rate_type: 'activity' as const,
                                hotel_id: rateHotelId || null,
                                activity_name: rateActivityName.trim(),
                                season_name: rateSeasonName.trim() || null,
                                pricing_unit: ratePricingUnit,
                                rate: rateAmt,
                                child_rate: rateChildRate || '0',
                                effective_from: rateFrom,
                                effective_to: rateTo || null,
                              }
                            : {
                                rate_type: 'general' as const,
                                service: rateSvc.trim(),
                                season_name: rateSeasonName.trim() || null,
                                rate: rateAmt,
                                effective_from: rateFrom,
                                effective_to: rateTo || null,
                              };

                        if (editingRateId) {
                          await updateRateMut.mutateAsync({
                            vendorId: detail.id,
                            rateId: editingRateId,
                            payload,
                          });
                          addToast('Rate updated.', 'success');
                        } else {
                          await addRateMut.mutateAsync({
                            id: detail.id,
                            payload,
                          });
                          addToast('Supplier rate added.', 'success');
                        }
                        resetRateForm();
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Rate save failed (check overlap dates)', 'error');
                      }
                    }}
                    className={`p-3.5 rounded-xl border ${subCardBg} space-y-2.5`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-xs">
                        {editingRateId
                          ? 'Edit Rate Card Entry'
                          : activeRateType === 'hotel'
                          ? 'Hotel Tariff Card (Room-Wise & Plan-Wise)'
                          : activeRateType === 'transport'
                          ? 'Transport Tariff Card (Vehicle & Season-Wise)'
                          : activeRateType === 'activity'
                          ? 'Activity / Sightseeing Rate Card'
                          : 'Add Supplier Rate'}
                      </span>
                      <div className="flex items-center gap-2">
                        {isMatrixCapable && (
                          <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-[10px] font-semibold">
                            <button
                              type="button"
                              onClick={() => setRateEntryLayout('matrix')}
                              className={`px-2 py-0.5 cursor-pointer ${rateEntryLayout === 'matrix' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                            >
                              {activeRateType === 'hotel' ? 'EP/CP/MAP/AP Matrix' : '3-Season Matrix'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setRateEntryLayout('single')}
                              className={`px-2 py-0.5 cursor-pointer ${rateEntryLayout === 'single' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                            >
                              Single Row
                            </button>
                          </div>
                        )}
                        {editingRateId && (
                          <button type="button" onClick={resetRateForm} className="text-[11px] text-blue-500 hover:underline cursor-pointer">
                            Cancel Edit
                          </button>
                        )}
                      </div>
                    </div>

                    {activeRateType === 'hotel' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {(detail.hotels || []).length > 0 && (
                            <div className="col-span-2">
                              <label className="block text-[10px] text-slate-500 mb-0.5">Hotel Property (Optional)</label>
                              <select value={rateHotelId} onChange={(e) => setRateHotelId(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                                <option value="">All Hotels / Vendor Level</option>
                                {(detail.hotels || []).map((h) => (
                                  <option key={h.id} value={h.id}>{h.name}</option>
                                ))}
                              </select>
                            </div>
                          )}
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Room Category *</label>
                            <input
                              required
                              list="vendor-room-categories"
                              placeholder="e.g. Deluxe Room"
                              value={rateRoomCategory}
                              onChange={(e) => setRateRoomCategory(e.target.value)}
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                            />
                            <datalist id="vendor-room-categories">
                              <option value="Standard Room" />
                              <option value="Deluxe Room" />
                              <option value="Super Deluxe Room" />
                              <option value="Family Inter-Connected" />
                              <option value="Suite Room" />
                              <option value="Executive Suite" />
                            </datalist>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Season (Optional)</label>
                            <input
                              list="vendor-season-options"
                              placeholder="e.g. Peak Season"
                              value={rateSeasonName}
                              onChange={(e) => setRateSeasonName(e.target.value)}
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                            />
                            <datalist id="vendor-season-options">
                              <option value="Standard" />
                              <option value="Off Season" />
                              <option value="Mid Season" />
                              <option value="Peak Season" />
                            </datalist>
                          </div>
                        </div>

                        {showMatrixForm ? (
                          <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
                            <table className="w-full text-[11px]">
                              <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                                <tr>
                                  <th className="text-left px-2 py-1.5 font-semibold">Component / Night</th>
                                  <th className="text-left px-2 py-1.5 font-semibold">EP (Room Only)</th>
                                  <th className="text-left px-2 py-1.5 font-semibold">CP (+Bkfst)</th>
                                  <th className="text-left px-2 py-1.5 font-semibold">MAP (+Bkfst+Meal)</th>
                                  <th className="text-left px-2 py-1.5 font-semibold">AP (All Meals)</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                <tr>
                                  <td className="px-2 py-1.5 font-medium">Room Rate (INR)</td>
                                  {HOTEL_PLANS.map((p) => (
                                    <td key={p} className="px-1.5 py-1">
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder={p === 'EP' ? '3000' : p === 'CP' ? '3500' : p === 'MAP' ? '4000' : '4500'}
                                        value={hotelPlanMatrix[p].rate}
                                        onChange={(e) => setHotelPlanMatrix((prev) => ({ ...prev, [p]: { ...prev[p], rate: e.target.value } }))}
                                        className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                      />
                                    </td>
                                  ))}
                                </tr>
                                <tr>
                                  <td className="px-2 py-1.5 font-medium">Extra Bed / Person</td>
                                  {HOTEL_PLANS.map((p) => (
                                    <td key={p} className="px-1.5 py-1">
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder={p === 'EP' ? '800' : p === 'CP' ? '1000' : p === 'MAP' ? '1500' : '1800'}
                                        value={hotelPlanMatrix[p].extra}
                                        onChange={(e) => setHotelPlanMatrix((prev) => ({ ...prev, [p]: { ...prev[p], extra: e.target.value } }))}
                                        className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                      />
                                    </td>
                                  ))}
                                </tr>
                                <tr>
                                  <td className="px-2 py-1.5 font-medium">CWOB (Child w/o Bed)</td>
                                  {HOTEL_PLANS.map((p) => (
                                    <td key={p} className="px-1.5 py-1">
                                      <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder={p === 'EP' ? '0' : p === 'CP' ? '350' : p === 'MAP' ? '700' : '900'}
                                        value={hotelPlanMatrix[p].cwob}
                                        onChange={(e) => setHotelPlanMatrix((prev) => ({ ...prev, [p]: { ...prev[p], cwob: e.target.value } }))}
                                        className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                      />
                                    </td>
                                  ))}
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-0.5">Meal Plan *</label>
                              <select value={rateMealPlan} onChange={(e) => setRateMealPlan(e.target.value as 'EP' | 'CP' | 'MAP' | 'AP')} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                                <option value="EP">EP (Room Only)</option>
                                <option value="CP">CP (Room + Breakfast)</option>
                                <option value="MAP">MAP (Bkfst + Dinner)</option>
                                <option value="AP">AP (All Meals)</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-0.5">Room Rate / Night *</label>
                              <input required type="number" step="0.01" min="0" placeholder="3000" value={rateAmt} onChange={(e) => setRateAmt(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-0.5">Extra Bed / Person</label>
                              <input type="number" step="0.01" min="0" placeholder="1000" value={rateExtraPerson} onChange={(e) => setRateExtraPerson(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            </div>
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-0.5">CWOB / Night</label>
                              <input type="number" step="0.01" min="0" placeholder="700" value={rateChildNoBed} onChange={(e) => setRateChildNoBed(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Effective From *</label>
                            <input required type="date" value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Effective To (Optional)</label>
                            <input type="date" min={rateFrom || undefined} value={rateTo} onChange={(e) => setRateTo(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </div>
                          <div className="col-span-2 flex justify-end">
                            <button type="submit" disabled={addRateMut.isPending || addRateBatchMut.isPending || updateRateMut.isPending} className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">
                              {editingRateId ? 'Update Rate' : showMatrixForm ? 'Save Hotel Plan Matrix' : 'Save Room Rate'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeRateType === 'transport' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <div className="col-span-2">
                            <label className="block text-[10px] text-slate-500 mb-0.5">Vehicle Category *</label>
                            <input
                              required
                              list="vendor-vehicle-categories"
                              placeholder="e.g. Innova Crysta"
                              value={rateVehicleCategory}
                              onChange={(e) => setRateVehicleCategory(e.target.value)}
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                            />
                            <datalist id="vendor-vehicle-categories">
                              <option value="Swift Dzire / Etios" />
                              <option value="Ertiga" />
                              <option value="Toyota Innova" />
                              <option value="Innova Crysta" />
                              <option value="Toyota Fortuner" />
                              <option value="Tempo Traveller 12 Seater" />
                              <option value="Tempo Traveller 17 Seater" />
                              <option value="Force Urbania" />
                              <option value="Mini Bus 27 Seater" />
                            </datalist>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Billing Unit *</label>
                            <select
                              value={ratePricingUnit}
                              onChange={(e) => setRatePricingUnit(e.target.value as 'per_day' | 'per_trip')}
                              className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                            >
                              <option value="per_day">Per Day</option>
                              <option value="per_trip">Per Trip</option>
                            </select>
                          </div>
                          {!showMatrixForm && (
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-0.5">Season Name</label>
                              <input
                                list="vendor-season-options"
                                placeholder="e.g. Peak Season"
                                value={rateSeasonName}
                                onChange={(e) => setRateSeasonName(e.target.value)}
                                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                              />
                            </div>
                          )}
                        </div>

                        {showMatrixForm ? (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            {TRANSPORT_SEASONS.map((season) => (
                              <div key={season} className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 space-y-1.5">
                                <div className="font-semibold text-[11px]">{season}</div>
                                <input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  placeholder="Rate (INR)"
                                  value={transportSeasonMatrix[season].rate}
                                  onChange={(e) => setTransportSeasonMatrix((prev) => ({ ...prev, [season]: { ...prev[season], rate: e.target.value } }))}
                                  className={`w-full px-2 py-1 rounded border text-xs font-mono ${inputBg}`}
                                />
                                <div className="grid grid-cols-2 gap-1">
                                  <input
                                    type="date"
                                    title={`${season} Effective From (optional override)`}
                                    value={transportSeasonMatrix[season].from}
                                    onChange={(e) => setTransportSeasonMatrix((prev) => ({ ...prev, [season]: { ...prev[season], from: e.target.value } }))}
                                    className={`w-full px-1.5 py-1 rounded border text-[10px] ${inputBg}`}
                                  />
                                  <input
                                    type="date"
                                    title={`${season} Effective To (optional)`}
                                    value={transportSeasonMatrix[season].to}
                                    onChange={(e) => setTransportSeasonMatrix((prev) => ({ ...prev, [season]: { ...prev[season], to: e.target.value } }))}
                                    className={`w-full px-1.5 py-1 rounded border text-[10px] ${inputBg}`}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10px] text-slate-500 mb-0.5">Vehicle Rate (INR) *</label>
                              <input required type="number" step="0.01" min="0" placeholder="3500" value={rateAmt} onChange={(e) => setRateAmt(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Default Effective From *</label>
                            <input required type="date" value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-500 mb-0.5">Default Effective To</label>
                            <input type="date" min={rateFrom || undefined} value={rateTo} onChange={(e) => setRateTo(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                          </div>
                          <div className="col-span-2 flex justify-end">
                            <button type="submit" disabled={addRateMut.isPending || addRateBatchMut.isPending || updateRateMut.isPending} className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">
                              {editingRateId ? 'Update Rate' : showMatrixForm ? 'Save Season Matrix' : 'Save Vehicle Rate'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeRateType === 'activity' && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-end">
                        {(detail.hotels || []).length > 0 && (
                          <div className="col-span-2 sm:col-span-4">
                            <label className="block text-[10px] text-slate-500 mb-0.5">Hotel Property (Optional — for hotel-specific services)</label>
                            <select value={rateHotelId} onChange={(e) => setRateHotelId(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                              <option value="">All Hotels / Vendor Level</option>
                              {(detail.hotels || []).map((h) => (
                                <option key={h.id} value={h.id}>{h.name}</option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div className="col-span-2">
                          <label className="block text-[10px] text-slate-500 mb-0.5">Hotel Service / Activity Name *</label>
                          <input
                            required
                            list="vendor-activity-names"
                            placeholder="e.g. Candle Light Dinner / Room Decoration"
                            value={rateActivityName}
                            onChange={(e) => setRateActivityName(e.target.value)}
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                          />
                          <datalist id="vendor-activity-names">
                            <option value="Candle Light Dinner" />
                            <option value="Room Decoration" />
                            <option value="Honeymoon Bed Decoration" />
                            <option value="Conference Arrangements" />
                            <option value="Musical Concert" />
                            <option value="Gala Dinner" />
                            <option value="Bonfire & Music" />
                            <option value="Gondola Phase 1 + 2" />
                            <option value="Shikara Ride (Dal Lake)" />
                            <option value="River Rafting" />
                            <option value="Desert Safari" />
                            <option value="Scuba Diving" />
                            <option value="City Sightseeing Pass" />
                          </datalist>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Season Name</label>
                          <input list="vendor-season-options" placeholder="e.g. Peak Season" value={rateSeasonName} onChange={(e) => setRateSeasonName(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Billing Unit *</label>
                          <select value={ratePricingUnit} onChange={(e) => setRatePricingUnit(e.target.value as 'per_person' | 'per_unit' | 'per_couple' | 'per_event' | 'per_ticket' | 'per_day' | 'per_night' | 'per_trip')} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                            <option value="per_couple">Per Couple</option>
                            <option value="per_unit">Flat / Per Setup</option>
                            <option value="per_event">Per Event</option>
                            <option value="per_person">Per Person</option>
                            <option value="per_ticket">Per Ticket</option>
                            <option value="per_day">Per Day</option>
                            <option value="per_night">Per Night</option>
                            <option value="per_trip">Per Trip</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Adult Rate (INR) *</label>
                          <input required type="number" step="0.01" min="0" placeholder="1800" value={rateAmt} onChange={(e) => setRateAmt(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Child Rate (INR)</label>
                          <input type="number" step="0.01" min="0" placeholder="1200" value={rateChildRate} onChange={(e) => setRateChildRate(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Effective From *</label>
                          <input required type="date" value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">Effective To</label>
                          <input type="date" min={rateFrom || undefined} value={rateTo} onChange={(e) => setRateTo(e.target.value)} className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                        </div>
                        <div className="col-span-2 sm:col-span-4 flex justify-end">
                          <button type="submit" disabled={addRateMut.isPending || updateRateMut.isPending} className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">
                            {editingRateId ? 'Update Activity Rate' : 'Save Activity Rate'}
                          </button>
                        </div>
                      </div>
                    )}

                    {activeRateType === 'general' && (
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        <input required placeholder="Service" value={rateSvc} onChange={(e) => setRateSvc(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                        <input required type="number" step="0.01" min="0" placeholder="INR Rate" value={rateAmt} onChange={(e) => setRateAmt(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                        <input required type="date" value={rateFrom} onChange={(e) => setRateFrom(e.target.value)} title="Effective From" className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                        <input type="date" value={rateTo} onChange={(e) => setRateTo(e.target.value)} title="Effective To (Optional)" className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                        <button type="submit" disabled={addRateMut.isPending || updateRateMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">
                          {editingRateId ? 'Update Rate' : 'Add Rate'}
                        </button>
                      </div>
                    )}
                  </form>

                  {Object.keys(hotelMatrixGroups).length > 0 && (
                    <div className={`p-3 rounded-xl border ${subCardBg} space-y-2`}>
                      <div className="font-semibold text-xs text-slate-600 dark:text-slate-300">Hotel Room & Plan Tariff Matrix (EP / CP / MAP / AP)</div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                            <tr>
                              <th className="text-left py-1.5 pr-2">Room Type</th>
                              {HOTEL_PLANS.map((p) => (
                                <th key={p} className="text-right py-1.5 px-2">{p}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                            {Object.entries(hotelMatrixGroups).map(([k, grp]) => (
                              <tr key={k}>
                                <td className="py-1.5 pr-2 font-semibold">
                                  {grp.label}
                                  {grp.hotelName && <span className="block text-[10px] font-normal text-slate-400">{grp.hotelName}</span>}
                                  {grp.season && <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[9px]">{grp.season}</span>}
                                </td>
                                {HOTEL_PLANS.map((p) => {
                                  const cell = grp.plans[p];
                                  return (
                                    <td key={p} className="py-1.5 px-2 text-right font-mono align-top">
                                      {cell ? (
                                        <div>
                                          <div className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(cell.rate)}</div>
                                          <div className="text-[9px] text-slate-400">
                                            EB: {formatINR(cell.extra_person_rate || 0)} · CWOB: {formatINR(cell.child_without_bed_rate || 0)}
                                          </div>
                                        </div>
                                      ) : (
                                        <span className="text-slate-400">—</span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {Object.keys(transportMatrixGroups).length > 0 && (
                    <div className={`p-3 rounded-xl border ${subCardBg} space-y-2`}>
                      <div className="font-semibold text-xs text-slate-600 dark:text-slate-300">Vehicle Rental Tariff Matrix (Off / Mid / Peak Season)</div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px]">
                          <thead className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                            <tr>
                              <th className="text-left py-1.5 pr-2">Vehicle Category</th>
                              {TRANSPORT_SEASONS.map((s) => (
                                <th key={s} className="text-right py-1.5 px-2">{s}</th>
                              ))}
                              <th className="text-right py-1.5 px-2">Other / Std</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                            {Object.entries(transportMatrixGroups).map(([k, grp]) => {
                              const otherEntries = Object.entries(grp.seasons).filter(([sName]) => !(TRANSPORT_SEASONS as readonly string[]).includes(sName));
                              return (
                                <tr key={k}>
                                  <td className="py-1.5 pr-2 font-semibold">
                                    {grp.vehicle}
                                    <span className="ml-1.5 text-[10px] font-mono text-slate-400">({grp.unit === 'per_trip' ? 'Per Trip' : 'Per Day'})</span>
                                  </td>
                                  {TRANSPORT_SEASONS.map((s) => {
                                    const cell = grp.seasons[s];
                                    return (
                                      <td key={s} className="py-1.5 px-2 text-right font-mono">
                                        {cell ? (
                                          <div>
                                            <div className="font-bold text-emerald-600 dark:text-emerald-400">{formatINR(cell.rate)}</div>
                                            <div className="text-[9px] text-slate-400">{formatDate(cell.effective_from)}</div>
                                          </div>
                                        ) : (
                                          <span className="text-slate-400">—</span>
                                        )}
                                      </td>
                                    );
                                  })}
                                  <td className="py-1.5 px-2 text-right font-mono">
                                    {otherEntries.length > 0
                                      ? otherEntries.map(([sName, c]) => (
                                          <div key={c.id}>{sName}: {formatINR(c.rate)}</div>
                                        ))
                                      : <span className="text-slate-400">—</span>}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {detail.rates.length === 0 ? (
                    <div className="p-4 text-center text-slate-400">No supplier rates recorded yet.</div>
                  ) : (
                    detail.rates.map((r) => {
                      const rType = inferRateType(r);
                      return (
                      <div key={r.id} className={`p-3 rounded-xl border ${subCardBg} flex flex-wrap items-center justify-between gap-2`}>
                        <div className="space-y-0.5">
                          <div className="font-semibold flex flex-wrap items-center gap-1.5">
                            <span>{r.room_category || r.vehicle_category || r.activity_name || r.service}</span>
                            {r.meal_plan && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-600 dark:text-blue-400 font-mono text-[10px] font-bold">
                                {r.meal_plan}
                              </span>
                            )}
                            {r.season_name && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-mono text-[10px] font-bold">
                                {r.season_name}
                              </span>
                            )}
                            {r.pricing_unit && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px] font-mono">
                                {r.pricing_unit.replace('_', ' ')}
                              </span>
                            )}
                            {r.hotel?.name && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px]">
                                {r.hotel.name}
                              </span>
                            )}
                          </div>
                          {rType === 'hotel' && (
                            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                              Room: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(r.rate)}</span>
                              {' · '}Extra Person: <span className="font-semibold">{formatINR(r.extra_person_rate || 0)}</span>
                              {' · '}CWOB: <span className="font-semibold">{formatINR(r.child_without_bed_rate || 0)}</span>
                              <span className="text-slate-400"> / night</span>
                            </div>
                          )}
                          {rType === 'transport' && (
                            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                              Vehicle Rate: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(r.rate)}</span>
                              <span className="text-slate-400"> {r.pricing_unit === 'per_trip' ? '/ trip' : '/ day'}</span>
                            </div>
                          )}
                          {rType === 'activity' && (
                            <div className="text-[11px] font-mono text-slate-600 dark:text-slate-300">
                              Adult: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{formatINR(r.rate)}</span>
                              {' · '}Child: <span className="font-semibold">{formatINR(r.child_rate || 0)}</span>
                              <span className="text-slate-400"> ({(r.pricing_unit || 'per_person').replace('_', ' ')})</span>
                            </div>
                          )}
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                            {formatDate(r.effective_from)} → {r.effective_to ? formatDate(r.effective_to) : 'Open-ended'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <MoneyText value={r.rate} className="font-bold text-emerald-700 dark:text-emerald-400" />
                          {can('suppliers', 'edit') && (
                            <>
                              <button
                                type="button"
                                onClick={() => startEditRate(r)}
                                title="Edit Rate"
                                className="p-1.5 rounded-lg hover:bg-blue-500/10 text-blue-500 cursor-pointer"
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={deleteRateMut.isPending}
                                onClick={async () => {
                                  try {
                                    await deleteRateMut.mutateAsync({ vendorId: detail.id, rateId: r.id });
                                    addToast('Rate deleted.', 'info');
                                  } catch (err: unknown) {
                                    addToast(err instanceof Error ? err.message : 'Failed to delete rate', 'error');
                                  }
                                }}
                                title="Delete Rate"
                                className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-500 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      );
                    })
                  )}
                </div>
                );
              })()}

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
