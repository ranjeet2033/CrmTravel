import React, { useRef, useState } from 'react';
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
  useCancelPaymentSessionMutation,
  useConvertB2cBookingMutation,
  useCreateB2cEnquiryMutation,
  useCreateB2cFeedbackMutation,
  useCreateB2cTicketMutation,
  useCreatePaymentSessionMutation,
  useSimulateTestPaymentMutation,
  useReplyB2cTicketMutation,
  useReviseB2cQuotationMutation,
} from '../../api/useStep17Api';
import { ApiClientError, apiRequest, type LoginResult } from '../../api/justToursClient';
import LoginScreen from '../auth/LoginScreen';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

export const TRAVELLER_NAME_MAX_LENGTH = 120;
const NATIONALITY_MAX_LENGTH = 60;
const DOC_REF_MAX_LENGTH = 60;

function makeIdempotencyKey(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function parseApiError(
  err: unknown,
  fallback = 'Request failed. Please check your input and try again.'
): { message: string; fieldErrors: Record<string, string>; isTransient: boolean } {
  if (err instanceof ApiClientError) {
    const fieldErrors: Record<string, string> = {};
    for (const [k, list] of Object.entries(err.field_errors || {})) {
      if (Array.isArray(list) && list[0]) {
        fieldErrors[k] = String(list[0]);
      }
    }
    return {
      message: err.message || fallback,
      fieldErrors,
      isTransient: err.status === 0 || err.status >= 500,
    };
  }

  if (err instanceof Error) {
    const isNetwork =
      err instanceof TypeError || /failed to fetch|networkerror|network request failed|load failed|timeout/i.test(err.message);
    return {
      message: isNetwork
        ? 'Network error — could not connect to the server. Your entered values have been kept; please retry.'
        : err.message || fallback,
      fieldErrors: {},
      isTransient: isNetwork,
    };
  }

  return { message: fallback, fieldErrors: {}, isTransient: true };
}

function useB2cTheme() {
  const isDark = useAuthStore((s) => s.theme === 'dark');
  return {
    isDark,
    page: isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900',
    card: isDark ? 'bg-slate-900 border border-slate-800 text-slate-100' : 'bg-white border border-slate-200 text-slate-900 shadow-xs',
    subCard: isDark ? 'bg-slate-950 border border-slate-800 text-slate-100' : 'bg-slate-50 border border-slate-200 text-slate-900',
    input: isDark
      ? 'px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 min-w-0'
      : 'px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 min-w-0',
    muted: isDark ? 'text-slate-400' : 'text-slate-500',
    divider: isDark ? 'border-slate-800' : 'border-slate-200',
  };
}

function ErrorBanner({ message, className = '' }: { message: string | null; className?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className={`p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-400 text-xs font-medium break-words ${className}`}
    >
      {message}
    </div>
  );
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
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;
    setErrorMsg(null);

    if (mode === 'register' && name.trim().length > TRAVELLER_NAME_MAX_LENGTH) {
      setErrorMsg(`Full name must not be greater than ${TRAVELLER_NAME_MAX_LENGTH} characters.`);
      return;
    }

    inFlightRef.current = true;
    setSubmitting(true);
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
      const parsed = parseApiError(err, 'Authentication failed');
      setErrorMsg(parsed.message);
      addToast(parsed.message, 'error');
    } finally {
      inFlightRef.current = false;
      setSubmitting(false);
    }
  };

  if (requiresOtp) return <LoginScreen />;

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${ui.page}`}>
      <form onSubmit={handleSubmit} noValidate className={`w-full max-w-md rounded-2xl p-6 space-y-4 ${ui.card}`}>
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
        <ErrorBanner message={errorMsg} />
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
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm cursor-pointer"
        >
          {submitting ? 'Please wait...' : mode === 'register' ? 'Create Account' : 'Sign In'}
        </button>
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
  const { data, isError, error } = useB2cDashboardQuery();
  const d = data?.data;
  const loadErr = isError ? parseApiError(error, 'Could not load dashboard summary.').message : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold break-words">Welcome, {d?.customer.name || 'Guest'}</h1>
        <p className={`text-xs mt-1 break-all ${ui.muted}`}>Customer Code: {d?.customer.customer_code || '—'} · {d?.customer.email}</p>
      </div>
      <ErrorBanner message={loadErr} />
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
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(makeIdempotencyKey('trav'));

  const c = data?.data?.customer;
  const travellers = data?.data?.travellers || [];
  const trimmedName = fullName.trim();
  const nameOverLimit = trimmedName.length > TRAVELLER_NAME_MAX_LENGTH;

  const rotateKey = () => {
    idempotencyKeyRef.current = makeIdempotencyKey('trav');
  };

  const handleTravellerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || addTravMut.isPending) return;

    const nextFieldErrors: Record<string, string> = {};
    if (!trimmedName) {
      nextFieldErrors.full_name = 'Traveller full name is required.';
    } else if (trimmedName.length > TRAVELLER_NAME_MAX_LENGTH) {
      nextFieldErrors.full_name = `The full name field must not be greater than ${TRAVELLER_NAME_MAX_LENGTH} characters (currently ${trimmedName.length}).`;
    }
    if (nationality.trim().length > NATIONALITY_MAX_LENGTH) {
      nextFieldErrors.nationality = `Nationality must not exceed ${NATIONALITY_MAX_LENGTH} characters.`;
    }
    if (docRef.trim().length > DOC_REF_MAX_LENGTH) {
      nextFieldErrors.document_ref = `Passport / ID reference must not exceed ${DOC_REF_MAX_LENGTH} characters.`;
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      const firstErr = Object.values(nextFieldErrors)[0];
      setSubmitError(firstErr);
      addToast(firstErr, 'error');
      return;
    }

    setFieldErrors({});
    setSubmitError(null);
    inFlightRef.current = true;
    try {
      await addTravMut.mutateAsync({
        full_name: trimmedName,
        nationality: nationality.trim() || 'Indian',
        document_ref: docRef.trim() || undefined,
        idempotencyKey: idempotencyKeyRef.current,
      });
      setFullName('');
      setDocRef('');
      setFieldErrors({});
      setSubmitError(null);
      rotateKey();
      addToast('Co-traveller added (ID encrypted)', 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to add co-traveller. Please check details and try again.');
      setFieldErrors(parsed.fieldErrors);
      setSubmitError(parsed.message);
      addToast(parsed.message, 'error');
      // Keep same idempotencyKey only on transient/network errors so retries don't duplicate
      if (!parsed.isTransient) {
        rotateKey();
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold">Profile & Co-Travellers</h1>
      {c && (
        <div className={`${ui.card} rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm`}>
          <div className="min-w-0 break-words"><span className={`text-xs block ${ui.muted}`}>Name</span>{c.name}</div>
          <div className="min-w-0 break-all"><span className={`text-xs block ${ui.muted}`}>Email</span>{c.email}</div>
          <div className="min-w-0 break-all"><span className={`text-xs block ${ui.muted}`}>Mobile</span>{c.mobile}</div>
        </div>
      )}

      <form onSubmit={handleTravellerSubmit} noValidate className={`${ui.card} rounded-xl p-4 space-y-3`}>
        <ErrorBanner message={submitError} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-start">
          <div className="sm:col-span-2 lg:col-span-5 space-y-1 min-w-0">
            <label htmlFor="traveller-full-name" className={`block text-xs font-medium ${ui.muted}`}>
              Traveller Full Name * <span className={nameOverLimit ? 'text-rose-500 font-semibold' : ''}>({trimmedName.length}/{TRAVELLER_NAME_MAX_LENGTH})</span>
            </label>
            <input
              id="traveller-full-name"
              placeholder="Traveller Full Name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                rotateKey();
                if (fieldErrors.full_name || submitError) {
                  setFieldErrors((p) => { const n = { ...p }; delete n.full_name; return n; });
                  setSubmitError(null);
                }
              }}
              aria-invalid={Boolean(fieldErrors.full_name || nameOverLimit)}
              aria-describedby={fieldErrors.full_name || nameOverLimit ? 'traveller-full-name-error' : undefined}
              className={`w-full ${ui.input} ${fieldErrors.full_name || nameOverLimit ? '!border-rose-500 focus:!border-rose-500' : ''}`}
              required
            />
            {(fieldErrors.full_name || nameOverLimit) && (
              <p id="traveller-full-name-error" className="text-xs text-rose-500 font-medium">
                {fieldErrors.full_name || `Maximum ${TRAVELLER_NAME_MAX_LENGTH} characters allowed (${trimmedName.length}/${TRAVELLER_NAME_MAX_LENGTH}).`}
              </p>
            )}
          </div>

          <div className="lg:col-span-3 space-y-1 min-w-0">
            <label htmlFor="traveller-nationality" className={`block text-xs font-medium ${ui.muted}`}>
              Nationality
            </label>
            <input
              id="traveller-nationality"
              placeholder="Nationality"
              value={nationality}
              onChange={(e) => {
                setNationality(e.target.value);
                rotateKey();
              }}
              className={`w-full ${ui.input} ${fieldErrors.nationality ? '!border-rose-500' : ''}`}
            />
            {fieldErrors.nationality && <p className="text-xs text-rose-500">{fieldErrors.nationality}</p>}
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row gap-2 sm:items-end min-w-0">
            <div className="flex-1 space-y-1 min-w-0">
              <label htmlFor="traveller-doc-ref" className={`block text-xs font-medium ${ui.muted}`}>
                Passport / ID (Optional)
              </label>
              <input
                id="traveller-doc-ref"
                placeholder="Passport / ID (Optional)"
                value={docRef}
                onChange={(e) => {
                  setDocRef(e.target.value);
                  rotateKey();
                }}
                className={`w-full ${ui.input} ${fieldErrors.document_ref ? '!border-rose-500' : ''}`}
              />
              {fieldErrors.document_ref && <p className="text-xs text-rose-500">{fieldErrors.document_ref}</p>}
            </div>
            <button
              type="submit"
              disabled={addTravMut.isPending}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium cursor-pointer shrink-0 h-[38px]"
            >
              {addTravMut.isPending ? 'Adding...' : 'Add Traveller'}
            </button>
          </div>
        </div>
      </form>

      <div className="space-y-2">
        {travellers.length === 0 ? (
          <EmptyState title="No co-travellers added" description="Add family or group travellers for faster bookings." />
        ) : (
          travellers.map((t) => (
            <div key={t.id} className={`${ui.card} rounded-xl p-3 flex flex-wrap justify-between items-center gap-2 text-sm`}>
              <span className="break-words min-w-0">{t.full_name} ({t.nationality || 'Indian'})</span>
              <span className={`font-mono text-xs shrink-0 ${ui.muted}`}>{t.masked_document_ref || 'No ID'}</span>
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
  const [submitError, setSubmitError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(makeIdempotencyKey('enq'));
  const rows = data?.data || [];

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || createMut.isPending) return;

    const cleanNotes = notes.trim();
    if (!Number.isFinite(adults) || adults < 1) {
      setSubmitError('Number of adults must be at least 1.');
      return;
    }
    if (!cleanNotes) {
      setSubmitError('Please enter destination or travel preferences.');
      return;
    }
    if (cleanNotes.length > 1000) {
      setSubmitError('Preferences note cannot exceed 1000 characters.');
      return;
    }

    setSubmitError(null);
    inFlightRef.current = true;
    try {
      await createMut.mutateAsync({
        adults: Math.floor(adults),
        special_requirements: cleanNotes,
        idempotencyKey: idempotencyKeyRef.current,
      });
      setNotes('');
      idempotencyKeyRef.current = makeIdempotencyKey('enq');
      addToast('Travel enquiry submitted!', 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to submit travel enquiry.');
      setSubmitError(parsed.message);
      addToast(parsed.message, 'error');
      if (!parsed.isTransient) {
        idempotencyKeyRef.current = makeIdempotencyKey('enq');
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold">My Travel Enquiries</h1>
      <form onSubmit={handleEnquirySubmit} noValidate className={`${ui.card} rounded-xl p-4 space-y-3`}>
        <ErrorBanner message={submitError} />
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="number"
            min={1}
            value={adults}
            onChange={(e) => {
              setAdults(Number(e.target.value));
              idempotencyKeyRef.current = makeIdempotencyKey('enq');
              if (submitError) setSubmitError(null);
            }}
            aria-label="Number of adults"
            className={`w-full sm:w-24 ${ui.input}`}
          />
          <input
            placeholder="Destination / preferences..."
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              idempotencyKeyRef.current = makeIdempotencyKey('enq');
              if (submitError) setSubmitError(null);
            }}
            aria-label="Destination or preferences"
            className={`w-full sm:flex-1 ${ui.input}`}
            required
          />
          <button
            type="submit"
            disabled={createMut.isPending}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium cursor-pointer shrink-0"
          >
            {createMut.isPending ? 'Submitting...' : 'Submit Enquiry'}
          </button>
        </div>
      </form>
      <div className="space-y-2">
        {rows.length === 0 ? (
          <EmptyState title="No enquiries yet" description="Submit a travel enquiry above to get a custom quotation." />
        ) : (
          rows.map((e) => (
            <div key={e.id} className={`${ui.card} rounded-xl p-3 flex flex-wrap justify-between items-center gap-2 text-sm`}>
              <div className="min-w-0 break-words">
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
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const bookKeyRef = useRef<Record<string, string>>({});
  const rows = data?.data || [];

  const handleAction = async (qId: string, fn: () => Promise<unknown>, successMsg: string, resetBookKey = false) => {
    if (busyId === qId) return;
    setActionError(null);
    setBusyId(qId);
    try {
      await fn();
      if (resetBookKey) delete bookKeyRef.current[qId];
      addToast(successMsg, 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Quotation action failed.');
      setActionError(parsed.message);
      addToast(parsed.message, 'error');
      if (resetBookKey && !parsed.isTransient) {
        bookKeyRef.current[qId] = makeIdempotencyKey(`bk-${qId}`);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl sm:text-2xl font-bold">My Quotations</h1>
      <ErrorBanner message={actionError} />
      {rows.length === 0 ? (
        <EmptyState title="No quotations yet" description="Once our travel team prepares a quote for your enquiry, it will appear here." />
      ) : (
        rows.map((q) => (
          <div key={q.id} className={`${ui.card} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3`}>
            <div className="min-w-0">
              <div className="font-mono text-sm font-semibold">{q.quotation_no} (Rev {q.revision_no})</div>
              <div className={`text-xs ${ui.muted}`}>Valid until: {formatDate(q.valid_until)} · Total: <MoneyText value={q.grand_total} /></div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={q.status} />
              {['sent', 'viewed', 'approved'].includes(q.status) && (
                <>
                  <button
                    type="button"
                    disabled={busyId === q.id}
                    onClick={() =>
                      handleAction(
                        q.id,
                        () => acceptMut.mutateAsync(q.id),
                        'Quotation accepted! You can now confirm your booking.'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs cursor-pointer"
                  >
                    Accept Quote
                  </button>
                  <button
                    type="button"
                    disabled={busyId === q.id}
                    onClick={() =>
                      handleAction(
                        q.id,
                        () => reviseMut.mutateAsync({ id: q.id, comments: 'Please adjust itinerary options' }),
                        'Revision request sent to travel team'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-300 disabled:opacity-50 text-xs font-semibold cursor-pointer"
                  >
                    Request Revision
                  </button>
                </>
              )}
              {q.status === 'accepted' && (
                <button
                  type="button"
                  disabled={busyId === q.id}
                  onClick={() => {
                    if (!bookKeyRef.current[q.id]) {
                      bookKeyRef.current[q.id] = makeIdempotencyKey(`bk-${q.id}`);
                    }
                    return handleAction(
                      q.id,
                      () => bookMut.mutateAsync({ quotation_id: q.id, idempotencyKey: bookKeyRef.current[q.id] }),
                      'Booking created!',
                      true
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs cursor-pointer"
                >
                  {busyId === q.id ? 'Creating...' : 'Confirm & Book'}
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
  const [amendError, setAmendError] = useState<string | null>(null);
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [reasonMap, setReasonMap] = useState<Record<string, string>>({});
  const amendInFlightRef = useRef(false);
  const amendKeysRef = useRef<Record<string, string>>({});
  const rows = data?.data || [];

  const handleRequestAmendment = async (bookingId: string) => {
    if (amendInFlightRef.current || busyBookingId === bookingId || amendMut.isPending) return;
    const reason = (reasonMap[bookingId] || '').trim();
    if (reason.length < 3 || reason.length > 500) {
      setAmendError('Please describe the amendment needed (at least 3 characters).');
      return;
    }

    setAmendError(null);
    setBusyBookingId(bookingId);
    amendInFlightRef.current = true;
    const key = amendKeysRef.current[bookingId] || makeIdempotencyKey(`amd-${bookingId}`);
    amendKeysRef.current[bookingId] = key;
    try {
      await amendMut.mutateAsync({
        bookingId,
        reason,
        idempotencyKey: key,
      });
      setReasonMap((p) => ({ ...p, [bookingId]: '' }));
      setEditingId(null);
      amendKeysRef.current[bookingId] = makeIdempotencyKey(`amd-${bookingId}`);
      addToast('Amendment request submitted for staff approval', 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Could not submit amendment request.');
      setAmendError(parsed.message);
      addToast(parsed.message, 'error');
      if (!parsed.isTransient) {
        amendKeysRef.current[bookingId] = makeIdempotencyKey(`amd-${bookingId}`);
      }
    } finally {
      setBusyBookingId(null);
      amendInFlightRef.current = false;
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl sm:text-2xl font-bold">My Bookings</h1>
      <ErrorBanner message={amendError} />
      {rows.length === 0 ? (
        <EmptyState title="No bookings yet" description="Accept a quotation to create your booking." />
      ) : (
        rows.map((b) => (
          <div key={b.id} className={`${ui.card} rounded-xl p-4 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-sm font-semibold">{b.booking_no}</div>
                <div className={`text-xs ${ui.muted}`}>Total: <MoneyText value={b.total} /> · Balance: <MoneyText value={b.balance} /></div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={b.financial_status} />
                <StatusBadge status={b.operations_status} />
                {b.operations_status !== 'cancelled' && (
                  <button
                    type="button"
                    disabled={busyBookingId === b.id}
                    onClick={() => {
                      setAmendError(null);
                      setEditingId((cur) => (cur === b.id ? null : b.id));
                    }}
                    className={`px-2.5 py-1 rounded border ${ui.divider} text-xs cursor-pointer hover:bg-blue-500/10 disabled:opacity-50`}
                  >
                    {editingId === b.id ? 'Close' : 'Request Amendment'}
                  </button>
                )}
              </div>
            </div>

            {editingId === b.id && (
              <div className={`p-3 rounded-lg border ${ui.divider} space-y-2`}>
                <label htmlFor={`amend-reason-${b.id}`} className={`block text-xs font-medium ${ui.muted}`}>
                  Amendment Details (Dates, Travellers, or Hotel Request) *
                </label>
                <textarea
                  id={`amend-reason-${b.id}`}
                  rows={2}
                  value={reasonMap[b.id] || ''}
                  onChange={(e) => {
                    setReasonMap((p) => ({ ...p, [b.id]: e.target.value }));
                    amendKeysRef.current[b.id] = makeIdempotencyKey(`amd-${b.id}`);
                    if (amendError) setAmendError(null);
                  }}
                  placeholder="Describe the requested change (e.g., Shift travel start to 2027-04-12)..."
                  className={`w-full ${ui.input} text-xs`}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyBookingId === b.id || amendMut.isPending}
                    onClick={() => handleRequestAmendment(b.id)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-medium cursor-pointer"
                  >
                    {busyBookingId === b.id ? 'Sending...' : 'Submit Amendment'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setEditingId(null); setAmendError(null); }}
                    className={`px-3 py-1.5 rounded border ${ui.divider} text-xs cursor-pointer`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {(b.amendments || []).length > 0 && (
              <div className="space-y-1.5 pt-2 border-t border-slate-700/30">
                <div className={`text-[11px] font-semibold uppercase tracking-wide ${ui.muted}`}>Amendment Requests</div>
                {(b.amendments || []).map((a) => (
                  <div key={a.id} className={`flex flex-wrap items-center justify-between gap-2 p-2 rounded ${ui.subCard} text-xs`}>
                    <span className="break-words min-w-0">
                      <span className="font-mono text-blue-500 mr-2">AMD #{a.amendment_no}</span>
                      {a.reason}
                    </span>
                    <StatusBadge status={a.approval_status || a.status || 'pending'} />
                  </div>
                ))}
              </div>
            )}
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
  const cancelMut = useCancelPaymentSessionMutation();
  const simTestMut = useSimulateTestPaymentMutation();
  const [bookingId, setBookingId] = useState('');
  const [amount, setAmount] = useState('5000.00');
  const [payError, setPayError] = useState<string | null>(null);
  const [activeCheckout, setActiveCheckout] = useState<{ order_ref: string; checkout_url: string; amount: string } | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [simulatingId, setSimulatingId] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(makeIdempotencyKey('pay'));

  const sessions = payRes?.data?.sessions || [];
  const receipts = payRes?.data?.receipts || [];

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || sessionMut.isPending) return;

    const amtNum = Number(amount);
    const selectedBooking = (bookingsRes?.data || []).find((b) => b.id === bookingId);
    if (!bookingId || !selectedBooking) {
      setPayError('Please select a booking first.');
      return;
    }
    const maxBalance = Number(selectedBooking.balance || 0);
    if (maxBalance <= 0) {
      setPayError('Selected booking has no outstanding balance.');
      return;
    }
    if (!Number.isFinite(amtNum) || amtNum < 1) {
      setPayError('Amount must be at least ₹1.00.');
      return;
    }
    if (amtNum > maxBalance) {
      setPayError(`Amount cannot exceed the outstanding booking balance of ₹${maxBalance.toFixed(2)}.`);
      return;
    }

    setPayError(null);
    inFlightRef.current = true;
    try {
      const res = await sessionMut.mutateAsync({
        booking_id: bookingId,
        amount: String(amount),
        idempotencyKey: idempotencyKeyRef.current,
      });
      setPolling(true);
      idempotencyKeyRef.current = makeIdempotencyKey('pay');
      const checkoutUrl = res.data.checkout_url;
      if (checkoutUrl) {
        setActiveCheckout({ order_ref: res.data.order_ref, checkout_url: checkoutUrl, amount: res.data.amount });
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
      }
      addToast(`Hosted checkout initiated: ${res.data.order_ref}`, 'info');
    } catch (err) {
      const parsed = parseApiError(err, 'Could not initiate payment session.');
      setPayError(parsed.message);
      addToast(parsed.message, 'error');
      if (!parsed.isTransient) {
        idempotencyKeyRef.current = makeIdempotencyKey('pay');
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleCancelSession = async (sessionId: string) => {
    if (cancellingId === sessionId || cancelMut.isPending) return;
    setPayError(null);
    setCancellingId(sessionId);
    try {
      await cancelMut.mutateAsync(sessionId);
      setActiveCheckout(null);
      addToast('Checkout session cancelled. You can start a new session anytime.', 'info');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to cancel checkout session.');
      setPayError(parsed.message);
      addToast(parsed.message, 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const handleRetrySession = async (s: { booking_id: string; amount: string }) => {
    if (inFlightRef.current || sessionMut.isPending) return;
    setPayError(null);
    inFlightRef.current = true;
    try {
      const res = await sessionMut.mutateAsync({
        booking_id: s.booking_id,
        amount: s.amount,
        idempotencyKey: makeIdempotencyKey('pay-retry'),
      });
      setPolling(true);
      const checkoutUrl = res.data.checkout_url;
      if (checkoutUrl) {
        setActiveCheckout({ order_ref: res.data.order_ref, checkout_url: checkoutUrl, amount: res.data.amount });
        window.open(checkoutUrl, '_blank', 'noopener,noreferrer');
      }
      addToast(`New checkout session initiated: ${res.data.order_ref}`, 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to retry payment session.');
      setPayError(parsed.message);
      addToast(parsed.message, 'error');
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleSimulateTestPayment = async (sessionId: string, status: 'successful' | 'failed') => {
    if (simulatingId === sessionId || simTestMut.isPending) return;
    setPayError(null);
    setSimulatingId(sessionId);
    try {
      const res = await simTestMut.mutateAsync({ sessionId, status });
      setPolling(false);
      setActiveCheckout(null);
      if (res.data.webhook_result.session_status === 'successful') {
        addToast('Test payment verified! Receipt recorded and booking balance updated.', 'success');
      } else {
        addToast('Test payment marked as failed (no receipt created). You can retry.', 'info');
      }
    } catch (err) {
      const parsed = parseApiError(err, 'Test mode payment simulation failed.');
      setPayError(parsed.message);
      addToast(parsed.message, 'error');
    } finally {
      setSimulatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold">Hosted Payments & Receipts</h1>
      <form onSubmit={handlePaymentSubmit} noValidate className={`${ui.card} rounded-xl p-4 space-y-3`}>
        <ErrorBanner message={payError} />
        {activeCheckout && (
          <div className={`flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 text-xs`}>
            <div className="space-y-0.5 min-w-0">
              <div className="font-semibold text-blue-400">
                Checkout Link Ready: <span className="font-mono">{activeCheckout.order_ref}</span> (<MoneyText value={activeCheckout.amount} />)
              </div>
              <div className={`font-mono truncate ${ui.muted}`}>{activeCheckout.checkout_url}</div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeCheckout.checkout_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium"
              >
                Open Hosted Checkout
              </a>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(activeCheckout.checkout_url);
                  addToast('Payment link copied to clipboard.', 'info');
                }}
                className={`px-3 py-1.5 rounded border ${ui.divider} hover:bg-blue-500/10 cursor-pointer`}
              >
                Copy Link
              </button>
            </div>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={bookingId}
            onChange={(e) => {
              setBookingId(e.target.value);
              idempotencyKeyRef.current = makeIdempotencyKey('pay');
              if (payError) setPayError(null);
            }}
            aria-label="Select booking"
            className={`w-full sm:flex-1 ${ui.input}`}
            required
          >
            <option value="">— Select Booking —</option>
            {(bookingsRes?.data || []).map((b) => (
              <option key={b.id} value={b.id}>{b.booking_no} (Bal {b.balance})</option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            min="1"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              idempotencyKeyRef.current = makeIdempotencyKey('pay');
              if (payError) setPayError(null);
            }}
            aria-label="Payment amount"
            className={`w-full sm:w-40 ${ui.input}`}
            required
          />
          <button
            type="submit"
            disabled={sessionMut.isPending}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium cursor-pointer shrink-0"
          >
            {sessionMut.isPending ? 'Initiating...' : 'Pay via Hosted Checkout'}
          </button>
        </div>
      </form>

      <div className={`${ui.card} rounded-xl p-4 space-y-2 overflow-x-auto`}>
        <h2 className="text-sm font-semibold">Payment Sessions (Server-Verified Only)</h2>
        {sessions.length === 0 ? (
          <p className={`text-xs ${ui.muted}`}>No checkout sessions initiated yet.</p>
        ) : (
          <div className="space-y-2 min-w-0">
            {sessions.map((s) => (
              <div key={s.id} className={`flex flex-wrap items-center justify-between gap-2 p-2.5 rounded ${ui.subCard} text-xs`}>
                <span className="font-mono break-all">{s.order_ref} · <MoneyText value={s.amount} /></span>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={s.status} />
                  {['initiated', 'pending'].includes(s.status) && (
                    <>
                      {s.checkout_url && (
                        <a
                          href={s.checkout_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white"
                        >
                          Open Checkout
                        </a>
                      )}
                      {payRes?.data?.test_mode && (
                        <>
                          <button
                            type="button"
                            disabled={simulatingId === s.id || cancellingId === s.id}
                            onClick={() => handleSimulateTestPayment(s.id, 'successful')}
                            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 cursor-pointer"
                          >
                            {simulatingId === s.id ? 'Processing...' : 'Test Pay (Success)'}
                          </button>
                          <button
                            type="button"
                            disabled={simulatingId === s.id || cancellingId === s.id}
                            onClick={() => handleSimulateTestPayment(s.id, 'failed')}
                            className="px-2.5 py-1 rounded border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 disabled:opacity-50 cursor-pointer"
                          >
                            Test Fail
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        disabled={cancellingId === s.id || simulatingId === s.id}
                        onClick={() => handleCancelSession(s.id)}
                        className="px-2.5 py-1 rounded border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 disabled:opacity-50 cursor-pointer"
                      >
                        {cancellingId === s.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    </>
                  )}
                  {['failed', 'cancelled'].includes(s.status) && (
                    <button
                      type="button"
                      disabled={sessionMut.isPending}
                      onClick={() => handleRetrySession(s)}
                      className="px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 cursor-pointer"
                    >
                      Retry Payment
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={`${ui.card} rounded-xl p-4 space-y-2 overflow-x-auto`}>
        <h2 className="text-sm font-semibold">Verified Payment Receipts</h2>
        {receipts.length === 0 ? (
          <p className={`text-xs ${ui.muted}`}>No receipts recorded yet.</p>
        ) : (
          receipts.map((r) => (
            <div key={r.id} className={`flex flex-wrap justify-between items-center gap-2 p-2.5 rounded ${ui.subCard} text-xs`}>
              <span className="break-words"><span className="font-mono mr-2 text-blue-500">{r.receipt_no}</span>{formatDate(r.receipt_date)} · {r.mode.toUpperCase()}</span>
              <MoneyText value={r.amount} className="font-semibold" />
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
      <h1 className="text-xl sm:text-2xl font-bold">Travel Documents</h1>
      {docs.length === 0 ? (
        <EmptyState title="No travel documents yet" description="Hotel vouchers, itineraries, and invoices will appear here once issued." />
      ) : (
        docs.map((d) => (
          <div key={d.id} className={`${ui.card} rounded-xl p-3 flex flex-wrap justify-between items-center gap-2 text-sm`}>
            <span className="break-words min-w-0">{d.name} ({d.category})</span>
            <a href={d.download_url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline text-xs shrink-0">Download</a>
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
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [replyErrorMap, setReplyErrorMap] = useState<Record<string, string>>({});
  const [replyBusyId, setReplyBusyId] = useState<string | null>(null);
  const [ticketBusy, setTicketBusy] = useState(false);
  const ticketInFlightRef = useRef(false);
  const ticketKeyRef = useRef<string>(makeIdempotencyKey('tkt'));
  const replyInFlightRef = useRef(false);
  const replyKeysRef = useRef<Record<string, string>>({});
  const tickets = data?.data || [];

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (ticketInFlightRef.current || ticketBusy || createMut.isPending) return;

    const cleanSub = subject.trim();
    const cleanMsg = message.trim();
    if (cleanSub.length < 3 || cleanSub.length > 200) {
      setTicketError('Subject must be between 3 and 200 characters.');
      return;
    }
    if (cleanMsg.length < 3 || cleanMsg.length > 2000) {
      setTicketError('Message must be between 3 and 2000 characters.');
      return;
    }

    setTicketError(null);
    ticketInFlightRef.current = true;
    setTicketBusy(true);
    try {
      await createMut.mutateAsync({
        subject: cleanSub,
        category,
        message: cleanMsg,
        idempotencyKey: ticketKeyRef.current,
      });
      setSubject('');
      setMessage('');
      ticketKeyRef.current = makeIdempotencyKey('tkt');
      addToast('Support ticket created', 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to create support ticket.');
      setTicketError(parsed.message);
      addToast(parsed.message, 'error');
      if (!parsed.isTransient) {
        ticketKeyRef.current = makeIdempotencyKey('tkt');
      }
    } finally {
      ticketInFlightRef.current = false;
      setTicketBusy(false);
    }
  };

  const handleReplySubmit = async (ticketId: string) => {
    if (replyInFlightRef.current || replyBusyId === ticketId || replyMut.isPending) return;
    const msg = (replyMap[ticketId] || '').trim();
    if (!msg) {
      setReplyErrorMap((p) => ({ ...p, [ticketId]: 'Please enter a reply message.' }));
      return;
    }
    if (msg.length > 2000) {
      setReplyErrorMap((p) => ({ ...p, [ticketId]: 'Reply cannot exceed 2000 characters.' }));
      return;
    }

    setReplyErrorMap((p) => { const n = { ...p }; delete n[ticketId]; return n; });
    replyInFlightRef.current = true;
    setReplyBusyId(ticketId);
    const key = replyKeysRef.current[ticketId] || makeIdempotencyKey(`tkt-rep-${ticketId}`);
    replyKeysRef.current[ticketId] = key;
    try {
      await replyMut.mutateAsync({
        id: ticketId,
        body: msg,
        idempotencyKey: key,
      });
      setReplyMap((p) => ({ ...p, [ticketId]: '' }));
      replyKeysRef.current[ticketId] = makeIdempotencyKey(`tkt-rep-${ticketId}`);
      addToast('Reply sent', 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to send reply.');
      setReplyErrorMap((p) => ({ ...p, [ticketId]: parsed.message }));
      addToast(parsed.message, 'error');
      if (!parsed.isTransient) {
        replyKeysRef.current[ticketId] = makeIdempotencyKey(`tkt-rep-${ticketId}`);
      }
    } finally {
      replyInFlightRef.current = false;
      setReplyBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl sm:text-2xl font-bold">Support</h1>
      <form onSubmit={handleTicketSubmit} noValidate className={`${ui.card} rounded-xl p-4 space-y-3`}>
        <ErrorBanner message={ticketError} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            placeholder="Subject"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              ticketKeyRef.current = makeIdempotencyKey('tkt');
              if (ticketError) setTicketError(null);
            }}
            className={`md:col-span-2 w-full ${ui.input}`}
            required
          />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`w-full ${ui.input}`}>
            <option value="booking">Booking</option>
            <option value="billing">Billing / Payment</option>
            <option value="document">Documents</option>
            <option value="general">General</option>
          </select>
        </div>
        <textarea
          placeholder="Message"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            ticketKeyRef.current = makeIdempotencyKey('tkt');
            if (ticketError) setTicketError(null);
          }}
          className={`w-full ${ui.input}`}
          required
        />
        <button
          type="submit"
          disabled={ticketBusy || createMut.isPending}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium cursor-pointer"
        >
          {ticketBusy || createMut.isPending ? 'Submitting...' : 'Submit Ticket'}
        </button>
      </form>
      {tickets.length === 0 ? (
        <EmptyState title="No support tickets" description="Create a support ticket above if you need assistance." />
      ) : (
        tickets.map((t) => (
          <div key={t.id} className={`${ui.card} rounded-xl p-4 space-y-2 text-sm`}>
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="break-words min-w-0"><span className="font-mono text-xs text-blue-500 mr-2">{t.ticket_no}</span>{t.subject}</span>
              <StatusBadge status={t.status} />
            </div>
            {(t.messages || []).map((m) => (
              <div key={m.id} className={`p-2 rounded ${ui.subCard} text-xs break-words`}>
                <span className={`uppercase mr-2 ${ui.muted}`}>{m.sender_type}:</span>{m.body}
              </div>
            ))}
            {t.status !== 'closed' && (
              <div className="space-y-2">
                {replyErrorMap[t.id] && <ErrorBanner message={replyErrorMap[t.id]} />}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    placeholder="Write a reply..."
                    value={replyMap[t.id] || ''}
                    onChange={(e) => {
                      setReplyMap((p) => ({ ...p, [t.id]: e.target.value }));
                      replyKeysRef.current[t.id] = makeIdempotencyKey(`tkt-rep-${t.id}`);
                      if (replyErrorMap[t.id]) {
                        setReplyErrorMap((p) => { const n = { ...p }; delete n[t.id]; return n; });
                      }
                    }}
                    className={`w-full sm:flex-1 ${ui.input} py-1.5 text-xs`}
                  />
                  <button
                    type="button"
                    disabled={replyBusyId === t.id}
                    onClick={() => handleReplySubmit(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs cursor-pointer disabled:opacity-50 shrink-0 ${
                      ui.isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-800 border border-slate-300'
                    }`}
                  >
                    {replyBusyId === t.id ? 'Sending...' : 'Reply'}
                  </button>
                </div>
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
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const inFlightRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(makeIdempotencyKey('fb'));
  const rows = fbRes?.data || [];

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current || createMut.isPending) return;

    if (!bookingId) {
      setFeedbackError('Please select a booking to rate.');
      return;
    }
    if (comment.trim().length > 1000) {
      setFeedbackError('Feedback comment cannot exceed 1000 characters.');
      return;
    }

    setFeedbackError(null);
    inFlightRef.current = true;
    try {
      await createMut.mutateAsync({
        booking_id: bookingId,
        rating,
        comment: comment.trim() || undefined,
        idempotencyKey: idempotencyKeyRef.current,
      });
      setComment('');
      idempotencyKeyRef.current = makeIdempotencyKey('fb');
      addToast('Thank you for your feedback!', 'success');
    } catch (err) {
      const parsed = parseApiError(err, 'Failed to submit feedback.');
      setFeedbackError(parsed.message);
      addToast(parsed.message, 'error');
      if (!parsed.isTransient) {
        idempotencyKeyRef.current = makeIdempotencyKey('fb');
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl sm:text-2xl font-bold">Tour Feedback</h1>
      <form onSubmit={handleFeedbackSubmit} noValidate className={`${ui.card} rounded-xl p-4 space-y-3`}>
        <ErrorBanner message={feedbackError} />
        <select
          value={bookingId}
          onChange={(e) => {
            setBookingId(e.target.value);
            idempotencyKeyRef.current = makeIdempotencyKey('fb');
            if (feedbackError) setFeedbackError(null);
          }}
          className={`w-full ${ui.input}`}
          required
        >
          <option value="">— Select Booking —</option>
          {(bookingsRes?.data || []).map((b) => <option key={b.id} value={b.id}>{b.booking_no}</option>)}
        </select>
        <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className={`w-full ${ui.input}`}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
        </select>
        <textarea
          placeholder="Your experience..."
          value={comment}
          onChange={(e) => {
            setComment(e.target.value);
            idempotencyKeyRef.current = makeIdempotencyKey('fb');
            if (feedbackError) setFeedbackError(null);
          }}
          className={`w-full ${ui.input}`}
        />
        <button
          type="submit"
          disabled={createMut.isPending}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-medium cursor-pointer"
        >
          {createMut.isPending ? 'Submitting...' : 'Submit Feedback'}
        </button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="No feedback submitted yet" description="Share your experience after your booking is confirmed." />
      ) : (
        rows.map((f) => (
          <div key={f.id} className={`${ui.card} rounded-xl p-3 text-sm break-words`}>
            Rating: <b>{f.rating}/5</b> — {f.comment}
          </div>
        ))
      )}
    </div>
  );
}
