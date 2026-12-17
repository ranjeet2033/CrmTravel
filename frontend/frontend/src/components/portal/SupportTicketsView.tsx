import React, { useMemo, useState } from 'react';
import { LifeBuoy, Send, CheckCircle2, Search, UserCheck, Inbox } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import {
  SupportTicketRecord,
  useStaffTicketAssignMutation,
  useStaffTicketCloseMutation,
  useStaffTicketReplyMutation,
  useStaffTicketsQuery,
} from '../../api/useStep16Api';
import { useUsersQuery } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

export default function SupportTicketsView() {
  const { theme, user, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const { data, isLoading } = useStaffTicketsQuery();
  const { data: usersRes } = useUsersQuery({ page_size: 100, status: 'active' });

  const assignMut = useStaffTicketAssignMutation();
  const replyMut = useStaffTicketReplyMutation();
  const closeMut = useStaffTicketCloseMutation();

  const [replyText, setReplyText] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'in_progress' | 'closed'>('all');
  const [requesterFilter, setRequesterFilter] = useState<'all' | 'agent' | 'customer'>('all');

  const tickets = data?.data || [];
  const staffUsers = usersRes?.data || [];

  const counts = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let closed = 0;
    for (const t of tickets) {
      if (t.status === 'open') open += 1;
      else if (t.status === 'in_progress') inProgress += 1;
      else if (t.status === 'closed') closed += 1;
    }
    return { total: tickets.length, open, inProgress, closed };
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (requesterFilter !== 'all' && t.requester_type !== requesterFilter) return false;
      if (!q) return true;
      return (
        t.ticket_no.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.assignee?.name || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, search, statusFilter, requesterFilter]);

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-blue-600';

  const handleAssign = async (t: SupportTicketRecord, assignedTo: string) => {
    if (!assignedTo) return;
    try {
      await assignMut.mutateAsync({ id: t.id, assigned_to: assignedTo });
      addToast(`${t.ticket_no} assigned`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to assign ticket', 'error');
    }
  };

  const handleReply = async (t: SupportTicketRecord) => {
    const msg = replyText[t.id]?.trim();
    if (!msg) return;
    try {
      await replyMut.mutateAsync({ id: t.id, body: msg });
      setReplyText((prev) => ({ ...prev, [t.id]: '' }));
      addToast('Reply sent', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to send reply', 'error');
    }
  };

  const handleClose = async (t: SupportTicketRecord) => {
    try {
      await closeMut.mutateAsync(t.id);
      addToast(`${t.ticket_no} closed`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to close ticket', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <LifeBuoy className="w-6 h-6 text-blue-500" /> Partner & Customer Support Queue
          </h1>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Assign, reply, and close B2B partner & B2C customer portal support tickets.
          </p>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className={`rounded-xl border p-4 ${cardBg}`}>
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Total Tickets</div>
          <div className="text-2xl font-bold mt-1">{counts.total}</div>
        </div>
        <div className={`rounded-xl border p-4 ${cardBg}`}>
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Open</div>
          <div className="text-2xl font-bold mt-1 text-amber-500">{counts.open}</div>
        </div>
        <div className={`rounded-xl border p-4 ${cardBg}`}>
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>In Progress</div>
          <div className="text-2xl font-bold mt-1 text-blue-500">{counts.inProgress}</div>
        </div>
        <div className={`rounded-xl border p-4 ${cardBg}`}>
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>Closed</div>
          <div className="text-2xl font-bold mt-1 text-emerald-500">{counts.closed}</div>
        </div>
      </div>

      {/* Filters */}
      <div className={`rounded-xl border p-4 flex flex-wrap items-center gap-3 ${cardBg}`}>
        <div className="relative flex-1 min-w-[220px]">
          <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <input
            type="text"
            placeholder="Search ticket #, subject, category, assignee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${inputClass} w-full pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'open' | 'in_progress' | 'closed')}
          className={inputClass}
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={requesterFilter}
          onChange={(e) => setRequesterFilter(e.target.value as 'all' | 'agent' | 'customer')}
          className={inputClass}
        >
          <option value="all">All Requesters</option>
          <option value="agent">B2B Agent</option>
          <option value="customer">B2C Customer</option>
        </select>
      </div>

      {isLoading ? (
        <div className={`rounded-xl border p-8 text-center text-sm ${cardBg}`}>Loading support tickets...</div>
      ) : filteredTickets.length === 0 ? (
        <div className={`rounded-xl border p-10 text-center space-y-2 ${cardBg}`}>
          <Inbox className={`w-8 h-8 mx-auto ${isDark ? 'text-slate-500' : 'text-slate-400'}`} />
          <div className="font-medium text-sm">No support tickets found</div>
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Portal tickets submitted by B2B agents or B2C customers will appear here.
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((t) => (
            <div key={t.id} className={`rounded-xl border p-4 space-y-3 ${cardBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-mono text-xs font-semibold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                      {t.ticket_no}
                    </span>
                    <span className="font-semibold">{t.subject}</span>
                    <span className={`text-xs capitalize ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      ({t.requester_type} · {t.category})
                    </span>
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    Created {formatDate(t.created_at, true)}
                    {t.assignee ? ` · Assigned to ${t.assignee.name}` : ' · Unassigned'}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={t.status} />

                  {t.status !== 'closed' && (
                    <div className="flex items-center gap-1.5">
                      <select
                        value={t.assigned_to || ''}
                        disabled={assignMut.isPending}
                        onChange={(e) => handleAssign(t, e.target.value)}
                        className={inputClass}
                        title="Assign staff member"
                      >
                        <option value="">Assign to...</option>
                        {staffUsers.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      {user?.id && t.assigned_to !== user.id && (
                        <button
                          type="button"
                          disabled={assignMut.isPending}
                          onClick={() => handleAssign(t, user.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 disabled:opacity-50 ${
                            isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          <UserCheck className="w-3 h-3" /> Claim
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={closeMut.isPending}
                        onClick={() => handleClose(t)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1 disabled:opacity-50 ${
                          isDark
                            ? 'bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30'
                            : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" /> Close
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1.5 text-xs">
                {t.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-2.5 rounded-lg border flex flex-wrap items-baseline justify-between gap-2 ${
                      isDark ? 'bg-slate-950/60 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                  >
                    <div>
                      <span className={`uppercase font-semibold mr-2 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        {m.sender_type}:
                      </span>
                      <span>{m.body}</span>
                    </div>
                    <span className={`text-[11px] whitespace-nowrap ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
                      {formatDate(m.created_at, true)}
                    </span>
                  </div>
                ))}
              </div>

              {t.status !== 'closed' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleReply(t);
                  }}
                  className="flex gap-2"
                >
                  <input
                    placeholder="Write staff reply..."
                    value={replyText[t.id] || ''}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [t.id]: e.target.value }))}
                    className={`${inputClass} flex-1`}
                  />
                  <button
                    type="submit"
                    disabled={replyMut.isPending || !replyText[t.id]?.trim()}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-500 disabled:opacity-50 inline-flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" /> {replyMut.isPending ? 'Sending...' : 'Reply'}
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
