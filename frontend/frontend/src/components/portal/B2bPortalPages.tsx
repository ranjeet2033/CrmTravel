import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  PlusCircle,
  FileCheck,
  BookOpen,
  LifeBuoy,
  ChevronDown,
  ChevronUp,
  Download,
  Building2,
  ShieldCheck,
  Search,
  Send,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import EmptyState from '../common/EmptyState';
import {
  UNLINKED_AGENT_MESSAGE,
  useAcceptB2bQuotationMutation,
  useB2bBookingsQuery,
  useB2bDashboardQuery,
  useB2bDocumentsQuery,
  useB2bEnquiriesQuery,
  useB2bInvoicesQuery,
  useB2bLedgerQuery,
  useB2bPaymentsQuery,
  useB2bProfileQuery,
  useB2bQuotationsQuery,
  useB2bTicketsQuery,
  useConvertB2bBookingMutation,
  useCreateB2bEnquiryMutation,
  useCreateB2bTicketMutation,
  useReplyB2bTicketMutation,
  useReviseB2bQuotationMutation,
} from '../../api/useStep16Api';
import { apiRequest, type LoginResult } from '../../api/justToursClient';
import LoginScreen from '../auth/LoginScreen';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

function useThemeClasses() {
  const isDark = useAuthStore((s) => s.theme === 'dark');
  return {
    isDark,
    card: isDark ? 'bg-slate-900 border border-slate-800 text-slate-100' : 'bg-white border border-slate-200 text-slate-900 shadow-xs',
    subCard: isDark ? 'bg-slate-950 border border-slate-800' : 'bg-slate-50 border border-slate-200',
    input: isDark
      ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500'
      : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600',
    label: `block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`,
    muted: isDark ? 'text-slate-400' : 'text-slate-500',
    divider: isDark ? 'border-slate-800' : 'border-slate-200',
  };
}

