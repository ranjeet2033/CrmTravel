import React, { useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  Download,
  FileText,
  LayoutGrid,
  List,
  Eye,
  Edit2,
  UserPlus,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  X,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import ConfirmDialog from '../common/ConfirmDialog';
import {
  LeadRecord,
  useAddFollowupMutation,
  useAssignLeadMutation,
  useCompleteFollowupMutation,
  useConvertLeadMutation,
  useCreateLeadMutation,
  useLeadDetailQuery,
  useLeadDuplicatesQuery,
  useLeadsQuery,
  useMarkLeadLostMutation,
  useUpdateLeadMutation,
} from '../../api/useStep5Api';
import { useUsersQuery } from '../../api/useFoundationApi';
import { useAgentsQuery } from '../../api/useStep3Api';
import { useLeadSourcesQuery } from '../../api/useStep4Api';
import { LEAD_STATUSES } from '../../constants/statuses';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

const KANBAN_COLS = ['new', 'assigned', 'contacted', 'requirement_captured', 'quoted', 'follow_up', 'converted', 'lost'] as const;

export default function LeadsView() {
  const { theme, can, addToast } = useAuthStore();
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LeadRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    lead_type: 'B2C' as 'B2B' | 'B2C',
    agent_id: '',
    source_id: '',
    contact_name: '',
    mobile: '',
    email: '',
    travel_start: '',
    travel_end: '',
    adults: 2,
    children: 0,
    infants: 0,
    budget: '',
    priority: 'medium' as LeadRecord['priority'],
    special_requirements: '',
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [assignTarget, setAssignTarget] = useState<LeadRecord | null>(null);
  const [assignUserId, setAssignUserId] = useState('');
  const [assignReason, setAssignReason] = useState('');
  const [convertTarget, setConvertTarget] = useState<LeadRecord | null>(null);
  const [lostTarget, setLostTarget] = useState<LeadRecord | null>(null);
  const [lostReason, setLostReason] = useState('');

  // Followup form
  const [fupDue, setFupDue] = useState('');
  const [fupChannel, setFupChannel] = useState('phone');
  const [fupNotes, setFupNotes] = useState('');

  const { data: listRes, isLoading, isError, refetch } = useLeadsQuery({
    search: search || undefined,
    lead_type: typeFilter || undefined,
    status: statusFilter || undefined,
    owner_user_id: ownerFilter || undefined,
    source_id: sourceFilter || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
    page,
    page_size: viewMode === 'kanban' ? 100 : pageSize,
  });

  const { data: detailRes } = useLeadDetailQuery(selectedId);
  const { data: dupRes } = useLeadDuplicatesQuery(formOpen && !editing ? form.mobile : '', formOpen && !editing ? form.email : '');
  const { data: usersRes } = useUsersQuery({ page_size: 100 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 100 });
  const { data: sourcesRes } = useLeadSourcesQuery();

  const createMut = useCreateLeadMutation();
  const updateMut = useUpdateLeadMutation();
  const assignMut = useAssignLeadMutation();
  const addFupMut = useAddFollowupMutation();
  const completeFupMut = useCompleteFollowupMutation();
  const convertMut = useConvertLeadMutation();
  const lostMut = useMarkLeadLostMutation();

  const leads = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const duplicates = dupRes?.data || [];
  const users = usersRes?.data || [];
  const agents = agentsRes?.data || [];
  const sources = sourcesRes?.data || [];

  const openCreate = () => {
    setEditing(null);
    setFormError(null);
    setForm({
      lead_type: 'B2C',
      agent_id: '',
      source_id: sources[0]?.id || '',
      contact_name: '',
      mobile: '',
      email: '',
      travel_start: '',
      travel_end: '',
      adults: 2,
      children: 0,
      infants: 0,
      budget: '',
      priority: 'medium',
      special_requirements: '',
    });
    setFormOpen(true);
  };

  const openEdit = (l: LeadRecord) => {
    setEditing(l);
    setFormError(null);
    setForm({
      lead_type: l.lead_type,
      agent_id: l.agent_id || '',
      source_id: l.source_id || '',
      contact_name: l.contact_name,
      mobile: l.mobile,
      email: l.email || '',
      travel_start: l.travel_start ? l.travel_start.slice(0, 10) : '',
      travel_end: l.travel_end ? l.travel_end.slice(0, 10) : '',
      adults: l.adults,
      children: l.children,
      infants: l.infants,
      budget: l.budget || '',
      priority: l.priority,
      special_requirements: l.special_requirements || '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const payload: Record<string, unknown> = {
        ...form,
        agent_id: form.lead_type === 'B2B' ? form.agent_id || null : null,
        source_id: form.source_id || null,
        email: form.email.trim() || null,
        travel_start: form.travel_start || null,
        travel_end: form.travel_end || null,
        budget: form.budget ? form.budget : null,
      };
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload: { ...payload, version: editing.version } });
        addToast('Lead updated.', 'success');
      } else {
        const res = await createMut.mutateAsync(payload);
        if (res.meta.duplicate_warning) {
          addToast('Lead created (possible duplicate detected).', 'info');
        } else {
          addToast('Lead created.', 'success');
        }
      }
      setFormOpen(false);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Failed to save lead');
    }
  };

  const columns: ColumnDef<LeadRecord>[] = [
    { key: 'lead_no', label: 'Lead No', render: (l) => <span className="font-mono font-semibold text-blue-400">{l.lead_no}</span> },
    {
      key: 'contact_name',
      label: 'Contact',
      render: (l) => (
        <div>
          <div className="font-semibold">{l.contact_name}</div>
          <div className="text-[11px] text-slate-400 font-mono">{l.lead_type} · {l.mobile}</div>
        </div>
      ),
    },
    {
      key: 'travel',
      label: 'Travel Dates & Pax',
      render: (l) => (
        <div className="text-[11px]">
          <div className="font-mono">{formatDate(l.travel_start)} → {formatDate(l.travel_end)}</div>
          <div className="text-slate-400">{l.adults}A / {l.children}C / {l.infants}I</div>
        </div>
      ),
    },
    { key: 'budget', label: 'Budget', render: (l) => <MoneyText value={l.budget} /> },
    { key: 'owner', label: 'Owner', render: (l) => <span>{l.owner?.name || 'Unassigned'}</span> },
    { key: 'status', label: 'Status', render: (l) => <StatusBadge status={l.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (l) => (
        <div className="flex items-center justify-end gap-1">
          <button type="button" onClick={() => setSelectedId(l.id)} title="View & Follow-ups" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-blue-400 cursor-pointer">
            <Eye className="h-3.5 w-3.5" />
          </button>
          {can('leads', 'edit') && (
            <button type="button" onClick={() => openEdit(l)} title="Edit" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-slate-100 cursor-pointer">
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
          {can('leads', 'assign') && (
            <button type="button" onClick={() => { setAssignTarget(l); setAssignUserId(l.owner_user_id || ''); }} title="Assign" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-amber-400 cursor-pointer">
              <UserPlus className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const exportCols = [
    { key: 'lead_no', label: 'Lead No' },
    { key: 'lead_type', label: 'Type' },
    { key: 'contact_name', label: 'Contact' },
    { key: 'mobile', label: 'Mobile' },
    { key: 'status', label: 'Status' },
    { key: 'owner', label: 'Owner', accessor: (l: LeadRecord) => l.owner?.name || '' },
  ];

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Layers className="h-6 w-6 text-blue-500" />
            Enquiries & Leads
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-010..016 · B2B/B2C enquiries, duplicate detection, follow-ups, and conversion.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className={`inline-flex rounded-xl border p-1 ${cardBg}`}>
            <button type="button" onClick={() => setViewMode('table')} className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
              <List className="h-3.5 w-3.5" /> Table
            </button>
            <button type="button" onClick={() => setViewMode('kanban')} className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${viewMode === 'kanban' ? 'bg-blue-600 text-white' : 'text-slate-400'}`}>
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
          <button type="button" onClick={() => exportToExcelCSV('just-tours-leads', exportCols, leads)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Leads Pipeline', 'just-tours-leads', exportCols, leads)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('leads', 'create') && (
            <button type="button" onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> New Enquiry
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-2 ${cardBg}`}>
        <div className="relative flex-1 min-w-[180px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search lead no, name, mobile..." className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
        </div>
        <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Types</option>
          <option value="B2B">B2B</option>
          <option value="B2C">B2C</option>
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
        <select value={sourceFilter} onChange={(e) => { setSourceFilter(e.target.value); setPage(1); }} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Sources</option>
          {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={ownerFilter} onChange={(e) => { setOwnerFilter(e.target.value); setPage(1); }} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Owners</option>
          {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`} />
        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`} />
      </div>

      {viewMode === 'table' ? (
        <DataTable
          columns={columns}
          data={leads}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          currentPage={meta?.current_page || 1}
          totalPages={meta?.last_page || 1}
          totalRecords={meta?.total || 0}
          perPage={pageSize}
          onPageChange={setPage}
          onPerPageChange={(l) => { setPageSize(l); setPage(1); }}
          theme={theme}
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLS.map((stage) => {
            const stageLeads = leads.filter((l) => l.status === stage);
            return (
              <div key={stage} className={`w-72 shrink-0 rounded-2xl border p-3 space-y-2.5 ${cardBg}`}>
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <StatusBadge status={stage} />
                  <span className="text-xs font-mono text-slate-400">{stageLeads.length}</span>
                </div>
                {stageLeads.map((l) => (
                  <div key={l.id} onClick={() => setSelectedId(l.id)} className="p-3 rounded-xl border border-slate-800/80 hover:border-blue-500/40 cursor-pointer space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-blue-400 font-semibold">{l.lead_no}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800">{l.lead_type}</span>
                    </div>
                    <div className="font-semibold">{l.contact_name}</div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>{l.adults}A / {l.children}C</span>
                      <MoneyText value={l.budget} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {formOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold font-display">{editing ? `Edit ${editing.lead_no}` : 'New Enquiry'}</h2>
              <button type="button" onClick={() => setFormOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              {duplicates.length > 0 && (
                <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Possible duplicate(s): {duplicates.map((d) => `${d.lead_no} (${d.contact_name})`).join(', ')}</span>
                </div>
              )}
              {formError && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">{formError}</div>}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField label="Lead Type" required>
                  <select value={form.lead_type} onChange={(e) => setForm({ ...form, lead_type: e.target.value as 'B2B' | 'B2C' })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="B2C">B2C Direct</option>
                    <option value="B2B">B2B Agent</option>
                  </select>
                </FormField>
                {form.lead_type === 'B2B' ? (
                  <FormField label="B2B Agent" required>
                    <select required value={form.agent_id} onChange={(e) => setForm({ ...form, agent_id: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="">Select Agent</option>
                      {agents.map((a) => <option key={a.id} value={a.id}>{a.trading_name}</option>)}
                    </select>
                  </FormField>
                ) : (
                  <FormField label="Lead Source">
                    <select value={form.source_id} onChange={(e) => setForm({ ...form, source_id: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                      <option value="">Select Source</option>
                      {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </FormField>
                )}
                <FormField label="Contact Name" required>
                  <input required value={form.contact_name} onChange={(e) => setForm({ ...form, contact_name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Mobile (+91)" required>
                  <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Email">
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Budget (INR)">
                  <input type="number" step="0.01" min="0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Travel Start">
                  <input type="date" value={form.travel_start} onChange={(e) => setForm({ ...form, travel_start: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Travel End">
                  <input type="date" value={form.travel_end} onChange={(e) => setForm({ ...form, travel_end: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                  <FormField label="Adults" required>
                    <input type="number" min={1} required value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Children">
                    <input type="number" min={0} value={form.children} onChange={(e) => setForm({ ...form, children: Number(e.target.value) })} className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Infants">
                    <input type="number" min={0} value={form.infants} onChange={(e) => setForm({ ...form, infants: Number(e.target.value) })} className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                  </FormField>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">Save Lead</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Follow-ups Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-2xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-5 ${cardBg}`}>
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold font-display">{detail.lead_no}</h2>
                  <StatusBadge status={detail.status} />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{detail.contact_name} · {detail.mobile}</p>
              </div>
              <button type="button" onClick={() => setSelectedId(null)}><X className="h-4 w-4" /></button>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              {can('leads', 'edit') && detail.status !== 'converted' && (
                <>
                  <button type="button" onClick={() => setConvertTarget(detail)} className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Convert Lead
                  </button>
                  <button type="button" onClick={() => { setLostTarget(detail); setLostReason(''); }} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                    <XCircle className="h-3.5 w-3.5" /> Mark Lost
                  </button>
                </>
              )}
            </div>

            {/* Follow-ups */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> Follow-ups
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await addFupMut.mutateAsync({ id: detail.id, payload: { due_at: fupDue, channel: fupChannel, notes: fupNotes } });
                  setFupDue(''); setFupNotes('');
                  addToast('Follow-up scheduled.', 'success');
                }}
                className="flex flex-wrap gap-2"
              >
                <input required type="datetime-local" value={fupDue} onChange={(e) => setFupDue(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                <select value={fupChannel} onChange={(e) => setFupChannel(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}>
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="email">Email</option>
                  <option value="meeting">Meeting</option>
                </select>
                <input placeholder="Notes" value={fupNotes} onChange={(e) => setFupNotes(e.target.value)} className={`flex-1 px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`} />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold">Add</button>
              </form>

              {detail.followups.map((f) => {
                const overdue = !f.completed_at && new Date(f.due_at) < new Date();
                return (
                  <div key={f.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold capitalize">{f.channel} · {formatDate(f.due_at, true)}</div>
                      {f.notes && <div className="text-slate-400">{f.notes}</div>}
                    </div>
                    {f.completed_at ? (
                      <StatusBadge status="completed" />
                    ) : (
                      <div className="flex items-center gap-2">
                        {overdue && <StatusBadge status="overdue" />}
                        <button
                          type="button"
                          onClick={async () => {
                            await completeFupMut.mutateAsync({ followupId: f.id, outcome: 'Connected with client' });
                            addToast('Follow-up completed.', 'success');
                          }}
                          className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-400 text-[11px] cursor-pointer"
                        >
                          Complete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Activity Timeline */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Activity Timeline</h3>
              {detail.activities.map((a) => (
                <div key={a.id} className="p-2.5 rounded-xl border border-slate-800/60 text-xs flex justify-between">
                  <span>{a.description}</span>
                  <span className="font-mono text-[10px] text-slate-400">{formatDate(a.occurred_at, true)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {assignTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <h3 className="text-base font-bold font-display">Assign {assignTarget.lead_no}</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await assignMut.mutateAsync({ id: assignTarget.id, assigned_user_id: assignUserId, reason: assignReason });
                setAssignTarget(null);
                addToast('Lead assigned.', 'success');
              }}
              className="mt-4 space-y-3"
            >
              <select required value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                <option value="">Select Owner</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <input placeholder="Assignment reason" value={assignReason} onChange={(e) => setAssignReason(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setAssignTarget(null)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mark Lost Modal */}
      {lostTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <h3 className="text-base font-bold font-display">Mark {lostTarget.lead_no} Lost</h3>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await lostMut.mutateAsync({ id: lostTarget.id, lost_reason: lostReason });
                setLostTarget(null);
                addToast('Lead marked lost.', 'info');
              }}
              className="mt-4 space-y-3"
            >
              <textarea required minLength={3} placeholder="Reason for losing enquiry *" value={lostReason} onChange={(e) => setLostReason(e.target.value)} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setLostTarget(null)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold">Mark Lost</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(convertTarget)}
        title="Convert Lead"
        message={`Convert ${convertTarget?.lead_no} (${convertTarget?.contact_name})? This preserves the lead ID and activity history.`}
        confirmLabel="Convert"
        isDestructive={false}
        onConfirm={async () => {
          if (convertTarget) {
            await convertMut.mutateAsync(convertTarget.id);
            setConvertTarget(null);
            addToast('Lead converted.', 'success');
          }
        }}
        onCancel={() => setConvertTarget(null)}
        theme={theme}
      />
    </div>
  );
}
