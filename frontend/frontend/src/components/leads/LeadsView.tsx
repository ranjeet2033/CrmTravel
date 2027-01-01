import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
  Flame,
  MessageSquare,
  ExternalLink,
  Trash2,
  StickyNote,
  CreditCard,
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
  useBulkAssignLeadsMutation,
  useBulkDeleteLeadsMutation,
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
import { useDestinationsQuery, useLeadSourcesQuery } from '../../api/useStep4Api';
import { LEAD_STATUSES } from '../../constants/statuses';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatRoomAllocation, formatRoomRequirement, normalizeLeadType } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

const STATUS_CARDS: ReadonlyArray<{ key: string; label: string; darkTone: string; lightTone: string }> = [
  { key: 'new', label: 'New', darkTone: 'bg-sky-600/20 border-sky-500/30 text-sky-300', lightTone: 'bg-sky-50 border-sky-300 text-sky-900' },
  { key: 'assigned', label: 'Open / Assigned', darkTone: 'bg-blue-600/20 border-blue-500/30 text-blue-300', lightTone: 'bg-blue-50 border-blue-300 text-blue-900' },
  { key: 'no_response', label: 'No Response', darkTone: 'bg-slate-700/40 border-slate-600/50 text-slate-200', lightTone: 'bg-slate-100 border-slate-300 text-slate-900' },
  { key: 'pipelined', label: 'Pipelined', darkTone: 'bg-violet-600/20 border-violet-500/30 text-violet-300', lightTone: 'bg-violet-50 border-violet-300 text-violet-900' },
  { key: 'quoted', label: 'Package Sent', darkTone: 'bg-amber-500/20 border-amber-500/30 text-amber-300', lightTone: 'bg-amber-50 border-amber-300 text-amber-900' },
  { key: 'follow_up', label: 'Follow Up', darkTone: 'bg-orange-500/20 border-orange-500/30 text-orange-300', lightTone: 'bg-orange-50 border-orange-300 text-orange-900' },
  { key: 'converted', label: 'Confirmed', darkTone: 'bg-emerald-600/20 border-emerald-500/30 text-emerald-300', lightTone: 'bg-emerald-50 border-emerald-300 text-emerald-900' },
  { key: 'lost', label: 'Lost', darkTone: 'bg-rose-600/20 border-rose-500/30 text-rose-300', lightTone: 'bg-rose-50 border-rose-300 text-rose-900' },
  { key: 'invalid', label: 'Invalid', darkTone: 'bg-rose-900/30 border-rose-700/40 text-rose-300', lightTone: 'bg-rose-100 border-rose-300 text-rose-950' },
  { key: 'postponed', label: 'Postponed', darkTone: 'bg-slate-700/30 border-slate-600/40 text-slate-300', lightTone: 'bg-slate-100 border-slate-300 text-slate-800' },
];

