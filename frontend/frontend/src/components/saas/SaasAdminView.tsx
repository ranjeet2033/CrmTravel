import React, { useEffect, useState } from 'react';
import { Crown, Building2, CreditCard, Receipt, Plus, Trash2, Save, Loader2, Check, Gift, Pencil } from 'lucide-react';
import {
  useAdminGatewaysQuery,
  useAdminPaymentsQuery,
  useAdminPlansQuery,
  useAdminTenantsQuery,
  useCreatePlanMutation,
  useDeletePlanMutation,
  useUpdateGatewaysMutation,
  useUpdatePlanMutation,
  useUpdateTenantMutation,
} from '../../api/useSaasApi';
import { useAuthStore } from '../../store/authStore';

type TabKey = 'plans' | 'tenants' | 'gateways' | 'payments';

const ALL_MODULES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'leads', label: 'Queries & Leads' },
  { key: 'online_leads', label: 'Online Lead Capture (Google/FB/JD)' },
  { key: 'customers', label: 'Customers & Travellers' },
  { key: 'packages', label: 'Packages & Itineraries' },
  { key: 'quotations', label: 'Quotations' },
  { key: 'bookings', label: 'Bookings' },
  { key: 'operations', label: 'Operations' },
  { key: 'agents', label: 'B2B Agents' },
  { key: 'vendors', label: 'Vendors & Supply Masters' },
  { key: 'accounting', label: 'Accounting' },
  { key: 'gst', label: 'GST & Invoicing' },
  { key: 'settlement', label: 'Settlement & Recon' },
  { key: 'communication', label: 'Communication (Email/WA/SMS)' },
  { key: 'marketing', label: 'Marketing Suite' },
  { key: 'website', label: 'Website & CMS' },
  { key: 'support_tickets', label: 'Support Queue' },
  { key: 'hr', label: 'HR & Attendance' },
  { key: 'reports', label: 'Reports & Analytics' },
  { key: 'b2b_portal', label: 'B2B Agent Portal' },
  { key: 'b2c_portal', label: 'B2C Guest Portal' },
  { key: 'users_roles', label: 'Users, Roles & Audit' },
];

