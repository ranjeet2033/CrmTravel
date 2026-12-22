import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, Plus, Search, Download, FileText, Columns, Edit2, Eye, Send, X, Upload, Shield, Trash2 } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import FormField from '../common/FormField';
import EmptyState from '../common/EmptyState';
import {
  CustomerRecord,
  useAddConsentMutation,
  useAddCustomerDocumentMutation,
  useAddTravellerMutation,
  useCreateCustomerMutation,
  useCustomerConsentsQuery,
  useCustomerDocumentsQuery,
  useCustomerHistoryQuery,
  useCustomersQuery,
  useCustomerTravellersQuery,
  useDeleteCustomerMutation,
  useRevealTravellerMutation,
  useSendCustomerMessageMutation,
  useUpdateCustomerMutation,
} from '../../api/useStep3Api';
import { useUploadFileMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

type CustomerTab = 'profile' | 'travellers' | 'documents' | 'consent' | 'history';

export default function CustomersView() {
  const { theme, can, addToast } = useAuthStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    customer_code: '',
    name: '',
    mobile: '',
    email: '',
    city: '',
    state: '',
    pan: '',
    gstin: '',
    communication_channel: 'whatsapp' as CustomerRecord['communication_channel'],
    status: 'active' as CustomerRecord['status'],
    notes: '',
  });

  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [activeTab, setActiveTab] = useState<CustomerTab>('profile');
  const [revealedRefs, setRevealedRefs] = useState<Record<string, string>>({});

  // Document form
  const [docType, setDocType] = useState('passport');
  const [docExpiry, setDocExpiry] = useState('');

  // Traveller form
  const [travName, setTravName] = useState('');
  const [travNat, setTravNat] = useState('Indian');
  const [travDocRef, setTravDocRef] = useState('');
  const [travExpiry, setTravExpiry] = useState('');

  // Consent form
  const [consentChannel, setConsentChannel] = useState('whatsapp');
  const [consentPurpose, setConsentPurpose] = useState('transactional');
  const [consentStatus, setConsentStatus] = useState<'granted' | 'revoked'>('granted');
  const [consentSource, setConsentSource] = useState('crm_agent');

  // Message modal
  const [msgText, setMsgText] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (formOpen) setFormOpen(false);
        else if (selectedCustomer) setSelectedCustomer(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [formOpen, selectedCustomer]);

  const { data: listRes, isLoading, isError, refetch } = useCustomersQuery({
    search: search || undefined,
    status: statusFilter || undefined,
    page,
    page_size: pageSize,
    sort_by: sortBy,
    sort_dir: sortDir,
  });

  const customerId = selectedCustomer?.id || null;
  const { data: travRes } = useCustomerTravellersQuery(activeTab === 'travellers' ? customerId : null);
  const { data: docsRes } = useCustomerDocumentsQuery(activeTab === 'documents' ? customerId : null);
  const { data: consentsRes } = useCustomerConsentsQuery(activeTab === 'consent' ? customerId : null);
  const { data: historyRes } = useCustomerHistoryQuery(activeTab === 'history' ? customerId : null);

  const createMut = useCreateCustomerMutation();
  const updateMut = useUpdateCustomerMutation();
  const deleteMut = useDeleteCustomerMutation();
  const addTravMut = useAddTravellerMutation();
  const revealMut = useRevealTravellerMutation();
  const addDocMut = useAddCustomerDocumentMutation();
  const addConsentMut = useAddConsentMutation();
  const sendMsgMut = useSendCustomerMessageMutation();
  const uploadMut = useUploadFileMutation();

  const customers = listRes?.data || [];
  const meta = listRes?.meta;

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setForm({
      customer_code: '',
      name: '',
      mobile: '',
      email: '',
      city: '',
      state: '',
      pan: '',
      gstin: '',
      communication_channel: 'whatsapp',
      status: 'active',
      notes: '',
    });
    setFormOpen(true);
  };

  const openEdit = (c: CustomerRecord) => {
    setEditing(c);
    setFormError(null);
    setForm({
      customer_code: c.customer_code,
      name: c.name,
      mobile: c.mobile,
      email: c.email || '',
      city: c.city || '',
      state: c.state || '',
      pan: c.pan || '',
      gstin: c.gstin || '',
      communication_channel: c.communication_channel,
      status: c.status,
      notes: c.notes || '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload = {
        ...form,
        email: form.email.trim() || null,
        pan: form.pan.trim().toUpperCase() || null,
        gstin: form.gstin.trim().toUpperCase() || null,
      };
      if (editing) {
        const res = await updateMut.mutateAsync({ id: editing.id, payload });
        if (selectedCustomer?.id === editing.id && res?.data) {
          setSelectedCustomer(res.data);
        }
        addToast('Customer updated.', 'success');
      } else {
        await createMut.mutateAsync(payload);
        addToast('Customer created.', 'success');
      }
      setFormOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to save customer');
    }
  };

  const handleReveal = async (travellerId: string) => {
    if (!selectedCustomer) return;
    try {
      const res = await revealMut.mutateAsync({ customerId: selectedCustomer.id, travellerId });
      setRevealedRefs((prev) => ({ ...prev, [travellerId]: res.data.document_ref || '—' }));
      addToast('Document reference revealed (audit-logged).', 'info');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Reveal denied', 'error');
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedCustomer) return;
    try {
      const up = await uploadMut.mutateAsync(file);
      await addDocMut.mutateAsync({
        customerId: selectedCustomer.id,
        payload: { file_id: up.data.id, type: docType, expiry: docExpiry || undefined },
      });
      setDocExpiry('');
      addToast('Customer document uploaded.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  const allColumns: ColumnDef<CustomerRecord>[] = [
    { key: 'customer_code', label: 'Code', sortable: true, render: (c) => <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{c.customer_code}</span> },
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      render: (c) => (
        <div>
          <div className="font-semibold">{c.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{c.email || '—'}</div>
        </div>
      ),
    },
    { key: 'mobile', label: 'Mobile', render: (c) => <span className="font-mono">{c.mobile}</span> },
    { key: 'communication_channel', label: 'Channel', render: (c) => <span className="capitalize">{c.communication_channel}</span> },
    { key: 'status', label: 'Status', sortable: true, render: (c) => <StatusBadge status={c.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (c) => (
        <div className="flex items-center justify-end gap-1">
          <button type="button" onClick={() => { setSelectedCustomer(c); setActiveTab('profile'); setRevealedRefs({}); }} title="View Details" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-blue-400' : 'hover:bg-slate-100 text-slate-500 hover:text-blue-600'}`}>
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('customers', 'edit') && (
            <button type="button" onClick={() => openEdit(c)} title="Edit" className={`p-1.5 rounded-lg cursor-pointer ${isDark ? 'hover:bg-slate-800/60 text-slate-400 hover:text-slate-100' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const visibleColumns = allColumns.filter((c) => !hiddenCols[c.key]);
  const exportCols = [
    { key: 'customer_code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'email', label: 'Email', accessor: (c: CustomerRecord) => c.email || '' },
    { key: 'communication_channel', label: 'Channel' },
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
            <UserCheck className="h-6 w-6 text-blue-500" />
            Customers & Travellers
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-030..033 · B2C customers, encrypted traveller passports, documents, consent, and history.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exportToExcelCSV('just-tours-customers', exportCols, customers)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Customers', 'just-tours-customers', exportCols, customers)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 cursor-pointer ${isDark ? 'border-slate-800 bg-slate-900 text-slate-200' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'}`}>
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('customers', 'create') && (
            <button type="button" onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> Add Customer
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search code, name, mobile..." className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
          </div>
          <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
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
        data={customers}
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
          <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl max-h-[90vh] overflow-y-auto ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <h2 className="text-base font-bold font-display">{editing ? 'Edit Customer' : 'Add Customer'}</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {formError && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs">{formError}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Customer Code" required>
                  <input required disabled={Boolean(editing)} value={form.customer_code} onChange={(e) => setForm({ ...form, customer_code: e.target.value })} placeholder="CUST-001" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Full Name" required>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Mobile (+91)" required>
                  <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Email">
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Preferred Channel">
                  <select value={form.communication_channel} onChange={(e) => setForm({ ...form, communication_channel: e.target.value as CustomerRecord['communication_channel'] })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="email">Email</option>
                    <option value="sms">SMS</option>
                    <option value="phone">Phone</option>
                  </select>
                </FormField>
                <FormField label="PAN">
                  <input maxLength={10} value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="GSTIN">
                  <input maxLength={15} value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="City">
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="State">
                  <input value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                {editing && (
                  <FormField label="Status">
                    <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as CustomerRecord['status'] })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </FormField>
                )}
              </div>
              <FormField label="Notes">
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              </FormField>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCls}`}>
                <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs text-slate-500 dark:text-slate-400 cursor-pointer">Cancel</button>
                <button type="submit" disabled={createMut.isPending || updateMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Detail Drawer */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end" onClick={() => setSelectedCustomer(null)}>
          <div className={`w-full max-w-2xl h-full border-l p-6 flex flex-col overflow-y-auto ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-start justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{selectedCustomer.name}</h2>
                  <StatusBadge status={selectedCustomer.status} />
                </div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5">{selectedCustomer.customer_code} · {selectedCustomer.mobile}</p>
              </div>
              <button type="button" onClick={() => setSelectedCustomer(null)} className="p-1 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>

            {/* Quick Actions */}
            <div className={`flex flex-wrap gap-2 py-3 border-b text-xs ${borderCls}`}>
              <button type="button" onClick={() => navigate('/leads')} className={`px-3 py-1.5 rounded-lg border cursor-pointer ${secBtnCls}`}>
                Create Enquiry
              </button>
              <button type="button" onClick={() => navigate('/bookings')} className={`px-3 py-1.5 rounded-lg border cursor-pointer ${secBtnCls}`}>
                Create Booking
              </button>
              <button
                type="button"
                disabled={sendMsgMut.isPending}
                onClick={async () => {
                  if (!msgText.trim()) { addToast('Type a message in Profile tab first.', 'error'); setActiveTab('profile'); return; }
                  try {
                    await sendMsgMut.mutateAsync({
                      customerId: selectedCustomer.id,
                      channel: selectedCustomer.communication_channel === 'phone' ? 'whatsapp' : selectedCustomer.communication_channel,
                      message: msgText.trim(),
                    });
                    setMsgText('');
                    addToast('Message logged & queued for delivery.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to send message', 'error');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 cursor-pointer font-semibold disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" /> Send Message
              </button>
              {can('customers', 'administer') && (
                <button
                  type="button"
                  disabled={deleteMut.isPending}
                  onClick={async () => {
                    try {
                      await deleteMut.mutateAsync(selectedCustomer.id);
                      setSelectedCustomer(null);
                      addToast('Customer archived.', 'info');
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
              {(['profile', 'travellers', 'documents', 'consent', 'history'] as CustomerTab[]).map((t) => (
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
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><span className="text-slate-500 dark:text-slate-400">Email:</span> {selectedCustomer.email || '—'}</div>
                    <div><span className="text-slate-500 dark:text-slate-400">Channel:</span> <span className="capitalize">{selectedCustomer.communication_channel}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">PAN:</span> <span className="font-mono">{selectedCustomer.pan || '—'}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">GSTIN:</span> <span className="font-mono">{selectedCustomer.gstin || '—'}</span></div>
                    <div><span className="text-slate-500 dark:text-slate-400">City / State:</span> {[selectedCustomer.city, selectedCustomer.state].filter(Boolean).join(', ') || '—'}</div>
                  </div>
                  <FormField label="Quick Message (Email / WhatsApp Log)">
                    <input value={msgText} onChange={(e) => setMsgText(e.target.value)} placeholder="Type message and click Send Message above..." className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                  </FormField>
                </div>
              )}

              {activeTab === 'travellers' && (
                <div className="space-y-4">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const cleanName = travName.trim();
                      if (!cleanName) return;
                      if (cleanName.length > 120) {
                        addToast(`Traveller Full Name cannot exceed 120 characters (${cleanName.length}/120).`, 'error');
                        return;
                      }
                      try {
                        await addTravMut.mutateAsync({
                          customerId: selectedCustomer.id,
                          payload: {
                            full_name: cleanName,
                            nationality: travNat.trim(),
                            document_ref: travDocRef.trim() || undefined,
                            document_expiry: travExpiry || undefined,
                          },
                        });
                        setTravName('');
                        setTravDocRef('');
                        setTravExpiry('');
                        addToast('Traveller added (document encrypted at rest).', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to add traveller', 'error');
                      }
                    }}
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl border ${subCardBg}`}
                  >
                    <input required value={travName} onChange={(e) => setTravName(e.target.value)} placeholder="Traveller Full Name * (max 120 chars)" className={`px-3 py-1.5 rounded-lg border text-xs ${travName.trim().length > 120 ? 'border-rose-500' : ''} ${inputBg}`} />
                    <input value={travNat} onChange={(e) => setTravNat(e.target.value)} placeholder="Nationality" className={`px-3 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <input value={travDocRef} onChange={(e) => setTravDocRef(e.target.value)} placeholder="Passport / ID Ref (encrypted)" className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${inputBg}`} />
                    <div className="flex gap-2">
                      <input type="date" value={travExpiry} onChange={(e) => setTravExpiry(e.target.value)} className={`flex-1 px-2 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                      <button type="submit" disabled={addTravMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Add</button>
                    </div>
                  </form>

                  {(travRes?.data || []).length === 0 ? (
                    <EmptyState title="No travellers added" theme={theme} />
                  ) : (
                    (travRes?.data || []).map((t) => (
                      <div key={t.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between gap-2`}>
                        <div>
                          <div className="font-semibold">{t.full_name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {t.nationality} · Expiry: {formatDate(t.document_expiry)}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span>{revealedRefs[t.id] ?? t.document_ref_masked ?? '—'}</span>
                          {t.document_ref_masked && can('travellers', 'reveal') && !revealedRefs[t.id] && (
                            <button type="button" onClick={() => handleReveal(t.id)} className="px-2 py-1 rounded bg-blue-600/15 text-blue-600 dark:text-blue-400 text-[11px] font-semibold cursor-pointer">
                              Reveal
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'documents' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={docType} onChange={(e) => setDocType(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="passport">Passport</option>
                      <option value="visa">Visa</option>
                      <option value="aadhaar">Aadhaar / National ID</option>
                      <option value="pan_card">PAN Card</option>
                      <option value="other">Other</option>
                    </select>
                    <input type="date" value={docExpiry} onChange={(e) => setDocExpiry(e.target.value)} title="Document Expiry (Optional)" className={`px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                    <label className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadMut.isPending ? 'Uploading...' : 'Upload Document'}</span>
                      <input type="file" onChange={handleDocUpload} className="hidden" />
                    </label>
                  </div>
                  {(docsRes?.data || []).length === 0 ? (
                    <EmptyState title="No customer documents" theme={theme} />
                  ) : (
                    (docsRes?.data || []).map((d) => {
                      const expired = d.expiry && new Date(d.expiry) < new Date();
                      return (
                        <div key={d.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between`}>
                          <div>
                            <div className="font-medium">{d.file?.file_name || d.type}</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono capitalize">{d.type.replace(/_/g, ' ')} · Expiry: {formatDate(d.expiry)}</div>
                          </div>
                          <StatusBadge status={expired ? 'expired' : 'active'} />
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {activeTab === 'consent' && (
                <div className="space-y-4">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addConsentMut.mutateAsync({
                          customerId: selectedCustomer.id,
                          payload: { channel: consentChannel, purpose: consentPurpose, status: consentStatus, source: consentSource },
                        });
                        addToast('Consent captured with timestamp & source.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to capture consent', 'error');
                      }
                    }}
                    className={`flex flex-wrap items-center gap-2 p-3 rounded-xl border ${subCardBg}`}
                  >
                    <select value={consentChannel} onChange={(e) => setConsentChannel(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="email">Email</option>
                      <option value="sms">SMS</option>
                    </select>
                    <input value={consentPurpose} onChange={(e) => setConsentPurpose(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <select value={consentStatus} onChange={(e) => setConsentStatus(e.target.value as 'granted' | 'revoked')} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                      <option value="granted">Granted</option>
                      <option value="revoked">Revoked</option>
                    </select>
                    <input value={consentSource} onChange={(e) => setConsentSource(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                    <button type="submit" disabled={addConsentMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold inline-flex items-center gap-1 cursor-pointer">
                      <Shield className="h-3.5 w-3.5" /> Record Consent
                    </button>
                  </form>

                  {(consentsRes?.data || []).length === 0 ? (
                    <EmptyState title="No consents recorded" theme={theme} />
                  ) : (
                    (consentsRes?.data || []).map((c) => (
                      <div key={c.id} className={`p-3 rounded-xl border ${subCardBg} flex items-center justify-between`}>
                        <div>
                          <div className="font-semibold capitalize">{c.channel} · {c.purpose}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">Source: {c.source} · {formatDate(c.captured_at, true)}</div>
                        </div>
                        <StatusBadge status={c.status} />
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'history' && (
                <div className="space-y-3">
                  <div className={`p-3 rounded-xl border ${subCardBg} font-mono`}>
                    Enquiries: {historyRes?.data.enquiries.length ?? 0} · Quotations: {historyRes?.data.quotations.length ?? 0} · Bookings: {historyRes?.data.bookings.length ?? 0} · Invoices: {historyRes?.data.invoices.length ?? 0}
                  </div>
                  {(historyRes?.data.enquiries || []).map((enq: Record<string, unknown>, i) => (
                    <div key={String(enq.id || i)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between font-mono`}>
                      <span>Enquiry: {String(enq.lead_no || enq.id || '—')}</span>
                      <StatusBadge status={String(enq.status || 'new')} />
                    </div>
                  ))}
                  {(historyRes?.data.quotations || []).map((q: Record<string, unknown>, i) => (
                    <div key={String(q.id || i)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between font-mono`}>
                      <span>Quotation: {String(q.quotation_no || q.id || '—')}</span>
                      <StatusBadge status={String(q.status || 'draft')} />
                    </div>
                  ))}
                  {(historyRes?.data.bookings || []).map((b: Record<string, unknown>, i) => (
                    <div key={String(b.id || i)} className={`p-2.5 rounded-lg border ${borderCls} flex justify-between font-mono`}>
                      <span>Booking: {String(b.booking_no || b.id || '—')}</span>
                      <StatusBadge status={String(b.operations_status || 'pending')} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