const KANBAN_COLS = ['new', 'assigned', 'contacted', 'pipelined', 'quoted', 'follow_up', 'converted', 'lost'] as const;
const SALUTATIONS = ['Mr.', 'Mrs.', 'Ms.', 'Mx.', 'Dr.'] as const;
const TRAVEL_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;
const SERVICE_OPTIONS = [
  'Full Package',
  'Hotel Only',
  'Flight Booking',
  'Cab / Transport',
  'Visa Assistance',
  'Sightseeing / Activity',
  'Custom Itinerary',
] as const;
const PRIORITY_OPTIONS: ReadonlyArray<{ value: LeadRecord['priority']; label: string }> = [
  { value: 'low', label: 'General Query (Low)' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High Priority' },
  { value: 'urgent', label: 'Urgent' },
];

function monthFromDate(dateStr: string): string {
  if (!dateStr) return '';
  const dt = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '';
  return TRAVEL_MONTHS[dt.getMonth()] || '';
}

export default function LeadsView() {
  const { user, theme, can, addToast } = useAuthStore();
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
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [bulkUserId, setBulkUserId] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<LeadRecord | null>(null);
  const [manualExtraBeds, setManualExtraBeds] = useState('');
  const [manualChildSharing, setManualChildSharing] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    lead_type: 'B2C' as 'B2B' | 'B2C',
    agent_id: '',
    source_id: '',
    salutation: 'Mr.',
    contact_name: '',
    mobile: '',
    email: '',
    destination_name: '',
    travel_month: '',
    travel_start: '',
    travel_end: '',
    adults: 1,
    children: 0,
    infants: 0,
    rooms: '',
    service_type: '',
    budget: '',
    priority: 'medium' as LeadRecord['priority'],
    owner_user_id: '',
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
    sort_by: sortBy,
    sort_dir: sortDir,
    page,
    page_size: viewMode === 'kanban' ? 100 : pageSize,
  });

  const { data: detailRes, isLoading: detailLoading, isError: detailError, refetch: refetchDetail } = useLeadDetailQuery(selectedId);

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);
  const { data: dupRes } = useLeadDuplicatesQuery(formOpen && !editing ? form.mobile : '', formOpen && !editing ? form.email : '');
  const { data: usersRes } = useUsersQuery({ page_size: 100 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 100 }, formOpen);
  const { data: sourcesRes } = useLeadSourcesQuery();
  const { data: destinationsRes } = useDestinationsQuery(formOpen && can('suppliers', 'view'));

  const createMut = useCreateLeadMutation();
  const updateMut = useUpdateLeadMutation();
  const assignMut = useAssignLeadMutation();
  const bulkAssignMut = useBulkAssignLeadsMutation();
  const bulkDeleteMut = useBulkDeleteLeadsMutation();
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
  const destinations = destinationsRes?.data || [];
  const destinationSuggestions = Array.from(
    new Set(destinations.map((d) => d.name).filter(Boolean))
  );
  const assignableUsers = user
    ? [user, ...users.filter((u) => u.id !== user.id)]
    : users;

  const openCreate = (defaultType: 'B2B' | 'B2C' = 'B2C') => {
    setEditing(null);
    setManualExtraBeds('');
    setManualChildSharing('');
    setFormError(null);
    setForm({
      lead_type: defaultType,
      agent_id: '',
      source_id: sources[0]?.id || '',
      salutation: 'Mr.',
      contact_name: '',
      mobile: '',
      email: '',
      destination_name: '',
      travel_month: '',
      travel_start: '',
      travel_end: '',
      adults: 1,
      children: 0,
      infants: 0,
      rooms: '',
      service_type: '',
      budget: '',
      priority: 'medium',
      owner_user_id: user?.id || '',
      special_requirements: '',
    });
    setFormOpen(true);
  };

  const openEdit = (l: LeadRecord) => {
    setEditing(l);
    setManualExtraBeds('');
    setManualChildSharing('');
    setFormError(null);
    setForm({
      lead_type: normalizeLeadType(l.lead_type),
      agent_id: l.agent_id || '',
      source_id: l.source_id || '',
      salutation: l.salutation || 'Mr.',
      contact_name: l.contact_name,
      mobile: l.mobile,
      email: l.email || '',
      destination_name: l.destination_name || l.destinations?.[0]?.name || '',
      travel_month: l.travel_month || '',
      travel_start: l.travel_start ? l.travel_start.slice(0, 10) : '',
      travel_end: l.travel_end ? l.travel_end.slice(0, 10) : '',
      adults: l.adults,
      children: l.children,
      infants: l.infants,
      rooms: l.rooms ? String(l.rooms) : '',
      service_type: l.service_type || '',
      budget: l.budget || '',
      priority: l.priority,
      owner_user_id: l.owner_user_id || user?.id || '',
      special_requirements: l.special_requirements || '',
    });
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    try {
      const trimmedDest = form.destination_name.trim();
      const matchedDest = destinations.find((d) => d.name.toLowerCase() === trimmedDest.toLowerCase());
      const normalizedType = normalizeLeadType(form.lead_type);
      const hasManualRooming = manualExtraBeds !== '' || manualChildSharing !== '';
      const computedRooming = hasManualRooming
        ? formatRoomAllocation(
            form.rooms ? Number(form.rooms) : Math.max(1, Math.floor(form.adults / 2)),
            manualExtraBeds !== '' ? Number(manualExtraBeds) : 0,
            manualChildSharing !== '' ? Number(manualChildSharing) : 0
          )
        : '';
      let finalRemark = form.special_requirements.trim();
      if (hasManualRooming && !/^Room Requirement:/im.test(finalRemark)) {
        finalRemark = finalRemark ? `Room Requirement: ${computedRooming}\n${finalRemark}` : `Room Requirement: ${computedRooming}`;
      }
      const payload: Record<string, unknown> = {
        ...form,
        lead_type: normalizedType,
        agent_id: normalizedType === 'B2B' ? form.agent_id || null : null,
        source_id: form.source_id || null,
        salutation: form.salutation || null,
        contact_name: form.contact_name.trim(),
        email: form.email.trim() || null,
        destination_name: trimmedDest || null,
        destination_ids: matchedDest ? [matchedDest.id] : undefined,
        travel_month: form.travel_month || null,
        travel_start: form.travel_start || null,
        travel_end: form.travel_end || null,
        rooms: form.rooms ? Number(form.rooms) : null,
        service_type: form.service_type || null,
        owner_user_id: form.owner_user_id || null,
        special_requirements: finalRemark || null,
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

  const handleSort = (colKey: string) => {
    if (sortBy === colKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(colKey);
      setSortDir('asc');
    }
    setPage(1);
  };

  const columns: ColumnDef<LeadRecord>[] = [
    {
      key: 'lead_no',
      label: 'Query ID',
      sortable: true,
      render: (l) => (
        <div className="space-y-0.5 whitespace-nowrap">
          <div className="flex items-center gap-1">
            {(l.priority === 'high' || l.priority === 'urgent') && (
              <span title={`${l.priority} priority`}>
                <Flame className="h-3 w-3 text-rose-500 shrink-0" />
              </span>
            )}
            <Link to={`/leads/${l.id}`} className="text-[11.5px] font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline">
              {l.lead_no}
            </Link>
            {normalizeLeadType(l.lead_type) === 'B2B' && (
              <span className="px-1 py-0.5 rounded bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300 text-[9px] font-bold">B2B</span>
            )}
          </div>
          <div className="text-[10.5px] text-slate-500 dark:text-slate-400">{l.adults}A · {l.children}C · {l.infants}I</div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-[10px] font-mono text-slate-400">{formatDate(l.created_at)}</span>
            {l.source?.name && (
              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30 text-[9.5px] font-semibold">
                {l.source.name}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'contact_name',
      label: 'Customer',
      sortable: true,
      render: (l) => (
        <div className="space-y-0.5 max-w-[132px]">
          {normalizeLeadType(l.lead_type) === 'B2B' && l.agent ? (
            <>
              <div className="text-xs font-semibold leading-snug truncate" title={l.agent.trading_name}>{l.agent.trading_name}</div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                {l.salutation ? `${l.salutation} ` : ''}{l.contact_name}
              </div>
              <div className="text-[10px] text-slate-400 font-mono truncate">{l.mobile}</div>
            </>
          ) : (
            <>
              <div className="text-xs font-semibold leading-snug truncate" title={l.contact_name}>
                {l.salutation ? `${l.salutation} ` : ''}{l.contact_name}
              </div>
              <div className="text-[10px] text-slate-400 font-mono truncate">{l.mobile}</div>
            </>
          )}
        </div>
      ),
    },
    {
      key: 'destination_name',
      label: 'Destination',
      render: (l) => {
        const destText = l.destination_name || l.destinations?.[0]?.name || '';
        return (
          <div className="text-[10.5px] space-y-0.5 max-w-[105px]">
            {destText && (
              <span
                className="inline-block max-w-full truncate capitalize px-1.5 py-0.5 rounded border border-violet-300 bg-violet-50 text-violet-800 dark:border-violet-500/40 dark:bg-violet-500/10 dark:text-violet-300 font-semibold"
                title={destText}
              >
                {destText}
              </span>
            )}
            <div className="text-slate-500 dark:text-slate-400 truncate" title={`${l.service_type || ''}${l.travel_month ? ` · ${l.travel_month}` : ''}`}>
              {l.service_type || '—'}{l.travel_month ? ` · ${l.travel_month}` : ''}
            </div>
          </div>
        );
      },
    },
    {
      key: 'travel_start',
      label: 'Travel',
      sortable: true,
      render: (l) => {
        const nextFup = l.followups?.[0];
        const overdue = nextFup && new Date(nextFup.due_at) < new Date();
        return (
          <div className="text-[10.5px] space-y-0.5 max-w-[105px] whitespace-nowrap">
            <div className="font-mono font-medium">{formatDate(l.travel_start)}</div>
            <div className="font-mono text-slate-400">to {formatDate(l.travel_end)}</div>
            {nextFup && (
              <div
                title={`${nextFup.channel} · ${formatDate(nextFup.due_at, true)}`}
                className={`text-[10px] truncate ${overdue ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'text-amber-700 dark:text-amber-400 font-medium'}`}
              >
                {nextFup.channel} · {formatDate(nextFup.due_at)}
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: 'quotations',
      label: 'Quotation',
      render: (l) => {
        const quotes = l.quotations || [];
        if (quotes.length === 0) {
          return <span className="text-[10.5px] text-slate-400 whitespace-nowrap">No Quote</span>;
        }
        return (
          <div className="space-y-1 max-w-[138px]">
            {quotes.slice(0, 2).map((q) => {
              const confirmed = q.status === 'accepted';
              return (
                <Link
                  key={q.id}
                  to={`/quotations/${q.id}`}
                  title={q.package?.name || q.quotation_no}
                  className={`flex items-center justify-between gap-1 px-1.5 py-0.5 rounded-md text-[10.5px] border transition ${
                    confirmed
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-600/20 dark:border-emerald-500/40 dark:text-emerald-300 font-semibold'
                      : isDark
                      ? 'border-slate-700/60 hover:border-blue-500/40 text-slate-200'
                      : 'border-slate-300 hover:border-blue-400 text-slate-800 bg-slate-50'
                  }`}
                >
                  <span className="truncate">{q.package?.name || q.quotation_no}</span>
                  <span className="font-mono font-semibold shrink-0"><MoneyText value={q.grand_total} /></span>
                </Link>
              );
            })}
          </div>
        );
      },
    },
    {
      key: 'owner',
      label: 'Assign',
      render: (l) => {
        const latestNote = l.notes?.[0];
        return (
          <div className="space-y-1 w-[122px]">
            {can('leads', 'assign') && assignableUsers.length > 0 ? (
              <select
                aria-label={`Assign ${l.lead_no}`}
                value={l.owner_user_id || ''}
                onChange={async (e) => {
                  if (!e.target.value) return;
                  try {
                    await assignMut.mutateAsync({ id: l.id, assigned_user_id: e.target.value, reason: 'Inline list assign' });
                    addToast('Lead assigned.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to assign lead', 'error');
                  }
                }}
                className={`w-full px-1.5 py-0.5 rounded border text-[10.5px] truncate ${inputBg}`}
              >
                <option value="">Unassigned</option>
                {assignableUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {user && u.id === user.id ? `Me (${u.name})` : u.name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-[10.5px] truncate block">{l.owner?.name || 'Unassigned'}</span>
            )}
            {latestNote && (
              <div className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 dark:bg-amber-400/20 dark:text-amber-300 text-[10px] font-medium truncate flex items-center gap-1" title={latestNote.body}>
                <StickyNote className="h-2.5 w-2.5 shrink-0" />
                <span className="truncate">{latestNote.body}</span>
              </div>
            )}
          </div>
        );
      },
    },
    { key: 'status', label: 'Status', sortable: true, render: (l) => <StatusBadge status={l.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right whitespace-nowrap',
      render: (l) => {
        const iconHover = isDark ? 'hover:bg-slate-800/70' : 'hover:bg-slate-100';
        return (
          <div className="inline-flex items-center justify-end gap-0.5">
            <button
              type="button"
              onClick={() => setSelectedId(l.id)}
              title="Quick View & Follow-ups"
              aria-label={`View ${l.lead_no}`}
              className={`p-1 rounded ${iconHover} text-blue-600 dark:text-blue-400 cursor-pointer`}
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
            <Link
              to={`/leads/${l.id}`}
              title="Open Query 360° Workspace"
              aria-label={`Open 360 Workspace for ${l.lead_no}`}
              className={`p-1 rounded ${iconHover} text-indigo-600 dark:text-indigo-400`}
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <a
              href={`https://api.whatsapp.com/send?text=Hi&phone=${l.mobile.replace(/[^0-9+]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              title="WhatsApp"
              aria-label={`WhatsApp ${l.lead_no}`}
              className={`p-1 rounded ${iconHover} text-emerald-600 dark:text-emerald-400`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
            </a>
            {can('leads', 'edit') && (
              <button
                type="button"
                onClick={() => openEdit(l)}
                title="Edit Lead"
                aria-label={`Edit ${l.lead_no}`}
                className={`p-1 rounded ${iconHover} text-slate-600 dark:text-slate-300 cursor-pointer`}
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            )}
            {can('leads', 'assign') && (
              <button
                type="button"
                onClick={() => {
                  setAssignTarget(l);
                  setAssignUserId(l.owner_user_id || '');
                }}
                title="Assign Modal"
                aria-label={`Assign modal ${l.lead_no}`}
                className={`p-1 rounded ${iconHover} text-amber-600 dark:text-amber-400 cursor-pointer`}
              >
                <UserPlus className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const exportCols = [
    { key: 'lead_no', label: 'Lead No' },
    { key: 'lead_type', label: 'Type' },
    { key: 'source', label: 'Source', accessor: (l: LeadRecord) => l.source?.name || '' },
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
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2">
        <div className="shrink-0">
          <h1 className="text-xl font-extrabold font-display tracking-tight flex items-center gap-2">
            <Layers className="h-5 w-5 text-blue-600 dark:text-blue-500" />
            Queries & Enquiries
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">B2B & B2C · Click Query ID or View icon.</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className={`inline-flex rounded-xl border p-0.5 ${cardBg}`}>
            <button type="button" onClick={() => { setTypeFilter(''); setPage(1); }} className={`px-2 py-1 rounded-lg text-xs cursor-pointer ${typeFilter === '' ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>
              All
            </button>
            <button type="button" onClick={() => { setTypeFilter('B2B'); setPage(1); }} className={`px-2 py-1 rounded-lg text-xs cursor-pointer ${typeFilter === 'B2B' ? 'bg-violet-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>
              B2B
            </button>
            <button type="button" onClick={() => { setTypeFilter('B2C'); setPage(1); }} className={`px-2 py-1 rounded-lg text-xs cursor-pointer ${typeFilter === 'B2C' ? 'bg-sky-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>
              B2C
            </button>
          </div>
          <div className={`inline-flex rounded-xl border p-0.5 ${cardBg}`}>
            <button type="button" onClick={() => setViewMode('table')} className={`px-2 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>
              <List className="h-3.5 w-3.5" /> Table
            </button>
            <button type="button" onClick={() => setViewMode('kanban')} className={`px-2 py-1 rounded-lg text-xs flex items-center gap-1 cursor-pointer ${viewMode === 'kanban' ? 'bg-blue-600 text-white' : 'text-slate-500 dark:text-slate-400'}`}>
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>
          <button
            type="button"
            onClick={() => exportToExcelCSV('just-tours-leads', exportCols, leads)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 cursor-pointer ${
              isDark ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button
            type="button"
            onClick={() => exportToPDF('Leads Pipeline', 'just-tours-leads', exportCols, leads)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 cursor-pointer ${
              isDark ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('leads', 'create') && can('files', 'create') && (
            <Link
              to="/ai/card-scanner"
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 ${
                isDark ? 'border-blue-500/40 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20' : 'border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              <CreditCard className="h-3.5 w-3.5" /> Scan Business Card
            </Link>
          )}
          {can('leads', 'create') && (
            <>
              <button type="button" onClick={() => openCreate('B2C')} className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                <Plus className="h-3.5 w-3.5" /> Add New
              </button>
              <button type="button" onClick={() => openCreate('B2B')} className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer">
                <Plus className="h-3.5 w-3.5" /> New B2B
              </button>
            </>
          )}
        </div>
      </div>

      {/* Status Summary Cards Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-11 gap-2">
        <button
          type="button"
          onClick={() => { setStatusFilter(''); setPage(1); }}
          className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
            statusFilter === ''
              ? 'ring-2 ring-blue-500 bg-blue-600 text-white border-blue-600 shadow-sm'
              : `${cardBg}`
          }`}
        >
          <div className="text-lg font-extrabold font-display tabular-nums leading-tight">{meta?.total_all ?? meta?.total ?? 0}</div>
          <div className={`text-[10.5px] uppercase tracking-wider font-semibold mt-0.5 ${statusFilter === '' ? 'text-white/90' : 'text-slate-500'}`}>Total</div>
        </button>
        {STATUS_CARDS.map((sc) => {
          const count = meta?.status_counts?.[sc.key] ?? 0;
          const active = statusFilter === sc.key;
          return (
            <button
              key={sc.key}
              type="button"
              onClick={() => { setStatusFilter(active ? '' : sc.key); setPage(1); }}
              className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${isDark ? sc.darkTone : sc.lightTone} ${active ? 'ring-2 ring-blue-500 shadow-sm' : ''}`}
            >
              <div className="text-lg font-extrabold font-display tabular-nums leading-tight">{count}</div>
              <div className="text-[10.5px] font-semibold mt-0.5 leading-tight">{sc.label}</div>
            </button>
          );
        })}
      </div>

      {/* Bulk Action Bar */}
      {selectedLeadIds.length > 0 && (
        <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-3 ${cardBg}`}>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={leads.length > 0 && selectedLeadIds.length === leads.length}
              onChange={(e) => setSelectedLeadIds(e.target.checked ? leads.map((l) => l.id) : [])}
            />
            {selectedLeadIds.length} Selected
          </label>
          {can('leads', 'assign') && assignableUsers.length > 0 && (
            <div className="flex items-center gap-2">
              <select value={bulkUserId} onChange={(e) => setBulkUserId(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border text-xs ${inputBg}`}>
                <option value="">Assign To...</option>
                {assignableUsers.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <button
                type="button"
                disabled={!bulkUserId || bulkAssignMut.isPending}
                onClick={async () => {
                  const res = await bulkAssignMut.mutateAsync({ lead_ids: selectedLeadIds, assigned_user_id: bulkUserId });
                  addToast(`Assigned ${res.data.updated} query(s).`, 'success');
                  setSelectedLeadIds([]);
                }}
                className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
              >
                Apply Assign
              </button>
            </div>
          )}
          {can('leads', 'edit') && (
            <button
              type="button"
              disabled={bulkDeleteMut.isPending}
              onClick={async () => {
                const res = await bulkDeleteMut.mutateAsync(selectedLeadIds);
                addToast(`Deleted ${res.data.deleted} query(s) without quotes/bookings.`, 'info');
                setSelectedLeadIds([]);
              }}
              className="px-3 py-1.5 rounded-xl bg-rose-600/20 text-rose-400 border border-rose-500/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Selected
            </button>
          )}
          <button type="button" onClick={() => setSelectedLeadIds([])} className="ml-auto text-xs text-slate-400">Clear</button>
        </div>
      )}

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
        {(search || typeFilter || statusFilter || sourceFilter || ownerFilter || fromDate || toDate) && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setTypeFilter('');
              setStatusFilter('');
              setSourceFilter('');
              setOwnerFilter('');
              setFromDate('');
              setToDate('');
              setPage(1);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30 text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        )}
      </div>

      {viewMode === 'table' ? (
        <DataTable
          compact
          columns={columns}
          data={leads}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          sortBy={sortBy}
          sortOrder={sortDir}
          onSort={handleSort}
          selectedIds={selectedLeadIds}
          onToggleSelect={(id) =>
            setSelectedLeadIds((prev) =>
              prev.includes(String(id)) ? prev.filter((x) => x !== String(id)) : [...prev, String(id)]
            )
          }
          onToggleSelectAll={() =>
            setSelectedLeadIds(selectedLeadIds.length === leads.length && leads.length > 0 ? [] : leads.map((l) => l.id))
          }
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
                      <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded uppercase ${
                        normalizeLeadType(l.lead_type) === 'B2B'
                          ? 'bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/30'
                          : 'bg-[#E4F0EC] text-[#146356] border border-[#C7E1D8] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
                      }`}>{l.lead_type}</span>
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
          <div className={`w-full max-w-3xl rounded-2xl border p-6 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto ${cardBg}`}>
            <div className={`flex items-center justify-between pb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h2 className="text-lg font-bold font-display">{editing ? `Edit ${editing.lead_no}` : 'New Enquiry'}</h2>
                <p className="text-xs text-slate-400 mt-0.5">Enter client, trip, rooming, and assignment details</p>
              </div>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-slate-500/15 cursor-pointer"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSave} className="mt-5 space-y-5">
              {duplicates.length > 0 && (
                <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-500 text-xs flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Possible duplicate(s): {duplicates.map((d) => `${d.lead_no} (${d.contact_name})`).join(', ')}</span>
                </div>
              )}
              {formError && <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs">{formError}</div>}

              {/* Section 1: Client & Contact */}
              <div className={`rounded-xl border p-4 space-y-4 ${isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200/80 bg-slate-50/70'}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">1. Client &amp; Contact</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Type" required className={form.lead_type === 'B2B' ? '' : 'sm:col-span-2'}>
                    <select
                      value={normalizeLeadType(form.lead_type)}
                      onChange={(e) => {
                        const nextType = normalizeLeadType(e.target.value);
                        setForm({ ...form, lead_type: nextType, agent_id: nextType === 'B2B' ? form.agent_id : '' });
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                    >
                      <option value="B2C">Client (B2C Direct)</option>
                      <option value="B2B">Agent (B2B Partner)</option>
                    </select>
                  </FormField>
                  {form.lead_type === 'B2B' && (
                    <FormField label="B2B Agent" required>
                      <select required value={form.agent_id} onChange={(e) => setForm({ ...form, agent_id: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}>
                        <option value="">Select Agent</option>
                        {agents.map((a) => <option key={a.id} value={a.id}>{a.trading_name}</option>)}
                      </select>
                    </FormField>
                  )}

                  <FormField label="Client Name" required className="sm:col-span-2">
                    <div className="flex gap-2">
                      <select
                        aria-label="Salutation"
                        value={form.salutation}
                        onChange={(e) => setForm({ ...form, salutation: e.target.value })}
                        className={`w-24 shrink-0 px-3 py-2.5 rounded-xl border text-sm ${inputBg}`}
                      >
                        {SALUTATIONS.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <input
                        required
                        placeholder="Full Name"
                        value={form.contact_name}
                        onChange={(e) => setForm({ ...form, contact_name: e.target.value })}
                        className={`flex-1 px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                      />
                    </div>
                  </FormField>

                  <FormField label="Mobile (+91)" required>
                    <input required placeholder="Phone / Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Email">
                    <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`} />
                  </FormField>
                </div>
              </div>

              {/* Section 2: Trip & Dates */}
              <div className={`rounded-xl border p-4 space-y-4 ${isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200/80 bg-slate-50/70'}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">2. Destination &amp; Travel Dates</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Destination" required>
                    <input
                      required
                      list="lead-destination-options"
                      placeholder="e.g. Kerala, Goa, Dubai"
                      value={form.destination_name}
                      onChange={(e) => setForm({ ...form, destination_name: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                    />
                    <datalist id="lead-destination-options">
                      {destinationSuggestions.map((dest) => (
                        <option key={dest} value={dest} />
                      ))}
                    </datalist>
                  </FormField>
                  <FormField label="Travel Month">
                    <select value={form.travel_month} onChange={(e) => setForm({ ...form, travel_month: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}>
                      <option value="">Select Month</option>
                      {TRAVEL_MONTHS.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="From Date">
                    <input
                      type="date"
                      value={form.travel_start}
                      onChange={(e) => {
                        const nextStart = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          travel_start: nextStart,
                          travel_month: prev.travel_month || monthFromDate(nextStart),
                        }));
                      }}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                    />
                  </FormField>
                  <FormField label="To Date">
                    <input type="date" min={form.travel_start || undefined} value={form.travel_end} onChange={(e) => setForm({ ...form, travel_end: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`} />
                  </FormField>
                </div>
              </div>

              {/* Section 3: Travellers & Rooming */}
              <div className={`rounded-xl border p-4 space-y-4 ${isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200/80 bg-slate-50/70'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">3. Travellers &amp; Rooming</span>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${isDark ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                    Room Requirement:{' '}
                    {manualExtraBeds !== '' || manualChildSharing !== ''
                      ? formatRoomAllocation(
                          form.rooms ? Number(form.rooms) : Math.max(1, Math.floor(form.adults / 2)),
                          manualExtraBeds !== '' ? Number(manualExtraBeds) : 0,
                          manualChildSharing !== '' ? Number(manualChildSharing) : 0
                        )
                      : formatRoomRequirement(form.adults, form.children, form.rooms ? Number(form.rooms) : null)}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <FormField label="Adult" required>
                    <input type="number" min={1} max={100} required value={form.adults} onChange={(e) => setForm({ ...form, adults: Number(e.target.value) })} className={`w-full px-3 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Child">
                    <input type="number" min={0} max={100} value={form.children} onChange={(e) => setForm({ ...form, children: Number(e.target.value) })} className={`w-full px-3 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Infant">
                    <input type="number" min={0} max={50} value={form.infants} onChange={(e) => setForm({ ...form, infants: Number(e.target.value) })} className={`w-full px-3 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Rooms (Optional)">
                    <input type="number" min={1} max={100} placeholder="Auto" value={form.rooms} onChange={(e) => setForm({ ...form, rooms: e.target.value })} className={`w-full px-3 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Extra Bed (Manual)">
                    <input type="number" min={0} max={50} placeholder="Auto" value={manualExtraBeds} onChange={(e) => setManualExtraBeds(e.target.value)} className={`w-full px-3 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                  <FormField label="Child Sharing (Manual)">
                    <input type="number" min={0} max={50} placeholder="Auto" value={manualChildSharing} onChange={(e) => setManualChildSharing(e.target.value)} className={`w-full px-3 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                </div>
              </div>

              {/* Section 4: Source, Assignment & Remarks */}
              <div className={`rounded-xl border p-4 space-y-4 ${isDark ? 'border-slate-800 bg-slate-950/40' : 'border-slate-200/80 bg-slate-50/70'}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">4. Source, Assignment &amp; Notes</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField label="Lead Source" required>
                    <select required={sources.length > 0} value={form.source_id} onChange={(e) => setForm({ ...form, source_id: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}>
                      <option value="">Select Source</option>
                      {sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </FormField>
                  <FormField label="Priority" required>
                    <select required value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as LeadRecord['priority'] })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}>
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p.value} value={p.value}>{p.label}</option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="Assign To" required>
                    <select required={assignableUsers.length > 0} value={form.owner_user_id} onChange={(e) => setForm({ ...form, owner_user_id: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}>
                      <option value="">Select Assignee</option>
                      {assignableUsers.map((u) => (
                        <option key={u.id} value={u.id}>
                          {user && u.id === user.id ? `Assign to me (${u.name})` : u.name}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Service">
                    <select value={form.service_type} onChange={(e) => setForm({ ...form, service_type: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}>
                      <option value="">Select Service</option>
                      {SERVICE_OPTIONS.map((srv) => (
                        <option key={srv} value={srv}>{srv}</option>
                      ))}
                    </select>
                  </FormField>
                  <FormField label="Budget (INR)">
                    <input type="number" step="0.01" min="0" placeholder="Estimated budget" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono ${inputBg}`} />
                  </FormField>
                </div>

                <FormField label="Remark">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-slate-400">
                        Write custom room notes or insert the calculated rooming summary.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const reqText = `Room Requirement: ${
                            manualExtraBeds !== '' || manualChildSharing !== ''
                              ? formatRoomAllocation(
                                  form.rooms ? Number(form.rooms) : Math.max(1, Math.floor(form.adults / 2)),
                                  manualExtraBeds !== '' ? Number(manualExtraBeds) : 0,
                                  manualChildSharing !== '' ? Number(manualChildSharing) : 0
                                )
                              : formatRoomRequirement(form.adults, form.children, form.rooms ? Number(form.rooms) : null)
                          }`;
                          setForm((prev) => {
                            const cleaned = prev.special_requirements
                              .replace(/^Room Requirement:.*(\r?\n)?/im, '')
                              .trim();
                            return {
                              ...prev,
                              special_requirements: cleaned ? `${reqText}\n${cleaned}` : reqText,
                            };
                          });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-600/25 cursor-pointer"
                      >
                        + Insert Room Requirement
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Hotel preference, custom room requirement, flight details, meal plan, or client remarks..."
                      value={form.special_requirements}
                      onChange={(e) => setForm({ ...form, special_requirements: e.target.value })}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm ${inputBg}`}
                    />
                  </div>
                </FormField>
              </div>
              <div className={`sticky bottom-0 flex justify-end gap-2.5 pt-4 pb-1 border-t ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
                <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">Cancel</button>
                <button type="submit" disabled={createMut.isPending || updateMut.isPending} className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold shadow-sm cursor-pointer">
                  {createMut.isPending || updateMut.isPending ? 'Saving...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail & Quick View / Follow-ups Drawer */}
      {selectedId && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end"
          onClick={() => setSelectedId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-2xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-5 ${cardBg}`}
          >
            {detailLoading ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-bold font-display">Query Quick View</span>
                  <button type="button" aria-label="Close drawer" onClick={() => setSelectedId(null)} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"><X className="h-4 w-4" /></button>
                </div>
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-xs text-slate-500">
                  <div className="h-6 w-6 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                  <span>Loading query details...</span>
                </div>
              </div>
            ) : detailError || !detail ? (
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-xs">
                <p className="text-rose-500 font-semibold">Failed to load query details.</p>
                <div className="flex gap-2">
                  <button type="button" onClick={() => refetchDetail()} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer">Retry</button>
                  <button type="button" onClick={() => setSelectedId(null)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer">Close</button>
                </div>
              </div>
            ) : (
              <>
                <div className={`flex items-start justify-between pb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold font-display">{detail.lead_no}</h2>
                      <StatusBadge status={detail.status} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {detail.salutation ? `${detail.salutation} ` : ''}{detail.contact_name} · {detail.mobile}
                      {detail.email ? ` · ${detail.email}` : ''}
                    </p>
                  </div>
                  <button type="button" aria-label="Close drawer" onClick={() => setSelectedId(null)} className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"><X className="h-4 w-4" /></button>
                </div>

                <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl border text-xs ${isDark ? 'border-slate-800/80' : 'border-slate-200 bg-slate-50'}`}>
                  <div><span className="text-slate-500 block text-[10px]">Destination</span><span className="font-semibold">{detail.destination_name || detail.destinations?.[0]?.name || '—'}</span></div>
                  <div><span className="text-slate-500 block text-[10px]">Travel Month / Dates</span><span className="font-semibold block">{detail.travel_month || '—'}</span><span className="font-mono text-[11px] whitespace-nowrap">{formatDate(detail.travel_start)} → {formatDate(detail.travel_end)}</span></div>
                  <div><span className="text-slate-500 block text-[10px]">Service</span><span className="font-semibold">{detail.service_type || '—'}</span></div>
                  <div><span className="text-slate-500 block text-[10px]">Lead Source</span><span className="font-semibold">{detail.source?.name || '—'}</span></div>
                  <div><span className="text-slate-500 block text-[10px]">Priority</span><span className="font-semibold capitalize">{detail.priority}</span></div>
                  <div><span className="text-slate-500 block text-[10px]">Owner</span><span className="font-semibold">{detail.owner?.name || 'Unassigned'}</span></div>
                  {detail.special_requirements && (
                    <div className={`col-span-2 sm:col-span-3 pt-1 border-t ${isDark ? 'border-slate-800/60' : 'border-slate-200'}`}>
                      <span className="text-slate-500 block text-[10px]">Remark</span>
                      <span>{detail.special_requirements}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <Link to={`/leads/${detail.id}`} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold inline-flex items-center gap-1.5">
                    <ExternalLink className="h-3.5 w-3.5" /> Open 360° Workspace
                  </Link>
                  {can('leads', 'edit') && detail.status !== 'converted' && (
                    <>
                      <button type="button" onClick={() => setConvertTarget(detail)} className="px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Convert Lead
                      </button>
                      <button type="button" onClick={() => { setLostTarget(detail); setLostReason(''); }} className="px-3 py-1.5 rounded-lg bg-rose-600/15 text-rose-600 dark:text-rose-400 font-semibold inline-flex items-center gap-1 cursor-pointer">
                        <XCircle className="h-3.5 w-3.5" /> Mark Lost
                      </button>
                    </>
                  )}
                </div>

                {/* Linked Quotations Quick Links */}
                {(detail.quotations || []).length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Proposals & Quotations</h3>
                    <div className="flex flex-wrap gap-2">
                      {detail.quotations.map((q) => (
                        <Link
                          key={q.id}
                          to={`/quotations/${q.id}`}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-2 ${
                            isDark ? 'border-slate-700 hover:border-blue-500 text-slate-200' : 'border-slate-300 bg-slate-50 hover:border-blue-500 text-slate-800'
                          }`}
                        >
                          <span className="font-mono text-blue-600 dark:text-blue-400">{q.quotation_no}</span>
                          <MoneyText value={q.grand_total} className="text-emerald-600 dark:text-emerald-400" />
                          <StatusBadge status={q.status} />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Follow-ups */}
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> Follow-ups
                  </h3>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        await addFupMut.mutateAsync({ id: detail.id, payload: { due_at: fupDue, channel: fupChannel, notes: fupNotes } });
                        setFupDue(''); setFupNotes('');
                        addToast('Follow-up scheduled.', 'success');
                      } catch (err: unknown) {
                        addToast(err instanceof Error ? err.message : 'Failed to add follow-up', 'error');
                      }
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
                    <button type="submit" disabled={addFupMut.isPending} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer">Add</button>
                  </form>

                  {detail.followups.map((f) => {
                    const overdue = !f.completed_at && new Date(f.due_at) < new Date();
                    return (
                      <div key={f.id} className={`p-3 rounded-xl border flex items-center justify-between text-xs ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                        <div>
                          <div className="font-semibold capitalize">{f.channel} · {formatDate(f.due_at, true)}</div>
                          {f.notes && <div className="text-slate-500 dark:text-slate-400">{f.notes}</div>}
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
                              className="px-2 py-1 rounded bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold cursor-pointer"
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
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Activity Timeline</h3>
                  {detail.activities.map((a) => (
                    <div key={a.id} className={`p-2.5 rounded-xl border text-xs flex justify-between gap-2 ${isDark ? 'border-slate-800/60' : 'border-slate-200'}`}>
                      <span>{a.description}</span>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">{formatDate(a.occurred_at, true)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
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
