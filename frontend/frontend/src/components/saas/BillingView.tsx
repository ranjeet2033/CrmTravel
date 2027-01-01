import React, { useState } from 'react';
import { CreditCard, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import {
  SubscriptionPlanRecord,
  useBillingOverviewQuery,
  useCreateCheckoutMutation,
  usePublicPlansQuery,
  useVerifyCashfreeMutation,
  useVerifyRazorpayMutation,
} from '../../api/useSaasApi';
import { useAuthStore } from '../../store/authStore';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
    Cashfree?: (options: { mode: 'sandbox' | 'production' }) => {
      checkout: (options: { paymentSessionId: string; redirectTarget?: '_modal' | '_self' }) => Promise<{ error?: { message?: string }; paymentDetails?: unknown }>;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function loadCashfreeScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Cashfree) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function BillingView() {
  const { theme, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const { data: overviewRes, isLoading } = useBillingOverviewQuery();
  const { data: plansRes, isLoading: plansLoading } = usePublicPlansQuery();

  const checkoutMut = useCreateCheckoutMutation();
  const verifyRzMut = useVerifyRazorpayMutation();
  const verifyCfMut = useVerifyCashfreeMutation();

  const overview = overviewRes?.data;
  const plans = plansRes?.data ?? [];

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const handlePay = async (plan: SubscriptionPlanRecord, gateway: 'razorpay' | 'cashfree') => {
    if (checkoutMut.isPending) return;
    try {
      const res = await checkoutMut.mutateAsync({
        plan_id: plan.id,
        billing_cycle: cycle,
        gateway,
      });
      const order = res.data;

      if (gateway === 'razorpay') {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          addToast('Unable to load Razorpay Checkout SDK.', 'error');
          return;
        }
        const rz = new window.Razorpay({
          key: order.key_id,
          amount: order.amount_paise,
          currency: order.currency,
          name: 'JUST Tours CRM',
          description: `${order.plan_name} (${cycle})`,
          order_id: order.order_id,
          handler: async (resp: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              await verifyRzMut.mutateAsync(resp);
              addToast(`Subscribed to ${order.plan_name} via Razorpay!`, 'success');
            } catch (err) {
              addToast(err instanceof Error ? err.message : 'Payment verification failed', 'error');
            }
          },
        });
        rz.open();
      } else {
        const sessionId = order.payment_session_id || '';
        if (sessionId && !sessionId.startsWith('session_mock_')) {
          const loaded = await loadCashfreeScript();
          if (loaded && window.Cashfree) {
            const cashfree = window.Cashfree({
              mode: order.mode === 'production' ? 'production' : 'sandbox',
            });
            const cfResult = await cashfree.checkout({
              paymentSessionId: sessionId,
              redirectTarget: '_modal',
            });
            if (cfResult?.error?.message) {
              addToast(cfResult.error.message, 'error');
              return;
            }
            if (cfResult?.paymentDetails && order.order_id) {
              await verifyCfMut.mutateAsync({ order_id: order.order_id });
              addToast(`Subscribed to ${order.plan_name} via Cashfree!`, 'success');
              return;
            }
          }
        }
        addToast(
          `Cashfree order ${order.order_id} created (Session: ${order.payment_session_id}). Complete payment or verify.`,
          'success'
        );
        if (sessionId.startsWith('session_mock_') && order.order_id) {
          try {
            await verifyCfMut.mutateAsync({ order_id: order.order_id });
          } catch {
            // Verification pending until webhook/payment completion
          }
        }
      }
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Checkout failed', 'error');
    }
  };

  if (isLoading || plansLoading) {
    return <div className={`py-20 text-center text-xs ${mutedText}`}>Loading subscription & billing...</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
          <CreditCard className="h-6 w-6 text-blue-500" />
          My Subscription & Billing
        </h1>
        <p className={`text-xs mt-1 ${mutedText}`}>
          Manage your CRM rental plan, check user/lead limits, and upgrade or renew via Razorpay or Cashfree.
        </p>
      </div>

      {/* Current Plan Summary */}
      {overview && (
        <div className={`rounded-2xl border p-5 grid grid-cols-1 md:grid-cols-3 gap-4 ${cardBg}`}>
          <div>
            <div className={`text-xs ${mutedText}`}>Current Plan</div>
            <div className="text-lg font-bold mt-1 flex items-center gap-2">
              {overview.subscription?.plan?.name || 'No Active Plan'}
              <StatusBadge status={overview.company.subscription_status} />
            </div>
            <div className={`text-xs mt-1 ${mutedText}`}>
              Valid until:{' '}
              {overview.subscription?.ends_at
                ? new Date(overview.subscription.ends_at).toLocaleDateString()
                : overview.company.trial_ends_at
                ? new Date(overview.company.trial_ends_at).toLocaleDateString()
                : '—'}
            </div>
          </div>
          <div>
            <div className={`text-xs ${mutedText}`}>Active Staff Users</div>
            <div className="text-lg font-bold mt-1">
              {overview.usage.users_count} / {overview.usage.max_users === 0 ? 'Unlimited' : overview.usage.max_users}
            </div>
          </div>
          <div>
            <div className={`text-xs ${mutedText}`}>Leads This Month</div>
            <div className="text-lg font-bold mt-1">
              {overview.usage.leads_this_month} /{' '}
              {overview.usage.max_leads_per_month === 0 ? 'Unlimited' : overview.usage.max_leads_per_month}
            </div>
          </div>
        </div>
      )}

      {/* Cycle Toggle */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold">Choose or Upgrade Plan</h2>
        <div className={`inline-flex rounded-[10px] border p-1 gap-1 ${isDark ? 'border-slate-800 bg-slate-900' : 'border-[#EBECE6] bg-white'}`}>
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold cursor-pointer transition-colors ${
              cycle === 'monthly'
                ? 'bg-[#17233F] text-[#D99A2B]'
                : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-[#4B5670] hover:text-[#17233F]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle('yearly')}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold cursor-pointer transition-colors ${
              cycle === 'yearly'
                ? 'bg-[#17233F] text-[#D99A2B]'
                : isDark
                ? 'text-slate-400 hover:text-slate-200'
                : 'text-[#4B5670] hover:text-[#17233F]'
            }`}
          >
            Yearly (Save)
          </button>
        </div>
      </div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((p) => {
          const price = cycle === 'yearly' ? Number(p.price_yearly) : Number(p.price_monthly);
          const isCurrent = overview?.subscription?.plan_id === p.id;
          return (
            <div
              key={p.id}
              className={`rounded-[14px] border p-5 flex flex-col justify-between gap-4 ${cardBg} ${
                isCurrent ? 'border-[#D99A2B] ring-1 ring-[#D99A2B]/35' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold">{p.name}</h3>
                  {isCurrent && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FBF1DD] text-[#B87F1B] border border-[#EFDDAE] dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 font-mono text-[10.5px] font-semibold uppercase">
                      Current
                    </span>
                  )}
                </div>
                <p className={`text-xs ${mutedText}`}>{p.description}</p>
                <div className="text-2xl font-bold">
                  ₹{price.toLocaleString('en-IN')}{' '}
                  <span className={`text-xs font-normal ${mutedText}`}>/ {cycle === 'yearly' ? 'year' : 'month'}</span>
                </div>
                <ul className="space-y-1.5 text-xs">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {p.max_users === 0 ? 'Unlimited Staff Users' : `Up to ${p.max_users} Staff Users`}
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {p.max_leads_per_month === 0 ? 'Unlimited Monthly Leads' : `Up to ${p.max_leads_per_month} Leads/mo`}
                  </li>
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                    {(p.modules ?? []).length} CRM Modules Included
                  </li>
                </ul>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="button"
                  disabled={checkoutMut.isPending}
                  onClick={() => handlePay(p, 'razorpay')}
                  className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center justify-center gap-2"
                >
                  {checkoutMut.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Pay with Razorpay
                </button>
                <button
                  type="button"
                  disabled={checkoutMut.isPending}
                  onClick={() => handlePay(p, 'cashfree')}
                  className={`w-full py-2 rounded-xl border text-xs font-semibold ${
                    isDark
                      ? 'border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10'
                      : 'border-emerald-600 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  Pay with Cashfree
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Payment History */}
      <div className={`rounded-2xl border p-5 ${cardBg}`}>
        <h2 className="text-sm font-bold mb-3">Payment History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                <th className="py-2 pr-3">Plan</th>
                <th className="py-2 pr-3">Gateway</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Order ID</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {(overview?.payments ?? []).length === 0 ? (
                <tr>
                  <td colSpan={5} className={`py-6 text-center ${mutedText}`}>
                    No payments recorded yet.
                  </td>
                </tr>
              ) : (
                (overview?.payments ?? []).map((pay) => (
                  <tr key={pay.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                    <td className="py-2.5 pr-3">{pay.plan?.name || '—'} ({pay.billing_cycle})</td>
                    <td className="py-2.5 pr-3 uppercase">{pay.gateway}</td>
                    <td className="py-2.5 pr-3">₹{Number(pay.amount).toLocaleString('en-IN')}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px]">{pay.order_id || '—'}</td>
                    <td className="py-2.5">{pay.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
