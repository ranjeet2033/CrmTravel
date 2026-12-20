import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import EmptyState from '../common/EmptyState';
import {
  useAcceptB2cQuotationMutation,
  useAddB2cTravellerMutation,
  useB2cAmendmentRequestMutation,
  useB2cBookingsQuery,
  useB2cDashboardQuery,
  useB2cDocumentsQuery,
  useB2cEnquiriesQuery,
  useB2cFeedbackQuery,
  useB2cPaymentsQuery,
  useB2cProfileQuery,
  useB2cQuotationsQuery,
  useB2cTicketsQuery,
  useConvertB2cBookingMutation,
  useCreateB2cEnquiryMutation,
  useCreateB2cFeedbackMutation,
  useCreateB2cTicketMutation,
  useCreatePaymentSessionMutation,
  useReplyB2cTicketMutation,
  useReviseB2cQuotationMutation,
} from '../../api/useStep17Api';
import { apiRequest, type LoginResult } from '../../api/justToursClient';
import LoginScreen from '../auth/LoginScreen';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

function useB2cTheme() {
  const isDark = useAuthStore((s) => s.theme === 'dark');
  return {
    isDark,
    page: isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900',
    card: isDark ? 'bg-slate-900 border border-slate-800 text-slate-100' : 'bg-white border border-slate-200 text-slate-900 shadow-xs',
    subCard: isDark ? 'bg-slate-950 border border-slate-800 text-slate-100' : 'bg-slate-50 border border-slate-200 text-slate-900',
    input: isDark
      ? 'px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100'
      : 'px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900',
    muted: isDark ? 'text-slate-400' : 'text-slate-500',
    divider: isDark ? 'border-slate-800' : 'border-slate-200',
  };
}

