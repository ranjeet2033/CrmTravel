import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  useAcceptB2cQuotationMutation,
  useB2cAmendmentRequestMutation,
  useB2cBookingsQuery,
  useB2cDocumentsQuery,
  useB2cEnquiriesQuery,
  useB2cFeedbackQuery,
  useB2cPaymentsQuery,
  useB2cQuotationsQuery,
  useB2cTicketsQuery,
  useConvertB2cBookingMutation,
  useCreateB2cEnquiryMutation,
  useCreateB2cFeedbackMutation,
  useCreateB2cTicketMutation,
  useCreatePaymentSessionMutation,
} from '../../api/useStep17Api';
import { apiRequest } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

export function B2cAuthPage() {
  const { setAuth, addToast } = useAuthStore();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const endpoint = mode === 'register' ? '/portal/customer/register' : '/auth/login';
      const body = mode === 'register' ? { name, email, mobile, password } : { identifier: email || mobile, password };
      const res = await apiRequest<{ data: { access_token: string; refresh_token: string; user: Record<string, unknown> } }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      setAuth({ user: res.data.user as never, accessToken: res.data.access_token, refreshToken: res.data.refresh_token });
      navigate('/customer/enquiries');
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Authentication failed');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h1 className="text-xl font-bold">Customer Portal (PORTAL-B2C-001)</h1>
        <div className="flex gap-2 text-xs">
          <button type="button" onClick={() => setMode('login')} className={`px-3 py-1 rounded ${mode === 'login' ? 'bg-blue-600' : 'bg-slate-800'}`}>Login</button>
          <button type="button" onClick={() => setMode('register')} className={`px-3 py-1 rounded ${mode === 'register' ? 'bg-blue-600' : 'bg-slate-800'}`}>Register</button>
        </div>
        {mode === 'register' && (
          <>
            <input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
            <input placeholder="Mobile (10 digits)" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
          </>
        )}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <button type="submit" className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm">{mode === 'register' ? 'Create Account' : 'Sign In'}</button>
      </form>
    </div>
  );
}