export default function SaasAdminView() {
  const { user, theme, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<TabKey>('plans');

  const plansQuery = useAdminPlansQuery();
  const tenantsQuery = useAdminTenantsQuery();
  const gatewaysQuery = useAdminGatewaysQuery();
  const paymentsQuery = useAdminPaymentsQuery();

  const createPlanMut = useCreatePlanMutation();
  const updatePlanMut = useUpdatePlanMutation();
  const deletePlanMut = useDeletePlanMutation();
  const updateTenantMut = useUpdateTenantMutation();
  const updateGatewaysMut = useUpdateGatewaysMutation();

  // New / Edit Plan Form
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planName, setPlanName] = useState('');
  const [planDesc, setPlanDesc] = useState('');
  const [priceMonthly, setPriceMonthly] = useState('999');
  const [priceYearly, setPriceYearly] = useState('9990');
  const [trialDays, setTrialDays] = useState('7');
  const [maxUsers, setMaxUsers] = useState('5');
  const [maxLeads, setMaxLeads] = useState('500');
  const [selectedModules, setSelectedModules] = useState<string[]>(['leads', 'customers', 'packages', 'quotations', 'bookings']);

  // Gateway Form
  const [rzEnabled, setRzEnabled] = useState(false);
  const [rzMode, setRzMode] = useState<'test' | 'live'>('test');
  const [rzKeyId, setRzKeyId] = useState('');
  const [rzKeySecret, setRzKeySecret] = useState('');
  const [rzWebhookSecret, setRzWebhookSecret] = useState('');

  const [cfEnabled, setCfEnabled] = useState(false);
  const [cfMode, setCfMode] = useState<'sandbox' | 'production'>('sandbox');
  const [cfAppId, setCfAppId] = useState('');
  const [cfSecretKey, setCfSecretKey] = useState('');

  // Grant Trial / Assign Plan State
  const [grantTenantId, setGrantTenantId] = useState<string | null>(null);
  const [grantTenantName, setGrantTenantName] = useState('');
  const [grantPlanId, setGrantPlanId] = useState('');
  const [grantMode, setGrantMode] = useState<'trial' | 'active'>('trial');
  const [grantDays, setGrantDays] = useState('14');

  useEffect(() => {
    const g = gatewaysQuery.data?.data;
    if (!g) return;
    setRzEnabled(g.razorpay.enabled);
    setRzMode(g.razorpay.mode);
    setRzKeyId(g.razorpay.key_id);
    setCfEnabled(g.cashfree.enabled);
    setCfMode(g.cashfree.mode);
    setCfAppId(g.cashfree.app_id);
  }, [gatewaysQuery.data]);

  if (!user?.is_platform_admin) {
    return (
      <div className="py-20 text-center text-sm text-rose-400">
        Platform Super Admin access required.
      </div>
    );
  }

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark
    ? 'w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs'
    : 'w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs';
  const labelClass = `block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`;
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) => (prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]));
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: planName.trim(),
      description: planDesc.trim() || null,
      price_monthly: Number(priceMonthly) || 0,
      price_yearly: Number(priceYearly) || 0,
      trial_days: Number(trialDays) || 7,
      max_users: Number(maxUsers) || 0,
      max_leads_per_month: Number(maxLeads) || 0,
      modules: selectedModules,
    };
    try {
      if (editingPlanId) {
        await updatePlanMut.mutateAsync({ id: editingPlanId, payload });
        addToast('Subscription plan updated.', 'success');
      } else {
        await createPlanMut.mutateAsync(payload);
        addToast('Subscription plan created.', 'success');
      }
      setPlanName('');
      setPlanDesc('');
      setEditingPlanId(null);
      setShowPlanForm(false);
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save plan', 'error');
    }
  };

  const handleSaveGateways = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateGatewaysMut.mutateAsync({
        razorpay: {
          enabled: rzEnabled,
          mode: rzMode,
          key_id: rzKeyId.trim() || undefined,
          key_secret: rzKeySecret.trim() || undefined,
          webhook_secret: rzWebhookSecret.trim() || undefined,
        },
        cashfree: {
          enabled: cfEnabled,
          mode: cfMode,
          app_id: cfAppId.trim() || undefined,
          secret_key: cfSecretKey.trim() || undefined,
        },
      });
      setRzKeySecret('');
      setRzWebhookSecret('');
      setCfSecretKey('');
      addToast('SaaS Payment Gateway credentials saved.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save gateway settings', 'error');
    }
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'plans', label: 'Subscription Plans', icon: Crown },
    { key: 'tenants', label: 'Businesses / Tenants', icon: Building2 },
    { key: 'gateways', label: 'Razorpay & Cashfree', icon: CreditCard },
    { key: 'payments', label: 'SaaS Payments', icon: Receipt },
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
          <Crown className="h-6 w-6 text-amber-500" />
          Super Admin SaaS Console
        </h1>
        <p className={`text-xs mt-1 ${mutedText}`}>
          Create rental plans (Basic, Standard, Premium), manage travel agency tenants, and configure Razorpay & Cashfree payment gateways.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 border transition cursor-pointer ${
                active
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ==================== PLANS TAB ==================== */}
      {tab === 'plans' && (
        <div className="space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold">Subscription Plans</h2>
            <button
              type="button"
              onClick={() => {
                setEditingPlanId(null);
                setPlanName('');
                setPlanDesc('');
                setPriceMonthly('999');
                setPriceYearly('9990');
                setTrialDays('7');
                setMaxUsers('5');
                setMaxLeads('500');
                setSelectedModules(['dashboard', 'leads', 'customers', 'packages', 'quotations', 'bookings']);
                setShowPlanForm(!showPlanForm);
              }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="h-3.5 w-3.5" />
              Create New Plan
            </button>
          </div>

          {showPlanForm && (
            <form onSubmit={handleSavePlan} className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <h3 className="text-sm font-bold">{editingPlanId ? `Edit Plan: ${planName}` : 'Create New Plan'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Plan Name * (e.g. Basic, Standard, Premium)</label>
                  <input required value={planName} onChange={(e) => setPlanName(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Monthly Price (INR) *</label>
                  <input type="number" required value={priceMonthly} onChange={(e) => setPriceMonthly(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Yearly Price (INR) *</label>
                  <input type="number" required value={priceYearly} onChange={(e) => setPriceYearly(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Free Trial Days</label>
                  <input type="number" value={trialDays} onChange={(e) => setTrialDays(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Max Users (0 = Unlimited)</label>
                  <input type="number" value={maxUsers} onChange={(e) => setMaxUsers(e.target.value)} className={inputBg} />
                </div>
                <div>
                  <label className={labelClass}>Max Leads/Month (0 = Unlimited)</label>
                  <input type="number" value={maxLeads} onChange={(e) => setMaxLeads(e.target.value)} className={inputBg} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Description</label>
                <input value={planDesc} onChange={(e) => setPlanDesc(e.target.value)} className={inputBg} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={labelClass}>Included CRM Modules ({selectedModules.length} / {ALL_MODULES.length} selected)</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedModules(ALL_MODULES.map((m) => m.key))}
                      className="text-[11px] text-blue-500 hover:underline font-medium cursor-pointer"
                    >
                      Select All
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedModules([])}
                      className="text-[11px] text-slate-500 hover:underline font-medium cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {ALL_MODULES.map((m) => {
                    const checked = selectedModules.includes(m.key);
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => toggleModule(m.key)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs border flex items-center gap-1.5 cursor-pointer ${
                          checked
                            ? isDark
                              ? 'bg-blue-600/25 border-blue-500 text-blue-300 font-medium'
                              : 'bg-blue-50 border-blue-600 text-blue-700 font-semibold'
                            : isDark
                            ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                            : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {checked && <Check className="h-3 w-3" />}
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPlanForm(false)}
                  className={`px-4 py-2 rounded-xl border text-xs font-medium ${
                    isDark ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createPlanMut.isPending || updatePlanMut.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  {editingPlanId ? 'Update Plan' : 'Save Plan'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(plansQuery.data?.data ?? []).map((p) => (
              <div key={p.id} className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-base font-bold">{p.name}</h3>
                    <p className={`text-xs ${mutedText}`}>{p.description || '—'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPlanId(p.id);
                        setPlanName(p.name);
                        setPlanDesc(p.description || '');
                        setPriceMonthly(String(p.price_monthly));
                        setPriceYearly(String(p.price_yearly));
                        setTrialDays(String(p.trial_days));
                        setMaxUsers(String(p.max_users));
                        setMaxLeads(String(p.max_leads_per_month));
                        setSelectedModules(p.modules ?? []);
                        setShowPlanForm(true);
                      }}
                      className="p-1.5 text-blue-500 hover:bg-blue-500/10 rounded-lg"
                      title="Edit Plan"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deletePlanMut.mutate(p.id)}
                      className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg"
                      title="Delete Plan"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <div className={`text-xl font-bold ${isDark ? 'text-blue-400' : 'text-blue-700'}`}>
                  ₹{Number(p.price_monthly).toLocaleString('en-IN')}{' '}
                  <span className={`text-xs font-normal ${mutedText}`}>/ mo (₹{Number(p.price_yearly).toLocaleString('en-IN')}/yr)</span>
                </div>
                <div className={`text-xs ${mutedText}`}>
                  Trial: {p.trial_days} days • Users: {p.max_users === 0 ? 'Unlimited' : p.max_users} • Leads/mo:{' '}
                  {p.max_leads_per_month === 0 ? 'Unlimited' : p.max_leads_per_month}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(p.modules ?? []).map((m) => (
                    <span
                      key={m}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                        isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200'
                          : 'bg-slate-100 border-slate-300 text-slate-800'
                      }`}
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== TENANTS TAB ==================== */}
      {tab === 'tenants' && (
        <div className="space-y-4">
          {grantTenantId && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateTenantMut.mutateAsync({
                    id: grantTenantId,
                    payload: {
                      assign_plan_id: grantPlanId,
                      grant_mode: grantMode,
                      extend_days: Number(grantDays) || 7,
                    },
                  });
                  addToast(
                    `${grantMode === 'trial' ? 'Free Trial' : 'Paid Plan'} granted to ${grantTenantName} for ${grantDays} days.`,
                    'success'
                  );
                  setGrantTenantId(null);
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Failed to assign plan', 'error');
                }
              }}
              className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <Gift className="h-4 w-4 text-blue-500" />
                  Grant Free Trial / Assign Plan: {grantTenantName}
                </h3>
                <button type="button" onClick={() => setGrantTenantId(null)} className="text-xs underline">
                  Cancel
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelClass}>Plan</label>
                  <select required value={grantPlanId} onChange={(e) => setGrantPlanId(e.target.value)} className={inputBg}>
                    {(plansQuery.data?.data ?? []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (₹{Number(p.price_monthly).toLocaleString('en-IN')}/mo)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Type</label>
                  <select value={grantMode} onChange={(e) => setGrantMode(e.target.value as 'trial' | 'active')} className={inputBg}>
                    <option value="trial">Free Trial</option>
                    <option value="active">Paid / Active Plan</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Duration (Days)</label>
                  <input
                    type="number"
                    min={1}
                    max={3650}
                    required
                    value={grantDays}
                    onChange={(e) => setGrantDays(e.target.value)}
                    className={inputBg}
                  />
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={updateTenantMut.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                >
                  Apply {grantMode === 'trial' ? 'Free Trial' : 'Plan'}
                </button>
              </div>
            </form>
          )}

          <div className={`rounded-2xl border p-5 ${cardBg}`}>
            <h2 className="text-sm font-bold mb-4">Registered Businesses (Tenants)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                    <th className="py-2 pr-3">Business Name</th>
                    <th className="py-2 pr-3">Plan</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Valid Until</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {(tenantsQuery.data?.data ?? []).map((t) => (
                    <tr key={t.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{t.trade_name || t.legal_name}</td>
                      <td className="py-2.5 pr-3">{t.current_plan}</td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            t.subscription_status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : t.subscription_status === 'trial'
                              ? 'bg-blue-500/15 text-blue-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {t.subscription_status}
                        </span>
                      </td>
                      <td className={`py-2.5 pr-3 ${mutedText}`}>
                        {t.ends_at ? new Date(t.ends_at).toLocaleDateString() : t.trial_ends_at ? new Date(t.trial_ends_at).toLocaleDateString() : '—'}
                      </td>
                      <td className="py-2.5 text-right flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setGrantTenantId(t.id);
                            setGrantTenantName(t.trade_name || t.legal_name);
                            setGrantPlanId(t.plan_id || plansQuery.data?.data?.[0]?.id || '');
                            setGrantMode('trial');
                            setGrantDays('14');
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                            isDark ? 'bg-blue-500/15 text-blue-400' : 'bg-blue-100 text-blue-700'
                          }`}
                        >
                          Grant Trial / Plan
                        </button>
                        {t.subscription_status !== 'suspended' ? (
                          <button
                            type="button"
                            onClick={() => updateTenantMut.mutate({ id: t.id, payload: { subscription_status: 'suspended', is_active: false } })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                              isDark ? 'bg-rose-500/15 text-rose-400' : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            Suspend
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateTenantMut.mutate({ id: t.id, payload: { subscription_status: 'active', is_active: true } })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${
                              isDark ? 'bg-emerald-500/15 text-emerald-400' : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            Activate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================== GATEWAYS TAB ==================== */}
      {tab === 'gateways' && (
        <form onSubmit={handleSaveGateways} className="space-y-5">
          <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Razorpay Gateway</h2>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={rzEnabled} onChange={(e) => setRzEnabled(e.target.checked)} />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Mode</label>
                <select value={rzMode} onChange={(e) => setRzMode(e.target.value as 'test' | 'live')} className={inputBg}>
                  <option value="test">Test Mode</option>
                  <option value="live">Live Mode</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Key ID</label>
                <input value={rzKeyId} onChange={(e) => setRzKeyId(e.target.value)} placeholder="rzp_test_..." className={inputBg} />
              </div>
              <div>
                <label className={labelClass}>
                  Key Secret {gatewaysQuery.data?.data.razorpay.has_key_secret ? '(Configured)' : ''}
                </label>
                <input type="password" value={rzKeySecret} onChange={(e) => setRzKeySecret(e.target.value)} className={inputBg} />
              </div>
              <div>
                <label className={labelClass}>
                  Webhook Secret {gatewaysQuery.data?.data.razorpay.has_webhook_secret ? '(Configured)' : ''}
                </label>
                <input type="password" value={rzWebhookSecret} onChange={(e) => setRzWebhookSecret(e.target.value)} className={inputBg} />
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold">Cashfree Payment Gateway</h2>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input type="checkbox" checked={cfEnabled} onChange={(e) => setCfEnabled(e.target.checked)} />
                Enabled
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Environment</label>
                <select value={cfMode} onChange={(e) => setCfMode(e.target.value as 'sandbox' | 'production')} className={inputBg}>
                  <option value="sandbox">Sandbox</option>
                  <option value="production">Production</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>App ID</label>
                <input value={cfAppId} onChange={(e) => setCfAppId(e.target.value)} className={inputBg} />
              </div>
              <div>
                <label className={labelClass}>
                  Secret Key {gatewaysQuery.data?.data.cashfree.has_secret_key ? '(Configured)' : ''}
                </label>
                <input type="password" value={cfSecretKey} onChange={(e) => setCfSecretKey(e.target.value)} className={inputBg} />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updateGatewaysMut.isPending}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2"
            >
              {updateGatewaysMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Gateway Settings
            </button>
          </div>
        </form>
      )}

      {/* ==================== PAYMENTS TAB ==================== */}
      {tab === 'payments' && (
        <div className={`rounded-2xl border p-5 ${cardBg}`}>
          <h2 className="text-sm font-bold mb-4">SaaS Subscription Payments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                  <th className="py-2 pr-3">Business</th>
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Gateway</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Order / Payment ID</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {(paymentsQuery.data?.data ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={6} className={`py-6 text-center ${mutedText}`}>
                      No subscription payments yet.
                    </td>
                  </tr>
                ) : (
                  (paymentsQuery.data?.data ?? []).map((pay) => (
                    <tr key={pay.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                      <td className="py-2.5 pr-3 font-medium">{pay.company?.trade_name || pay.company?.legal_name || '—'}</td>
                      <td className="py-2.5 pr-3">{pay.plan?.name || '—'} ({pay.billing_cycle})</td>
                      <td className="py-2.5 pr-3 uppercase">{pay.gateway}</td>
                      <td className="py-2.5 pr-3">₹{Number(pay.amount).toLocaleString('en-IN')}</td>
                      <td className="py-2.5 pr-3 font-mono text-[11px]">{pay.payment_id || pay.order_id || '—'}</td>
                      <td className="py-2.5">{pay.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
