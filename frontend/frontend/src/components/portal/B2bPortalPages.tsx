import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  useAcceptB2bQuotationMutation,
  useB2bBookingsQuery,
  useB2bDashboardQuery,
  useB2bDocumentsQuery,
  useB2bEnquiriesQuery,
  useB2bLedgerQuery,
  useB2bPaymentsQuery,
  useB2bQuotationsQuery,
  useB2bTicketsQuery,
  useConvertB2bBookingMutation,
  useCreateB2bEnquiryMutation,
  useCreateB2bTicketMutation,
  useReviseB2bQuotationMutation,
} from '../../api/useStep16Api';
import { apiRequest } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

export function B2bLoginPage() {
  const { setAuth, addToast } = useAuthStore();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{
        data: { access_token: string; refresh_token: string; user: Record<string, unknown> };
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      setAuth({
        user: res.data.user as never,
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
      });
      navigate('/agent/dashboard');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <form onSubmit={handleLogin} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold">B2B Agent Portal Login (PORTAL-B2B-001)</h1>
        <input placeholder="Email or Mobile" value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <button type="submit" className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-500">Sign In</button>
      </form>
    </div>
  );
}

export function B2bDashboardPage() {
  const { data } = useB2bDashboardQuery();
  const d = data?.data;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Partner Dashboard (PORTAL-B2B-002)</h1>
      {d && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Organisation</div>
            <div className="text-lg font-bold mt-1">{d.agent.trading_name} ({d.agent.agent_code})</div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Credit Limit / Ledger Exposure</div>
            <div className="text-lg font-bold mt-1"><MoneyText amount={d.ledger_exposure} /> / <MoneyText amount={d.agent.credit_limit} /></div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Enquiries · Quotes · Bookings</div>
            <div className="text-lg font-bold mt-1">{d.enquiries_count} · {d.pending_quotations_count} · {d.bookings_count}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function B2bNewEnquiryPage() {
  const { addToast } = useAuthStore();
  const navigate = useNavigate();
  const createMut = useCreateB2bEnquiryMutation();
  const [contactName, setContactName] = useState('');
  const [mobile, setMobile] = useState('');
  const [adults, setAdults] = useState(2);
  const [notes, setNotes] = useState('');

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        await createMut.mutateAsync({ contact_name: contactName, mobile, adults, special_requirements: notes });
        addToast('success', 'Enquiry submitted');
        navigate('/agent/enquiries');
      }}
      className="max-w-xl bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4"
    >
      <h1 className="text-xl font-bold">New B2B Enquiry (PORTAL-B2B-003)</h1>
      <input placeholder="Guest / Group Name" value={contactName} onChange={(e) => setContactName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
      <input placeholder="Mobile (10 digits)" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
      <input type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
      <textarea placeholder="Requirements" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
      <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">Submit Enquiry</button>
    </form>
  );
}

export function B2bEnquiriesPage() {
  const { data } = useB2bEnquiriesQuery();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Enquiries (PORTAL-B2B-004)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        {(data?.data || []).map((e) => (
          <div key={e.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm">
            <div><span className="font-mono text-xs mr-2">{e.lead_no}</span>{e.contact_name} ({e.adults} pax)</div>
            <StatusBadge status={e.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2bQuotationsPage() {
  const { addToast } = useAuthStore();
  const { data } = useB2bQuotationsQuery();
  const acceptMut = useAcceptB2bQuotationMutation();
  const reviseMut = useReviseB2bQuotationMutation();
  const bookMut = useConvertB2bBookingMutation();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Quotations (PORTAL-B2B-005)</h1>
      <div className="space-y-3">
        {(data?.data || []).map((q) => (
          <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-sm font-semibold">{q.quotation_no} (Rev {q.revision_no})</div>
              <div className="text-xs text-slate-400">Valid until: {formatDate(q.valid_until)} · Total: <MoneyText amount={q.grand_total} /></div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={q.status} />
              {['sent', 'viewed', 'approved'].includes(q.status) && (
                <>
                  <button type="button" onClick={() => acceptMut.mutate(q.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs">Accept</button>
                  <button
                    type="button"
                    onClick={async () => {
                      await reviseMut.mutateAsync({ id: q.id, comments: 'Please adjust itinerary dates' });
                      addToast('info', 'Revision requested');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-600/20 text-amber-300 text-xs"
                  >
                    Request Revision
                  </button>
                </>
              )}
              {q.status === 'accepted' && (
                <button type="button" onClick={() => bookMut.mutate(q.id)} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs">Convert to Booking</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2bBookingsPage() {
  const { data } = useB2bBookingsQuery();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Bookings (PORTAL-B2B-006)</h1>
      <div className="space-y-3">
        {(data?.data || []).map((b) => (
          <div key={b.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="font-mono text-sm font-semibold">{b.booking_no}</div>
              <div className="text-xs text-slate-400">Total: <MoneyText amount={b.total} /> · Balance: <MoneyText amount={b.balance} /></div>
            </div>
            <div className="flex gap-2">
              <StatusBadge status={b.financial_status} />
              <StatusBadge status={b.operations_status} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2bPaymentsPage() {
  const { data } = useB2bPaymentsQuery();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Payments (PORTAL-B2B-007)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        {(data?.data || []).map((p) => (
          <div key={p.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm">
            <div><span className="font-mono text-xs mr-2">{p.receipt_no}</span>{formatDate(p.receipt_date)} · {p.mode.toUpperCase()}</div>
            <MoneyText amount={p.amount} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2bLedgerPage() {
  const { data } = useB2bLedgerQuery();
  const l = data?.data;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Agent Ledger & Ageing (PORTAL-B2B-008)</h1>
      {l && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="text-sm">Closing Balance: <MoneyText amount={l.closing_balance} className="font-bold" /></div>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {Object.entries(l.ageing).map(([k, v]) => (
              <div key={k} className="p-2 rounded bg-slate-950 border border-slate-800">{k} days: <MoneyText amount={v} /></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function B2bDocumentsPage() {
  const { data } = useB2bDocumentsQuery();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Documents (PORTAL-B2B-009)</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        {(data?.data || []).map((d) => (
          <div key={d.id} className="flex items-center justify-between p-3 rounded-lg bg-slate-950 border border-slate-800 text-sm">
            <span>{d.name} ({d.category})</span>
            <a href={d.download_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline text-xs">
              Download (Signed 5m)
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2bSupportPage() {
  const { data } = useB2bTicketsQuery();
  const createMut = useCreateB2bTicketMutation();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Partner Support (PORTAL-B2B-010)</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await createMut.mutateAsync({ subject, category: 'general', message });
          setSubject('');
          setMessage('');
        }}
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3"
      >
        <input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <textarea placeholder="Describe your issue..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Create Support Ticket</button>
      </form>
      <div className="space-y-2">
        {(data?.data || []).map((t) => (
          <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between text-sm">
            <div><span className="font-mono text-xs mr-2">{t.ticket_no}</span>{t.subject}</div>
            <StatusBadge status={t.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