export function B2cEnquiriesPage() {
  const { addToast } = useAuthStore();
  const { data } = useB2cEnquiriesQuery();
  const createMut = useCreateB2cEnquiryMutation();
  const [adults, setAdults] = useState(2);
  const [notes, setNotes] = useState('');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Travel Enquiries (PORTAL-B2C-002)</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await createMut.mutateAsync({ adults, special_requirements: notes });
          setNotes('');
          addToast('success', 'Enquiry submitted');
        }}
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap gap-3"
      >
        <input type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className="w-24 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
        <input placeholder="Destination / preferences..." value={notes} onChange={(e) => setNotes(e.target.value)} className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Submit Enquiry</button>
      </form>
      <div className="space-y-2">
        {(data?.data || []).map((e) => (
          <div key={e.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between text-sm">
            <span><span className="font-mono text-xs mr-2">{e.lead_no}</span>{e.adults} Adults</span>
            <StatusBadge status={e.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2cQuotationsPage() {
  const { data } = useB2cQuotationsQuery();
  const acceptMut = useAcceptB2cQuotationMutation();
  const bookMut = useConvertB2cBookingMutation();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Quotations (PORTAL-B2C-003)</h1>
      {(data?.data || []).map((q) => (
        <div key={q.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-sm font-semibold">{q.quotation_no} (Rev {q.revision_no})</div>
            <div className="text-xs text-slate-400">Valid until: {formatDate(q.valid_until)} · Total: <MoneyText amount={q.grand_total} /></div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={q.status} />
            {['sent', 'viewed', 'approved'].includes(q.status) && (
              <button type="button" onClick={() => acceptMut.mutate(q.id)} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs">Accept Quote</button>
            )}
            {q.status === 'accepted' && (
              <button type="button" onClick={() => bookMut.mutate(q.id)} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs">Confirm & Book</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function B2cBookingsPage() {
  const { addToast } = useAuthStore();
  const { data } = useB2cBookingsQuery();
  const amendMut = useB2cAmendmentRequestMutation();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Bookings (PORTAL-B2C-004)</h1>
      {(data?.data || []).map((b) => (
        <div key={b.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="font-mono text-sm font-semibold">{b.booking_no}</div>
            <div className="text-xs text-slate-400">Total: <MoneyText amount={b.total} /> · Balance: <MoneyText amount={b.balance} /></div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={b.financial_status} />
            <StatusBadge status={b.operations_status} />
            <button
              type="button"
              onClick={async () => {
                await amendMut.mutateAsync({ bookingId: b.id, reason: 'Customer requested date/pax review' });
                addToast('success', 'Amendment request submitted for staff approval');
              }}
              className="px-2.5 py-1 rounded border border-slate-700 text-xs"
            >
              Request Amendment
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function B2cPaymentsPage() {
  const { addToast } = useAuthStore();
  const [polling, setPolling] = useState(false);
  const { data: bookingsRes } = useB2cBookingsQuery();
  const { data: payRes } = useB2cPaymentsQuery(polling);
  const sessionMut = useCreatePaymentSessionMutation();
  const [bookingId, setBookingId] = useState('');
  const [amount, setAmount] = useState('5000.00');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hosted Payments & Receipts (PORTAL-B2C-005)</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await sessionMut.mutateAsync({ booking_id: bookingId, amount });
          setPolling(true);
          addToast('info', `Hosted checkout initiated: ${res.data.order_ref} (Awaiting verified gateway webhook)`);
        }}
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap gap-3"
      >
        <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required>
          <option value="">— Select Booking —</option>
          {(bookingsRes?.data || []).map((b) => <option key={b.id} value={b.id}>{b.booking_no} (Bal {b.balance})</option>)}
        </select>
        <input type="number" step="0.01" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Pay via Hosted Checkout</button>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2">
        <h2 className="text-sm font-semibold">Payment Sessions (Server-Verified Only)</h2>
        {(payRes?.data?.sessions || []).map((s) => (
          <div key={s.id} className="flex justify-between p-2 rounded bg-slate-950 border border-slate-800 text-xs">
            <span className="font-mono">{s.order_ref} · <MoneyText amount={s.amount} /></span>
            <StatusBadge status={s.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function B2cDocumentsPage() {
  const { data } = useB2cDocumentsQuery();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Travel Documents (PORTAL-B2C-006)</h1>
      {(data?.data || []).map((d) => (
        <div key={d.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between text-sm">
          <span>{d.name} ({d.category})</span>
          <a href={d.download_url} target="_blank" rel="noreferrer" className="text-blue-400 hover:underline text-xs">Download</a>
        </div>
      ))}
    </div>
  );
}

export function B2cSupportPage() {
  const { data } = useB2cTicketsQuery();
  const createMut = useCreateB2cTicketMutation();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Support (PORTAL-B2C-007)</h1>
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
        <textarea placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Submit Ticket</button>
      </form>
      {(data?.data || []).map((t) => (
        <div key={t.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between text-sm">
          <span>{t.ticket_no} · {t.subject}</span>
          <StatusBadge status={t.status} />
        </div>
      ))}
    </div>
  );
}

export function B2cFeedbackPage() {
  const { addToast } = useAuthStore();
  const { data: bookingsRes } = useB2cBookingsQuery();
  const { data: fbRes } = useB2cFeedbackQuery();
  const createMut = useCreateB2cFeedbackMutation();
  const [bookingId, setBookingId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Tour Feedback (PORTAL-B2C-008)</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await createMut.mutateAsync({ booking_id: bookingId, rating, comment });
          setComment('');
          addToast('success', 'Thank you for your feedback!');
        }}
        className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3"
      >
        <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" required>
          <option value="">— Select Booking —</option>
          {(bookingsRes?.data || []).map((b) => <option key={b.id} value={b.id}>{b.booking_no}</option>)}
        </select>
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm">
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
        </select>
        <textarea placeholder="Your experience..." value={comment} onChange={(e) => setComment(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm" />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Submit Feedback</button>
      </form>
      {(fbRes?.data || []).map((f) => (
        <div key={f.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-sm">
          Rating: <b>{f.rating}/5</b> — {f.comment}
        </div>
      ))}
    </div>
  );
}