export function B2cAuthPage() {
  const { setSession, setOtpChallenge, requiresOtp, addToast } = useAuthStore();
  const ui = useB2cTheme();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const endpoint = mode === 'register' ? '/portal/customer/register' : '/auth/login';
      const body = mode === 'register'
        ? { name: name.trim(), email: email.trim(), mobile: mobile.trim(), password }
        : { identifier: (email || mobile).trim(), password };
      const res = await apiRequest<{ data: LoginResult }>(endpoint, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res.data.requires_otp === true) {
        setOtpChallenge(res.data.challenge_id);
        return;
      }
      setSession(res.data.access_token, res.data.refresh_token, res.data.user);
      addToast(mode === 'register' ? 'Account created & signed in' : 'Signed in to Guest Portal', 'success');
      navigate('/customer/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      setErrorMsg(msg);
      addToast(msg, 'error');
    }
  };

  if (requiresOtp) return <LoginScreen />;

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${ui.page}`}>
      <form onSubmit={handleSubmit} className={`w-full max-w-md rounded-2xl p-6 space-y-4 ${ui.card}`}>
        <h1 className="text-xl font-bold">Customer Portal</h1>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => { setMode('login'); setErrorMsg(null); }}
            className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
              mode === 'login' ? 'bg-blue-600 text-white' : ui.isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setErrorMsg(null); }}
            className={`px-3 py-1.5 rounded-lg font-medium cursor-pointer ${
              mode === 'register' ? 'bg-blue-600 text-white' : ui.isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
            }`}
          >
            Register
          </button>
        </div>
        {errorMsg && (
          <div role="alert" className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs">
            {errorMsg}
          </div>
        )}
        {mode === 'register' && (
          <>
            <input placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className={`w-full ${ui.input}`} required />
            <input placeholder="Mobile (10 digits)" value={mobile} onChange={(e) => setMobile(e.target.value)} className={`w-full ${ui.input}`} required />
          </>
        )}
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={`w-full ${ui.input}`} required />
        <div className="relative">
          <input type={showPassword ? 'text' : 'password'} placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className={`w-full pr-10 ${ui.input}`} required />
          <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-3 top-2.5 text-slate-400 hover:text-blue-500 cursor-pointer">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <button type="submit" className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm cursor-pointer">{mode === 'register' ? 'Create Account' : 'Sign In'}</button>
        <div className={`text-xs ${ui.muted} flex justify-between pt-2 border-t ${ui.divider}`}>
          <Link to="/login" className="hover:text-blue-500">← Staff Login</Link>
          <Link to="/agent/login" className="hover:text-blue-500">B2B Portal →</Link>
        </div>
      </form>
    </div>
  );
}

export function B2cDashboardPage() {
  const ui = useB2cTheme();
  const { data } = useB2cDashboardQuery();
  const d = data?.data;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome, {d?.customer.name || 'Guest'}</h1>
        <p className={`text-xs mt-1 ${ui.muted}`}>Customer Code: {d?.customer.customer_code || '—'} · {d?.customer.email}</p>
      </div>
      {d && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link to="/customer/enquiries" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50`}>
            <div className={`text-xs ${ui.muted}`}>My Enquiries</div>
            <div className="text-2xl font-bold font-mono mt-1">{d.enquiries_count}</div>
          </Link>
          <Link to="/customer/quotations" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50`}>
            <div className={`text-xs ${ui.muted}`}>Quotations</div>
            <div className="text-2xl font-bold font-mono mt-1">{d.quotations_count}</div>
          </Link>
          <Link to="/customer/bookings" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50`}>
            <div className={`text-xs ${ui.muted}`}>Bookings</div>
            <div className="text-2xl font-bold font-mono mt-1">{d.bookings_count}</div>
          </Link>
          <Link to="/customer/payments" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50`}>
            <div className={`text-xs ${ui.muted}`}>Total Paid</div>
            <div className="text-2xl font-bold font-mono mt-1"><MoneyText value={d.paid_total} /></div>
          </Link>
        </div>
      )}
    </div>
  );
}

export function B2cProfilePage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const { data } = useB2cProfileQuery();
  const addTravMut = useAddB2cTravellerMutation();
  const [fullName, setFullName] = useState('');
  const [nationality, setNationality] = useState('Indian');
  const [docRef, setDocRef] = useState('');

  const c = data?.data?.customer;
  const travellers = data?.data?.travellers || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profile & Co-Travellers</h1>
      {c && (
        <div className={`${ui.card} rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm`}>
          <div><span className={`text-xs block ${ui.muted}`}>Name</span>{c.name}</div>
          <div><span className={`text-xs block ${ui.muted}`}>Email</span>{c.email}</div>
          <div><span className={`text-xs block ${ui.muted}`}>Mobile</span>{c.mobile}</div>
        </div>
      )}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await addTravMut.mutateAsync({ full_name: fullName, nationality, document_ref: docRef || undefined });
          setFullName('');
          setDocRef('');
          addToast('Co-traveller added (ID encrypted)', 'success');
        }}
        className={`${ui.card} rounded-xl p-4 flex flex-wrap gap-3`}
      >
        <input placeholder="Traveller Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className={`flex-1 ${ui.input}`} required />
        <input placeholder="Nationality" value={nationality} onChange={(e) => setNationality(e.target.value)} className={`w-36 ${ui.input}`} />
        <input placeholder="Passport / ID (Optional)" value={docRef} onChange={(e) => setDocRef(e.target.value)} className={`w-48 ${ui.input}`} />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm cursor-pointer">Add Traveller</button>
      </form>

      <div className="space-y-2">
        {travellers.length === 0 ? (
          <EmptyState title="No co-travellers added" description="Add family or group travellers for faster bookings." />
        ) : (
          travellers.map((t) => (
            <div key={t.id} className={`${ui.card} rounded-xl p-3 flex justify-between text-sm`}>
              <span>{t.full_name} ({t.nationality || 'Indian'})</span>
              <span className={`font-mono text-xs ${ui.muted}`}>{t.masked_document_ref || 'No ID'}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function B2cEnquiriesPage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const { data } = useB2cEnquiriesQuery();
  const createMut = useCreateB2cEnquiryMutation();
  const [adults, setAdults] = useState(2);
  const [notes, setNotes] = useState('');
  const rows = data?.data || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Travel Enquiries</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await createMut.mutateAsync({ adults, special_requirements: notes });
          setNotes('');
          addToast('Travel enquiry submitted!', 'success');
        }}
        className={`${ui.card} rounded-xl p-4 flex flex-wrap gap-3`}
      >
        <input type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className={`w-24 ${ui.input}`} />
        <input placeholder="Destination / preferences..." value={notes} onChange={(e) => setNotes(e.target.value)} className={`flex-1 ${ui.input}`} required />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm cursor-pointer">Submit Enquiry</button>
      </form>
      <div className="space-y-2">
        {rows.length === 0 ? (
          <EmptyState title="No enquiries yet" description="Submit a travel enquiry above to get a custom quotation." />
        ) : (
          rows.map((e) => (
            <div key={e.id} className={`${ui.card} rounded-xl p-3 flex justify-between items-center text-sm`}>
              <div>
                <span className="font-mono text-xs mr-2 text-blue-500">{e.lead_no}</span>
                <span>{e.adults} Adults</span>
                {e.special_requirements && <span className={`text-xs ml-2 ${ui.muted}`}>· {e.special_requirements}</span>}
              </div>
              <StatusBadge status={e.status} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function B2cQuotationsPage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const { data } = useB2cQuotationsQuery();
  const acceptMut = useAcceptB2cQuotationMutation();
  const reviseMut = useReviseB2cQuotationMutation();
  const bookMut = useConvertB2cBookingMutation();
  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Quotations</h1>
      {rows.length === 0 ? (
        <EmptyState title="No quotations yet" description="Once our travel team prepares a quote for your enquiry, it will appear here." />
      ) : (
        rows.map((q) => (
          <div key={q.id} className={`${ui.card} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <div className="font-mono text-sm font-semibold">{q.quotation_no} (Rev {q.revision_no})</div>
              <div className={`text-xs ${ui.muted}`}>Valid until: {formatDate(q.valid_until)} · Total: <MoneyText value={q.grand_total} /></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={q.status} />
              {['sent', 'viewed', 'approved'].includes(q.status) && (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      await acceptMut.mutateAsync(q.id);
                      addToast('Quotation accepted! You can now confirm your booking.', 'success');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs cursor-pointer"
                  >
                    Accept Quote
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await reviseMut.mutateAsync({ id: q.id, comments: 'Please adjust itinerary options' });
                      addToast('Revision request sent to travel team', 'info');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 text-xs font-semibold cursor-pointer"
                  >
                    Request Revision
                  </button>
                </>
              )}
              {q.status === 'accepted' && (
                <button
                  type="button"
                  onClick={async () => {
                    await bookMut.mutateAsync(q.id);
                    addToast('Booking created!', 'success');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs cursor-pointer"
                >
                  Confirm & Book
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function B2cBookingsPage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const { data } = useB2cBookingsQuery();
  const amendMut = useB2cAmendmentRequestMutation();
  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My Bookings</h1>
      {rows.length === 0 ? (
        <EmptyState title="No bookings yet" description="Accept a quotation to create your booking." />
      ) : (
        rows.map((b) => (
          <div key={b.id} className={`${ui.card} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <div className="font-mono text-sm font-semibold">{b.booking_no}</div>
              <div className={`text-xs ${ui.muted}`}>Total: <MoneyText value={b.total} /> · Balance: <MoneyText value={b.balance} /></div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={b.financial_status} />
              <StatusBadge status={b.operations_status} />
              <button
                type="button"
                onClick={async () => {
                  await amendMut.mutateAsync({ bookingId: b.id, reason: 'Customer requested date/pax review' });
                  addToast('Amendment request submitted for staff approval', 'success');
                }}
                className={`px-2.5 py-1 rounded border ${ui.divider} text-xs cursor-pointer hover:bg-blue-500/10`}
              >
                Request Amendment
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

export function B2cPaymentsPage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const [polling, setPolling] = useState(false);
  const { data: bookingsRes } = useB2cBookingsQuery();
  const { data: payRes } = useB2cPaymentsQuery(polling);
  const sessionMut = useCreatePaymentSessionMutation();
  const [bookingId, setBookingId] = useState('');
  const [amount, setAmount] = useState('5000.00');

  const sessions = payRes?.data?.sessions || [];
  const receipts = payRes?.data?.receipts || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Hosted Payments & Receipts</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await sessionMut.mutateAsync({ booking_id: bookingId, amount });
          setPolling(true);
          addToast(`Hosted checkout initiated: ${res.data.order_ref}`, 'info');
        }}
        className={`${ui.card} rounded-xl p-4 flex flex-wrap gap-3`}
      >
        <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className={ui.input} required>
          <option value="">— Select Booking —</option>
          {(bookingsRes?.data || []).map((b) => <option key={b.id} value={b.id}>{b.booking_no} (Bal {b.balance})</option>)}
        </select>
        <input type="number" step="0.01" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} className={ui.input} required />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm cursor-pointer">Pay via Hosted Checkout</button>
      </form>

      <div className={`${ui.card} rounded-xl p-4 space-y-2`}>
        <h2 className="text-sm font-semibold">Payment Sessions (Server-Verified Only)</h2>
        {sessions.length === 0 ? (
          <p className={`text-xs ${ui.muted}`}>No checkout sessions initiated yet.</p>
        ) : (
          sessions.map((s) => (
            <div key={s.id} className={`flex justify-between p-2 rounded ${ui.subCard} text-xs`}>
              <span className="font-mono">{s.order_ref} · <MoneyText value={s.amount} /></span>
              <StatusBadge status={s.status} />
            </div>
          ))
        )}
      </div>

      <div className={`${ui.card} rounded-xl p-4 space-y-2`}>
        <h2 className="text-sm font-semibold">Verified Payment Receipts</h2>
        {receipts.length === 0 ? (
          <p className={`text-xs ${ui.muted}`}>No receipts recorded yet.</p>
        ) : (
          receipts.map((r) => (
            <div key={r.id} className={`flex justify-between p-2 rounded ${ui.subCard} text-xs`}>
              <span><span className="font-mono mr-2 text-blue-500">{r.receipt_no}</span>{formatDate(r.receipt_date)} · {r.mode.toUpperCase()}</span>
              <MoneyText value={r.amount} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function B2cDocumentsPage() {
  const ui = useB2cTheme();
  const { data } = useB2cDocumentsQuery();
  const docs = data?.data || [];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Travel Documents</h1>
      {docs.length === 0 ? (
        <EmptyState title="No travel documents yet" description="Hotel vouchers, itineraries, and invoices will appear here once issued." />
      ) : (
        docs.map((d) => (
          <div key={d.id} className={`${ui.card} rounded-xl p-3 flex justify-between text-sm`}>
            <span>{d.name} ({d.category})</span>
            <a href={d.download_url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-xs">Download</a>
          </div>
        ))
      )}
    </div>
  );
}

export function B2cSupportPage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const { data } = useB2cTicketsQuery();
  const createMut = useCreateB2cTicketMutation();
  const replyMut = useReplyB2cTicketMutation();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('booking');
  const [message, setMessage] = useState('');
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const tickets = data?.data || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Support</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await createMut.mutateAsync({ subject, category, message });
          setSubject('');
          setMessage('');
          addToast('Support ticket created', 'success');
        }}
        className={`${ui.card} rounded-xl p-4 space-y-3`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={`md:col-span-2 ${ui.input}`} required />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={ui.input}>
            <option value="booking">Booking</option>
            <option value="billing">Billing / Payment</option>
            <option value="document">Documents</option>
            <option value="general">General</option>
          </select>
        </div>
        <textarea placeholder="Message" value={message} onChange={(e) => setMessage(e.target.value)} className={`w-full ${ui.input}`} required />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm cursor-pointer">Submit Ticket</button>
      </form>
      {tickets.length === 0 ? (
        <EmptyState title="No support tickets" description="Create a support ticket above if you need assistance." />
      ) : (
        tickets.map((t) => (
          <div key={t.id} className={`${ui.card} rounded-xl p-4 space-y-2 text-sm`}>
            <div className="flex justify-between items-center">
              <span><span className="font-mono text-xs text-blue-500 mr-2">{t.ticket_no}</span>{t.subject}</span>
              <StatusBadge status={t.status} />
            </div>
            {(t.messages || []).map((m) => (
              <div key={m.id} className={`p-2 rounded ${ui.subCard} text-xs`}>
                <span className={`uppercase mr-2 ${ui.muted}`}>{m.sender_type}:</span>{m.body}
              </div>
            ))}
            {t.status !== 'closed' && (
              <div className="flex gap-2">
                <input
                  placeholder="Write a reply..."
                  value={replyMap[t.id] || ''}
                  onChange={(e) => setReplyMap((p) => ({ ...p, [t.id]: e.target.value }))}
                  className={`flex-1 ${ui.input} py-1.5 text-xs`}
                />
                <button
                  type="button"
                  onClick={async () => {
                    const msg = replyMap[t.id]?.trim();
                    if (!msg) return;
                    await replyMut.mutateAsync({ id: t.id, body: msg });
                    setReplyMap((p) => ({ ...p, [t.id]: '' }));
                    addToast('Reply sent', 'success');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer ${
                    ui.isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-800 border border-slate-300'
                  }`}
                >
                  Reply
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export function B2cFeedbackPage() {
  const ui = useB2cTheme();
  const { addToast } = useAuthStore();
  const { data: bookingsRes } = useB2cBookingsQuery();
  const { data: fbRes } = useB2cFeedbackQuery();
  const createMut = useCreateB2cFeedbackMutation();
  const [bookingId, setBookingId] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const rows = fbRes?.data || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Tour Feedback</h1>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          await createMut.mutateAsync({ booking_id: bookingId, rating, comment });
          setComment('');
          addToast('Thank you for your feedback!', 'success');
        }}
        className={`${ui.card} rounded-xl p-4 space-y-3`}
      >
        <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className={`w-full ${ui.input}`} required>
          <option value="">— Select Booking —</option>
          {(bookingsRes?.data || []).map((b) => <option key={b.id} value={b.id}>{b.booking_no}</option>)}
        </select>
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className={`w-full ${ui.input}`}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
        </select>
        <textarea placeholder="Your experience..." value={comment} onChange={(e) => setComment(e.target.value)} className={`w-full ${ui.input}`} />
        <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm cursor-pointer">Submit Feedback</button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="No feedback submitted yet" description="Share your experience after your booking is confirmed." />
      ) : (
        rows.map((f) => (
          <div key={f.id} className={`${ui.card} rounded-xl p-3 text-sm`}>
            Rating: <b>{f.rating}/5</b> — {f.comment}
          </div>
        ))
      )}
    </div>
  );
}
