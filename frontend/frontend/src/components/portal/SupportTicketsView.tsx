import React, { useState } from 'react';
import { LifeBuoy, Send, CheckCircle2 } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useStaffTicketCloseMutation, useStaffTicketReplyMutation, useStaffTicketsQuery } from '../../api/useStep16Api';
import { useAuthStore } from '../../store/authStore';

export default function SupportTicketsView() {
  const { theme, addToast } = useAuthStore();
  const { data } = useStaffTicketsQuery();
  const replyMut = useStaffTicketReplyMutation();
  const closeMut = useStaffTicketCloseMutation();
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const tickets = data?.data || [];
  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <LifeBuoy className="w-6 h-6 text-blue-500" /> Partner & Customer Support Queue
        </h1>
        <p className="text-sm text-slate-400">Assign, reply, and close portal support tickets.</p>
      </div>

      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t.id} className={`rounded-xl border p-4 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-xs mr-2 text-blue-400">{t.ticket_no}</span>
                <span className="font-semibold">{t.subject}</span>
                <span className="ml-2 text-xs text-slate-400 capitalize">({t.requester_type} · {t.category})</span>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={t.status} />
                {t.status !== 'closed' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await closeMut.mutateAsync(t.id);
                      addToast('success', `${t.ticket_no} closed`);
                    }}
                    className="px-2.5 py-1 rounded bg-emerald-600/20 text-emerald-400 text-xs inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3 h-3" /> Close
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              {t.messages.map((m) => (
                <div key={m.id} className="p-2 rounded bg-slate-950/60 border border-slate-800">
                  <span className="uppercase font-semibold text-slate-400 mr-2">{m.sender_type}:</span>
                  {m.body}
                </div>
              ))}
            </div>

            {t.status !== 'closed' && (
              <div className="flex gap-2">
                <input
                  placeholder="Write staff reply..."
                  value={replyText[t.id] || ''}
                  onChange={(e) => setReplyText((prev) => ({ ...prev, [t.id]: e.target.value }))}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const msg = replyText[t.id]?.trim();
                    if (!msg) return;
                    await replyMut.mutateAsync({ id: t.id, body: msg });
                    setReplyText((prev) => ({ ...prev, [t.id]: '' }));
                    addToast('success', 'Reply sent');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs inline-flex items-center gap-1"
                >
                  <Send className="w-3 h-3" /> Reply
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