export function B2bLoginPage() {
  const { setSession, setOtpChallenge, requiresOtp, addToast, theme } = useAuthStore();
  const isDark = theme === 'dark';
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ data: LoginResult }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      if (res.data.requires_otp === true) {
        setOtpChallenge(res.data.challenge_id);
        return;
      }
      setSession(res.data.access_token, res.data.refresh_token, res.data.user);
      addToast('Signed in to B2B Partner Portal', 'success');
      navigate('/agent/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setErrorMsg(msg);
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (requiresOtp) return <LoginScreen />;

  return (
    <div className={`min-h-screen flex items-center justify-center p-4 ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <form
        onSubmit={handleLogin}
        className={`w-full max-w-md rounded-2xl p-6 space-y-4 border ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-500">JUST Tours · Partner Network</div>
          <h1 className="text-xl font-bold mt-1">B2B Agent Portal Login</h1>
        </div>
        {errorMsg && (
          <div role="alert" className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {errorMsg}
          </div>
        )}
        <div>
          <label htmlFor="b2b-identifier" className={`block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Email or Mobile
          </label>
          <input
            id="b2b-identifier"
            placeholder="agent@agency.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className={`w-full px-3 py-2 rounded-lg border text-sm ${
              isDark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
            }`}
            required
          />
        </div>
        <div>
          <label htmlFor="b2b-password" className={`block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            Password
          </label>
          <div className="relative">
            <input
              id="b2b-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full px-3 py-2 pr-10 rounded-lg border text-sm ${
                isDark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900'
              }`}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2.5 rounded-lg bg-blue-600 text-white font-semibold text-sm hover:bg-blue-500 disabled:opacity-50 cursor-pointer"
        >
          {submitting ? 'Signing In...' : 'Sign In'}
        </button>
        <div className={`text-xs flex justify-between pt-2 border-t ${isDark ? 'text-slate-400 border-slate-800' : 'text-slate-500 border-slate-200'}`}>
          <Link to="/login" className="hover:text-blue-500">← Staff Login</Link>
          <Link to="/customer/login" className="hover:text-blue-500">Guest Portal →</Link>
        </div>
      </form>
    </div>
  );
}

export function B2bDashboardPage() {
  const ui = useThemeClasses();
  const { data, isLoading, isError, error } = useB2bDashboardQuery();
  const isUnlinked = isError && (error as { status?: number })?.status === 403;
  const { data: quotesRes } = useB2bQuotationsQuery();
  const { data: bookingsRes } = useB2bBookingsQuery();
  const d = data?.data;

  const creditLimit = Number(d?.agent.credit_limit || 0);
  const exposure = Number(d?.ledger_exposure || 0);
  const availableCredit = Math.max(0, creditLimit - exposure);
  const utilisationPct = creditLimit > 0 ? Math.min(100, Math.round((exposure / creditLimit) * 100)) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Partner Dashboard</h1>
          <p className={`text-sm ${ui.muted}`}>Manage group & FIT enquiries, quotations, bookings, and credit ledger.</p>
        </div>
        <Link
          to="/agent/enquiries/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
        >
          <PlusCircle className="w-4 h-4" /> New Enquiry
        </Link>
      </div>

      {isLoading && <div className={`text-sm ${ui.muted}`}>Loading partner overview...</div>}

      {isUnlinked && (
        <div role="alert" className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-sm">
          {UNLINKED_AGENT_MESSAGE}
        </div>
      )}

      {d && (
        <>
          {/* Organisation & Credit Banner */}
          <div className={`${ui.card} rounded-xl p-5 grid grid-cols-1 lg:grid-cols-3 gap-5 items-center`}>
            <div className="space-y-1">
              <div className={`text-xs uppercase tracking-wider ${ui.muted}`}>Agency Partner</div>
              <div className="text-lg font-bold flex flex-wrap items-center gap-2">
                <span>{d.agent.trading_name}</span>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {d.agent.agent_code}
                </span>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className={`text-xs ${ui.muted}`}>KYC:</span>
                <StatusBadge status={d.agent.kyc_status} />
                <span className={`text-xs ${ui.muted}`}>· {d.agent.credit_days} days credit</span>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-2">
              <div className="flex flex-wrap justify-between text-xs gap-2">
                <span className={ui.muted}>
                  Ledger Exposure: <strong className="text-amber-400"><MoneyText value={exposure} /></strong>
                </span>
                <span className={ui.muted}>
                  Available Credit: <strong className="text-emerald-400"><MoneyText value={availableCredit} /></strong> / <MoneyText value={creditLimit} />
                </span>
              </div>
              <div className={`h-2.5 w-full rounded-full overflow-hidden ${ui.isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
                <div
                  className={`h-full transition-all ${utilisationPct > 85 ? 'bg-rose-500' : 'bg-blue-600'}`}
                  style={{ width: `${utilisationPct}%` }}
                />
              </div>
              <div className={`text-xs ${ui.muted}`}>{utilisationPct}% of approved credit limit utilized</div>
            </div>
          </div>

          {/* 4 Clickable KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Link to="/agent/enquiries" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50 transition`}>
              <div className={`text-xs ${ui.muted}`}>My Enquiries</div>
              <div className="text-2xl font-bold font-mono mt-1">{d.enquiries_count}</div>
              <div className="text-xs text-blue-500 mt-1">View enquiries →</div>
            </Link>
            <Link to="/agent/quotations" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50 transition`}>
              <div className={`text-xs ${ui.muted}`}>Pending Quotations</div>
              <div className="text-2xl font-bold font-mono mt-1 text-amber-400">{d.pending_quotations_count}</div>
              <div className="text-xs text-blue-500 mt-1">Review quotes →</div>
            </Link>
            <Link to="/agent/bookings" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50 transition`}>
              <div className={`text-xs ${ui.muted}`}>Active Bookings</div>
              <div className="text-2xl font-bold font-mono mt-1 text-emerald-400">{d.bookings_count}</div>
              <div className="text-xs text-blue-500 mt-1">Manage bookings →</div>
            </Link>
            <Link to="/agent/invoices" className={`${ui.card} rounded-xl p-4 hover:border-blue-500/50 transition`}>
              <div className={`text-xs ${ui.muted}`}>Open Invoices</div>
              <div className="text-2xl font-bold font-mono mt-1 text-rose-400">{d.open_invoices_count}</div>
              <div className="text-xs text-blue-500 mt-1">View invoices →</div>
            </Link>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link to="/agent/enquiries/new" className={`${ui.subCard} rounded-xl p-3 flex items-center gap-2.5 text-sm font-medium hover:border-blue-500/50 transition`}>
              <PlusCircle className="w-4 h-4 text-blue-500" /> Submit Enquiry
            </Link>
            <Link to="/agent/quotations" className={`${ui.subCard} rounded-xl p-3 flex items-center gap-2.5 text-sm font-medium hover:border-blue-500/50 transition`}>
              <FileCheck className="w-4 h-4 text-emerald-500" /> Accept Quotation
            </Link>
            <Link to="/agent/ledger" className={`${ui.subCard} rounded-xl p-3 flex items-center gap-2.5 text-sm font-medium hover:border-blue-500/50 transition`}>
              <BookOpen className="w-4 h-4 text-amber-500" /> Ledger & Ageing
            </Link>
            <Link to="/agent/support" className={`${ui.subCard} rounded-xl p-3 flex items-center gap-2.5 text-sm font-medium hover:border-blue-500/50 transition`}>
              <LifeBuoy className="w-4 h-4 text-violet-500" /> Partner Support
            </Link>
          </div>

          {/* Recent Activity Previews */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`${ui.card} rounded-xl p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm">Recent Quotations</h2>
                <Link to="/agent/quotations" className="text-xs text-blue-500 hover:underline">View all</Link>
              </div>
              {(quotesRes?.data || []).length === 0 ? (
                <div className={`text-xs py-4 text-center ${ui.muted}`}>No quotations yet.</div>
              ) : (
                <div className="space-y-2">
                  {(quotesRes?.data || []).slice(0, 3).map((q) => (
                    <div key={q.id} className={`${ui.subCard} rounded-lg p-3 flex items-center justify-between text-xs`}>
                      <div>
                        <div className="font-mono font-semibold">{q.quotation_no} (Rev {q.revision_no})</div>
                        <div className={ui.muted}>Valid until {formatDate(q.valid_until)}</div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-semibold"><MoneyText value={q.grand_total} /></div>
                        <StatusBadge status={q.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`${ui.card} rounded-xl p-4 space-y-3`}>
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm">Recent Bookings</h2>
                <Link to="/agent/bookings" className="text-xs text-blue-500 hover:underline">View all</Link>
              </div>
              {(bookingsRes?.data || []).length === 0 ? (
                <div className={`text-xs py-4 text-center ${ui.muted}`}>No bookings yet.</div>
              ) : (
                <div className="space-y-2">
                  {(bookingsRes?.data || []).slice(0, 3).map((b) => (
                    <div key={b.id} className={`${ui.subCard} rounded-lg p-3 flex items-center justify-between text-xs`}>
                      <div>
                        <div className="font-mono font-semibold">{b.booking_no}</div>
                        <div className={ui.muted}>
                          {b.travel_start ? `${formatDate(b.travel_start)} – ${formatDate(b.travel_end)}` : formatDate(b.booking_date)}
                        </div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-semibold"><MoneyText value={b.total} /></div>
                        <StatusBadge status={b.operations_status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function B2bNewEnquiryPage() {
  const ui = useThemeClasses();
  const { addToast } = useAuthStore();
  const navigate = useNavigate();
  const profileQuery = useB2bProfileQuery();
  const isUnlinked = profileQuery.isError && (profileQuery.error as { status?: number })?.status === 403;
  const createMut = useCreateB2bEnquiryMutation();

  const [contactName, setContactName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [travelStart, setTravelStart] = useState('');
  const [travelEnd, setTravelEnd] = useState('');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUnlinked) {
      setFormError(UNLINKED_AGENT_MESSAGE);
      return;
    }
    setFormError(null);
    if (travelStart && travelEnd && travelEnd < travelStart) {
      setFormError('Travel end date cannot be before travel start date.');
      return;
    }
    try {
      await createMut.mutateAsync({
        contact_name: contactName.trim(),
        mobile: mobile.trim(),
        email: email.trim() || undefined,
        travel_start: travelStart || undefined,
        travel_end: travelEnd || undefined,
        adults,
        children,
        infants,
        budget: budget ? Number(budget) : undefined,
        special_requirements: notes.trim() || undefined,
      });
      addToast('Enquiry submitted successfully', 'success');
      navigate('/agent/enquiries');
    } catch (err) {
      const status = (err as { status?: number })?.status;
      const msg =
        status === 403
          ? UNLINKED_AGENT_MESSAGE
          : err instanceof Error
          ? err.message
          : 'Failed to submit enquiry';
      setFormError(msg);
      addToast(msg, 'error');
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New B2B Enquiry</h1>
        <p className={`text-sm ${ui.muted}`}>Submit a new FIT or group travel request for your clients.</p>
      </div>

      {isUnlinked && (
        <div role="alert" className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-sm">
          {UNLINKED_AGENT_MESSAGE}
        </div>
      )}

      <form onSubmit={handleSubmit} className={`${ui.card} rounded-xl p-6 space-y-4`}>
        {formError && !isUnlinked && (
          <div role="alert" className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="enq-name" className={ui.label}>Guest / Group Name *</label>
            <input id="enq-name" placeholder="e.g. Sharma Family (Kerala)" value={contactName} onChange={(e) => setContactName(e.target.value)} className={ui.input} required />
          </div>
          <div>
            <label htmlFor="enq-mobile" className={ui.label}>Contact Mobile (10-15 digits) *</label>
            <input id="enq-mobile" placeholder="9876543210" value={mobile} onChange={(e) => setMobile(e.target.value)} className={ui.input} required />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="enq-email" className={ui.label}>Reply Email (Optional)</label>
            <input id="enq-email" type="email" placeholder="ops@agency.com" value={email} onChange={(e) => setEmail(e.target.value)} className={ui.input} />
          </div>
          <div>
            <label htmlFor="enq-start" className={ui.label}>Travel Start Date</label>
            <input id="enq-start" type="date" value={travelStart} onChange={(e) => setTravelStart(e.target.value)} className={ui.input} />
          </div>
          <div>
            <label htmlFor="enq-end" className={ui.label}>Travel End Date</label>
            <input id="enq-end" type="date" value={travelEnd} onChange={(e) => setTravelEnd(e.target.value)} className={ui.input} />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="enq-adults" className={ui.label}>Adults *</label>
            <input id="enq-adults" type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value))} className={ui.input} required />
          </div>
          <div>
            <label htmlFor="enq-children" className={ui.label}>Children</label>
            <input id="enq-children" type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value))} className={ui.input} />
          </div>
          <div>
            <label htmlFor="enq-infants" className={ui.label}>Infants</label>
            <input id="enq-infants" type="number" min={0} value={infants} onChange={(e) => setInfants(Number(e.target.value))} className={ui.input} />
          </div>
          <div>
            <label htmlFor="enq-budget" className={ui.label}>Budget (INR)</label>
            <input id="enq-budget" type="number" min={0} placeholder="100000" value={budget} onChange={(e) => setBudget(e.target.value)} className={ui.input} />
          </div>
        </div>

        <div>
          <label htmlFor="enq-notes" className={ui.label}>Itinerary & Special Requirements</label>
          <textarea
            id="enq-notes"
            rows={3}
            placeholder="Destinations, hotel category, meal plan, vehicle preference..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={ui.input}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link to="/agent/enquiries" className={`px-4 py-2 rounded-lg text-sm border ${ui.divider} hover:opacity-80`}>
            Cancel
          </Link>
          <button
            type="submit"
            disabled={createMut.isPending || isUnlinked}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {createMut.isPending ? 'Submitting...' : 'Submit Enquiry'}
          </button>
        </div>
      </form>
    </div>
  );
}

export function B2bEnquiriesPage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bEnquiriesQuery();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const rows = useMemo(() => {
    const list = data?.data || [];
    return list.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesSearch = !q || item.lead_no.toLowerCase().includes(q) || item.contact_name.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [data, search, statusFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Enquiries</h1>
          <p className={`text-sm ${ui.muted}`}>Track all B2B leads submitted by your agency.</p>
        </div>
        <Link
          to="/agent/enquiries/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
        >
          <PlusCircle className="w-4 h-4" /> New Enquiry
        </Link>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            placeholder="Search by lead no or guest name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={`${ui.input} pl-9`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className={`${ui.input} w-auto min-w-[160px]`}
          aria-label="Filter by status"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="quoted">Quoted</option>
          <option value="converted">Converted</option>
          <option value="lost">Lost</option>
        </select>
      </div>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading enquiries...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState
            title="No enquiries found"
            description="Submit a new B2B travel enquiry to request a net partner quotation."
            action={
              <Link to="/agent/enquiries/new" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium">
                Create Enquiry
              </Link>
            }
          />
        </div>
      ) : (
        <div className="space-y-2.5">
          {rows.map((e) => (
            <div key={e.id} className={`${ui.card} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">{e.lead_no}</span>
                  <span className="font-semibold text-sm">{e.contact_name}</span>
                </div>
                <div className={`text-xs flex flex-wrap gap-3 ${ui.muted}`}>
                  <span>{e.adults} Adults{e.children ? `, ${e.children} Children` : ''}</span>
                  {e.travel_start && <span>Travel: {formatDate(e.travel_start)}{e.travel_end ? ` – ${formatDate(e.travel_end)}` : ''}</span>}
                  {e.budget && <span>Budget: <MoneyText value={e.budget} /></span>}
                </div>
                {e.special_requirements && <div className={`text-xs ${ui.muted}`}>{e.special_requirements}</div>}
              </div>
              <StatusBadge status={e.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function B2bQuotationsPage() {
  const ui = useThemeClasses();
  const { addToast } = useAuthStore();
  const navigate = useNavigate();
  const { data, isLoading } = useB2bQuotationsQuery();
  const acceptMut = useAcceptB2bQuotationMutation();
  const reviseMut = useReviseB2bQuotationMutation();
  const bookMut = useConvertB2bBookingMutation();

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [reviseId, setReviseId] = useState<string | null>(null);
  const [reviseComments, setReviseComments] = useState('');

  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Quotations</h1>
        <p className={`text-sm ${ui.muted}`}>Review net B2B quotations, request revisions, or convert accepted quotes to bookings.</p>
      </div>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading quotations...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState
            title="No quotations available"
            description="Once our sales team prepares a quotation for your enquiry, it will appear here."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((q) => {
            const isExpanded = expandedId === q.id;
            const isRevising = reviseId === q.id;
            return (
              <div key={q.id} className={`${ui.card} rounded-xl p-4 space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-sm font-semibold">
                      {q.quotation_no} <span className={`text-xs font-normal ${ui.muted}`}>(Rev {q.revision_no})</span>
                    </div>
                    <div className={`text-xs mt-0.5 ${ui.muted}`}>
                      Issued: {formatDate(q.issue_date)} · Valid until: {formatDate(q.valid_until)} · Total:{' '}
                      <strong className={ui.isDark ? 'text-slate-100' : 'text-slate-900'}>
                        <MoneyText value={q.grand_total} />
                      </strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={q.status} />
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : q.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs border ${ui.divider} inline-flex items-center gap-1 cursor-pointer`}
                    >
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      Details
                    </button>
                    {['sent', 'viewed', 'approved'].includes(q.status) && (
                      <>
                        <button
                          type="button"
                          disabled={acceptMut.isPending}
                          onClick={async () => {
                            try {
                              await acceptMut.mutateAsync(q.id);
                              addToast(`Quotation ${q.quotation_no} accepted`, 'success');
                            } catch (err) {
                              addToast(err instanceof Error ? err.message : 'Failed to accept quotation', 'error');
                            }
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReviseId(isRevising ? null : q.id);
                            setReviseComments('');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/30 text-xs font-medium cursor-pointer"
                        >
                          Request Revision
                        </button>
                      </>
                    )}
                    {q.status === 'accepted' && (
                      <button
                        type="button"
                        disabled={bookMut.isPending}
                        onClick={async () => {
                          try {
                            await bookMut.mutateAsync(q.id);
                            addToast('Booking created from accepted quotation', 'success');
                            navigate('/agent/bookings');
                          } catch (err) {
                            addToast(err instanceof Error ? err.message : 'Conversion failed', 'error');
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium cursor-pointer"
                      >
                        Convert to Booking
                      </button>
                    )}
                  </div>
                </div>

                {isRevising && (
                  <div className={`${ui.subCard} rounded-lg p-3 space-y-2`}>
                    <label htmlFor={`rev-${q.id}`} className={ui.label}>Revision Remarks *</label>
                    <textarea
                      id={`rev-${q.id}`}
                      rows={2}
                      placeholder="Specify requested changes to hotels, dates, inclusions, or pricing..."
                      value={reviseComments}
                      onChange={(e) => setReviseComments(e.target.value)}
                      className={ui.input}
                    />
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setReviseId(null)} className={`px-3 py-1.5 rounded-lg text-xs border ${ui.divider}`}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={reviseComments.trim().length < 3 || reviseMut.isPending}
                        onClick={async () => {
                          try {
                            await reviseMut.mutateAsync({ id: q.id, comments: reviseComments.trim() });
                            addToast('Revision request sent to sales team', 'info');
                            setReviseId(null);
                          } catch (err) {
                            addToast(err instanceof Error ? err.message : 'Failed to request revision', 'error');
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium disabled:opacity-50 cursor-pointer"
                      >
                        Submit Revision Request
                      </button>
                    </div>
                  </div>
                )}

                {isExpanded && (
                  <div className={`${ui.subCard} rounded-lg p-3 space-y-2 text-xs`}>
                    {q.terms && (
                      <div>
                        <span className={ui.muted}>Terms: </span>
                        <span>{q.terms}</span>
                      </div>
                    )}
                    {(q.items || []).length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        <div className={`font-semibold ${ui.muted}`}>Included Services</div>
                        {q.items!.map((it) => (
                          <div key={it.id} className={`flex justify-between py-1 border-b last:border-0 ${ui.divider}`}>
                            <span>
                              <span className="uppercase font-mono text-[10px] mr-2 px-1.5 py-0.5 rounded bg-slate-500/15">{it.service_type}</span>
                              {it.description} (×{it.qty})
                            </span>
                            <MoneyText value={it.total} className="font-semibold" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function B2bBookingsPage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bBookingsQuery();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
        <p className={`text-sm ${ui.muted}`}>Monitor confirmed bookings, operations status, and payment balances.</p>
      </div>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading bookings...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState
            title="No bookings yet"
            description="Accept a quotation and click Convert to Booking to create your first B2B booking."
          />
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((b) => {
            const isExpanded = expandedId === b.id;
            return (
              <div key={b.id} className={`${ui.card} rounded-xl p-4 space-y-3`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-sm font-semibold">{b.booking_no}</div>
                    <div className={`text-xs mt-0.5 ${ui.muted}`}>
                      Booked: {formatDate(b.booking_date)}
                      {b.travel_start ? ` · Travel: ${formatDate(b.travel_start)} – ${formatDate(b.travel_end)}` : ''}
                    </div>
                    <div className={`text-xs mt-1 ${ui.muted}`}>
                      Total: <MoneyText value={b.total} /> · Balance:{' '}
                      <strong className="text-amber-400"><MoneyText value={b.balance} /></strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={b.financial_status} />
                    <StatusBadge status={b.operations_status} />
                    {(b.services || []).length > 0 && (
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : b.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs border ${ui.divider} inline-flex items-center gap-1 cursor-pointer`}
                      >
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        Services
                      </button>
                    )}
                  </div>
                </div>

                {isExpanded && b.services && (
                  <div className={`${ui.subCard} rounded-lg p-3 space-y-1.5 text-xs`}>
                    {b.services.map((s) => (
                      <div key={s.id} className={`flex justify-between py-1 border-b last:border-0 ${ui.divider}`}>
                        <span>
                          <span className="uppercase font-mono text-[10px] mr-2 px-1.5 py-0.5 rounded bg-slate-500/15">{s.service_type}</span>
                          {s.description}
                        </span>
                        <MoneyText value={s.selling_value} className="font-semibold" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function B2bInvoicesPage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bInvoicesQuery();
  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">GST Invoices</h1>
        <p className={`text-sm ${ui.muted}`}>Posted tax invoices and payment due dates for your agency.</p>
      </div>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading invoices...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState title="No invoices issued" description="Posted tax invoices for your bookings will appear here." />
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((inv) => (
            <div key={inv.id} className={`${ui.card} rounded-xl p-4 flex flex-wrap items-center justify-between gap-3`}>
              <div>
                <div className="font-mono text-sm font-semibold">{inv.invoice_no}</div>
                <div className={`text-xs mt-0.5 ${ui.muted}`}>
                  Invoice Date: {formatDate(inv.invoice_date)}
                  {inv.due_date ? ` · Due: ${formatDate(inv.due_date)}` : ''}
                  {inv.place_of_supply ? ` · POS: ${inv.place_of_supply}` : ''}
                </div>
                <div className={`text-xs mt-1 ${ui.muted}`}>
                  Taxable: <MoneyText value={inv.taxable_total} /> · GST: <MoneyText value={inv.tax_total} />
                </div>
              </div>
              <div className="text-right space-y-1">
                <div className="text-sm font-bold"><MoneyText value={inv.grand_total} /></div>
                <StatusBadge status={inv.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function B2bPaymentsPage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bPaymentsQuery();
  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments & Receipts</h1>
        <p className={`text-sm ${ui.muted}`}>All recorded advance and settlement receipts for your account.</p>
      </div>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading payments...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState title="No payments recorded" description="Receipts posted against your agency bookings and invoices will appear here." />
        </div>
      ) : (
        <div className={`${ui.card} rounded-xl p-4 space-y-2.5`}>
          {rows.map((p) => (
            <div key={p.id} className={`${ui.subCard} rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-sm`}>
              <div>
                <span className="font-mono text-xs font-semibold mr-2">{p.receipt_no}</span>
                <span className={ui.muted}>{formatDate(p.receipt_date)} · {p.mode.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={p.status} />
                <MoneyText value={p.amount} className="font-semibold text-emerald-400" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function B2bLedgerPage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bLedgerQuery();
  const l = data?.data;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Agent Ledger & Ageing</h1>
        <p className={`text-sm ${ui.muted}`}>Real-time outstanding exposure, ageing buckets, and transaction history.</p>
      </div>

      {isLoading && <div className={`text-sm ${ui.muted}`}>Loading ledger...</div>}

      {l && (
        <>
          <div className={`${ui.card} rounded-xl p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className={`text-sm ${ui.muted}`}>
                Partner Code: <span className="font-mono font-semibold text-blue-400">{l.agent_code}</span>
              </div>
              <div className="text-base font-semibold">
                Closing Balance: <MoneyText value={l.closing_balance} className="text-amber-400 font-bold" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {Object.entries(l.ageing).map(([k, v]) => (
                <div key={k} className={`${ui.subCard} p-3 rounded-lg flex items-center justify-between`}>
                  <span className={ui.muted}>{k} days</span>
                  <MoneyText value={v} className="font-semibold text-sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className={`${ui.card} rounded-xl p-4 space-y-3`}>
              <h2 className="font-semibold text-sm">Posted Invoices</h2>
              {l.invoices.length === 0 ? (
                <EmptyState title="No posted invoices" description="Invoices debited to your ledger will appear here." />
              ) : (
                <div className="space-y-2">
                  {l.invoices.map((inv) => (
                    <div key={inv.id} className={`${ui.subCard} rounded-lg p-3 flex items-center justify-between text-xs`}>
                      <div>
                        <div className="font-mono font-semibold">{inv.invoice_no}</div>
                        <div className={ui.muted}>{formatDate(inv.invoice_date)}</div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-semibold"><MoneyText value={inv.grand_total} /></div>
                        <StatusBadge status={inv.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`${ui.card} rounded-xl p-4 space-y-3`}>
              <h2 className="font-semibold text-sm">Receipts Credited</h2>
              {l.receipts.length === 0 ? (
                <EmptyState title="No receipts credited" description="Payments received from your agency will appear here." />
              ) : (
                <div className="space-y-2">
                  {l.receipts.map((rcp) => (
                    <div key={rcp.id} className={`${ui.subCard} rounded-lg p-3 flex items-center justify-between text-xs`}>
                      <div>
                        <div className="font-mono font-semibold">{rcp.receipt_no}</div>
                        <div className={ui.muted}>{formatDate(rcp.receipt_date)}</div>
                      </div>
                      <MoneyText value={rcp.amount} className="font-semibold text-emerald-400" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function B2bDocumentsPage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bDocumentsQuery();
  const rows = data?.data || [];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Documents & Vouchers</h1>
        <p className={`text-sm ${ui.muted}`}>Download verified KYC documents and issued booking vouchers (time-limited signed links).</p>
      </div>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading documents...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState title="No documents available" description="KYC files and booking vouchers issued for your agency will appear here." />
        </div>
      ) : (
        <div className={`${ui.card} rounded-xl p-4 space-y-2.5`}>
          {rows.map((d) => (
            <div key={d.id} className={`${ui.subCard} rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-sm`}>
              <div>
                <div className="font-medium">{d.name}</div>
                <div className={`text-xs uppercase font-mono ${ui.muted}`}>{d.category}</div>
              </div>
              <a
                href={d.download_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5" /> Download (5m link)
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function B2bSupportPage() {
  const ui = useThemeClasses();
  const { addToast } = useAuthStore();
  const { data, isLoading } = useB2bTicketsQuery();
  const createMut = useCreateB2bTicketMutation();
  const replyMut = useReplyB2bTicketMutation();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('booking');
  const [message, setMessage] = useState('');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const rows = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Partner Support</h1>
        <p className={`text-sm ${ui.muted}`}>Raise booking, billing, or document tickets directly with our B2B desk.</p>
      </div>

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await createMut.mutateAsync({ subject: subject.trim(), category, message: message.trim() });
            addToast('Support ticket created', 'success');
            setSubject('');
            setMessage('');
          } catch (err) {
            addToast(err instanceof Error ? err.message : 'Failed to create ticket', 'error');
          }
        }}
        className={`${ui.card} rounded-xl p-5 space-y-3`}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label htmlFor="tkt-subject" className={ui.label}>Subject *</label>
            <input id="tkt-subject" placeholder="Brief summary of your request" value={subject} onChange={(e) => setSubject(e.target.value)} className={ui.input} required />
          </div>
          <div>
            <label htmlFor="tkt-cat" className={ui.label}>Category *</label>
            <select id="tkt-cat" value={category} onChange={(e) => setCategory(e.target.value)} className={ui.input}>
              <option value="booking">Booking</option>
              <option value="billing">Billing / Ledger</option>
              <option value="document">Documents / Vouchers</option>
              <option value="technical">Portal Technical</option>
              <option value="general">General</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="tkt-msg" className={ui.label}>Message *</label>
          <textarea id="tkt-msg" rows={3} placeholder="Describe your issue or booking reference..." value={message} onChange={(e) => setMessage(e.target.value)} className={ui.input} required />
        </div>
        <button
          type="submit"
          disabled={createMut.isPending}
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium cursor-pointer"
        >
          {createMut.isPending ? 'Creating...' : 'Create Support Ticket'}
        </button>
      </form>

      {isLoading ? (
        <div className={`text-sm ${ui.muted}`}>Loading tickets...</div>
      ) : rows.length === 0 ? (
        <div className={`${ui.card} rounded-xl`}>
          <EmptyState title="No support tickets" description="You have not raised any support tickets yet." />
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((t) => (
            <div key={t.id} className={`${ui.card} rounded-xl p-4 space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 mr-2">{t.ticket_no}</span>
                  <span className="font-semibold text-sm">{t.subject}</span>
                  <span className={`ml-2 text-xs uppercase ${ui.muted}`}>({t.category})</span>
                </div>
                <StatusBadge status={t.status} />
              </div>

              {(t.messages || []).length > 0 && (
                <div className="space-y-2">
                  {t.messages.map((m) => (
                    <div key={m.id} className={`${ui.subCard} rounded-lg p-2.5 text-xs`}>
                      <div className={`font-semibold uppercase text-[10px] mb-0.5 ${m.sender_type === 'agent' ? 'text-blue-400' : 'text-emerald-400'}`}>
                        {m.sender_type === 'agent' ? 'You' : 'Support Desk'}
                      </div>
                      <div>{m.body}</div>
                    </div>
                  ))}
                </div>
              )}

              {t.status !== 'closed' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const body = (replyText[t.id] || '').trim();
                    if (!body) return;
                    try {
                      await replyMut.mutateAsync({ id: t.id, body });
                      setReplyText((prev) => ({ ...prev, [t.id]: '' }));
                      addToast('Reply sent', 'success');
                    } catch (err) {
                      addToast(err instanceof Error ? err.message : 'Reply failed', 'error');
                    }
                  }}
                  className="flex gap-2"
                >
                  <input
                    placeholder="Write a reply..."
                    value={replyText[t.id] || ''}
                    onChange={(e) => setReplyText((prev) => ({ ...prev, [t.id]: e.target.value }))}
                    className={ui.input}
                  />
                  <button
                    type="submit"
                    disabled={replyMut.isPending}
                    className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" /> Reply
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

export function B2bProfilePage() {
  const ui = useThemeClasses();
  const { data, isLoading } = useB2bProfileQuery();
  const profile = data?.data;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Agency Profile & Rate Card</h1>
        <p className={`text-sm ${ui.muted}`}>Your registered organisation details, credit terms, and active B2B rate rules.</p>
      </div>

      {isLoading && <div className={`text-sm ${ui.muted}`}>Loading agency profile...</div>}

      {profile && (
        <>
          <div className={`${ui.card} rounded-xl p-5 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="font-bold text-lg">{profile.agent.trading_name}</div>
                  <div className={`text-xs ${ui.muted}`}>{profile.agent.legal_name} · {profile.agent.agent_code}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={profile.agent.kyc_status} />
                <StatusBadge status={profile.agent.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <div className={`${ui.subCard} p-3 rounded-lg`}>
                <div className={ui.muted}>Primary Contact</div>
                <div className="font-medium mt-0.5">{profile.agent.contact_name}</div>
                <div className={ui.muted}>{profile.agent.mobile} · {profile.agent.email}</div>
              </div>
              <div className={`${ui.subCard} p-3 rounded-lg`}>
                <div className={ui.muted}>Tax Registration</div>
                <div className="font-mono mt-0.5">GSTIN: {profile.agent.gstin || 'Unregistered'}</div>
                <div className="font-mono">PAN: {profile.agent.pan || '—'}</div>
              </div>
              <div className={`${ui.subCard} p-3 rounded-lg`}>
                <div className={ui.muted}>Commercial Terms</div>
                <div className="font-semibold mt-0.5">Credit Limit: <MoneyText value={profile.agent.credit_limit} /></div>
                <div className={ui.muted}>Credit Days: {profile.agent.credit_days} days · Category: {profile.agent.category || 'Standard'}</div>
              </div>
            </div>
          </div>

          <div className={`${ui.card} rounded-xl p-5 space-y-3`}>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <h2 className="font-semibold text-sm">Active Partner Rate Cards</h2>
            </div>
            {profile.rates.length === 0 ? (
              <EmptyState title="No custom rate rules" description="Standard B2B net rates apply to your account." />
            ) : (
              <div className="space-y-2">
                {profile.rates.map((r) => (
                  <div key={r.id} className={`${ui.subCard} rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-xs`}>
                    <span className="font-medium">{r.rule}</span>
                    <span className={ui.muted}>
                      Effective: {formatDate(r.effective_from)} – {r.effective_to ? formatDate(r.effective_to) : 'Open-ended'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
