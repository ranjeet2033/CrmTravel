import React, { useEffect, useState } from 'react';
import {
  Globe,
  Copy,
  Check,
  Save,
  RefreshCw,
  Send,
  Sparkles,
  Loader2,
  Activity,
  Users,
} from 'lucide-react';
import {
  useLeadIntegrationsSettingsQuery,
  useLeadWebhookLogsQuery,
  useTestLeadCaptureMutation,
  useUpdateLeadIntegrationsMutation,
} from '../../api/useLeadIntegrationsApi';
import { useAuthStore } from '../../store/authStore';

type TestProvider = 'google_ads' | 'meta' | 'justdial' | 'traveltriangle' | 'indiamart' | 'generic';

function generateRandomSecret(prefix: string): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${prefix}_${hex}`;
}

export default function LeadIntegrationsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const canEdit = can('company', 'edit');

  const { data: settingsRes, isLoading } = useLeadIntegrationsSettingsQuery();
  const updateMut = useUpdateLeadIntegrationsMutation();
  const testMut = useTestLeadCaptureMutation();

  const [logProvider, setLogProvider] = useState('');
  const [logStatus, setLogStatus] = useState('');
  const { data: logsRes, refetch: refetchLogs, isFetching: logsFetching } = useLeadWebhookLogsQuery(
    logProvider || undefined,
    logStatus || undefined,
    1
  );

  const [metaEnabled, setMetaEnabled] = useState(false);
  const [metaVerifyToken, setMetaVerifyToken] = useState('');
  const [metaAppSecret, setMetaAppSecret] = useState('');
  const [metaPageToken, setMetaPageToken] = useState('');

  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [googleKey, setGoogleKey] = useState('');

  const [justdialEnabled, setJustdialEnabled] = useState(false);
  const [justdialKey, setJustdialKey] = useState('');

  const [genericEnabled, setGenericEnabled] = useState(true);
  const [genericSecret, setGenericSecret] = useState('');

  const [assignmentMode, setAssignmentMode] = useState<'unassigned' | 'fixed_user' | 'round_robin'>('unassigned');
  const [autoAssignUserId, setAutoAssignUserId] = useState('');

  const [testProvider, setTestProvider] = useState<TestProvider>('google_ads');
  const [testName, setTestName] = useState('Rahul Sharma');
  const [testMobile, setTestMobile] = useState('9876543210');
  const [testDest, setTestDest] = useState('Goa');

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const cfg = settingsRes?.data?.config;
  const urls = settingsRes?.data?.webhook_urls;
  const assignableUsers = settingsRes?.data?.assignable_users ?? [];

  useEffect(() => {
    if (!cfg) return;
    setMetaEnabled(cfg.meta.enabled);
    setGoogleEnabled(cfg.google_ads.enabled);
    setJustdialEnabled(cfg.justdial.enabled);
    setGenericEnabled(cfg.generic.enabled);
    setAssignmentMode(cfg.assignment_mode);
    setAutoAssignUserId(cfg.auto_assign_user_id ?? '');
  }, [cfg]);

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark
    ? 'w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs disabled:opacity-60'
    : 'w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs disabled:opacity-60';
  const labelClass = `block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`;
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const copyText = (key: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    addToast('Copied to clipboard', 'success');
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    try {
      await updateMut.mutateAsync({
        meta: {
          enabled: metaEnabled,
          verify_token: metaVerifyToken.trim() || undefined,
          app_secret: metaAppSecret.trim() || undefined,
          page_access_token: metaPageToken.trim() || undefined,
        },
        google_ads: {
          enabled: googleEnabled,
          google_key: googleKey.trim() || undefined,
        },
        justdial: {
          enabled: justdialEnabled,
          api_key: justdialKey.trim() || undefined,
        },
        generic: {
          enabled: genericEnabled,
          webhook_secret: genericSecret.trim() || undefined,
        },
        assignment_mode: assignmentMode,
        auto_assign_user_id: assignmentMode === 'fixed_user' && autoAssignUserId ? autoAssignUserId : null,
      });
      setMetaVerifyToken('');
      setMetaAppSecret('');
      setMetaPageToken('');
      setGoogleKey('');
      setJustdialKey('');
      setGenericSecret('');
      addToast('Online lead integration settings saved.', 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to save online lead settings.';
      addToast(msg, 'error');
    }
  };

  const handleTest = async () => {
    if (!canEdit) return;
    try {
      const res = await testMut.mutateAsync({
        provider: testProvider,
        contact_name: testName.trim() || undefined,
        mobile: testMobile.trim() || undefined,
        destination: testDest.trim() || undefined,
      });
      addToast(`Test lead captured: ${res.data.lead_no}`, 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Test lead capture failed.';
      addToast(msg, 'error');
    }
  };

  if (isLoading) {
    return <div className={`py-20 text-center text-xs ${mutedText}`}>Loading online lead integrations...</div>;
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
          <Globe className="h-6 w-6 text-blue-500" />
          Online Lead Capture & Ad Integrations
        </h1>
        <p className={`text-xs mt-1 ${mutedText}`}>
          Connect Google Ads, Facebook & Instagram Lead Ads, Justdial, TravelTriangle, IndiaMART, and landing pages directly to your CRM Leads pipeline.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Auto-Assignment */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <h2 className="text-sm font-bold font-display flex items-center gap-2">
            <Users className="h-4 w-4 text-blue-500" />
            Lead Auto-Assignment Rule
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Assignment Mode</label>
              <select
                value={assignmentMode}
                disabled={!canEdit}
                onChange={(e) => setAssignmentMode(e.target.value as 'unassigned' | 'fixed_user' | 'round_robin')}
                className={inputBg}
              >
                <option value="unassigned">Unassigned (Manual Pick / Manager Assign)</option>
                <option value="round_robin">Round-Robin (Auto-distribute to Active Sales Staff)</option>
                <option value="fixed_user">Fixed Default Owner</option>
              </select>
            </div>
            {assignmentMode === 'fixed_user' && (
              <div>
                <label className={labelClass}>Default Sales Owner</label>
                <select
                  value={autoAssignUserId}
                  disabled={!canEdit}
                  onChange={(e) => setAutoAssignUserId(e.target.value)}
                  className={inputBg}
                >
                  <option value="">Select user...</option>
                  {assignableUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Google Ads */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold font-display">1. Google Ads (Lead Form Extensions)</h2>
              <p className={`text-[11px] ${mutedText}`}>
                Paste the Webhook URL and Google Key into your Google Ads Lead Form Asset delivery settings.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={googleEnabled}
                disabled={!canEdit}
                onChange={(e) => setGoogleEnabled(e.target.checked)}
                className="rounded border-slate-400"
              />
              Enabled
            </label>
          </div>
          {urls && (
            <div>
              <label className={labelClass}>Google Ads Webhook URL</label>
              <div className="flex gap-2">
                <input readOnly value={urls.google_ads} className={`${inputBg} font-mono`} />
                <button
                  type="button"
                  onClick={() => copyText('gads', urls.google_ads)}
                  className="px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40"
                >
                  {copiedKey === 'gads' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </div>
            </div>
          )}
          <div>
            <label className={labelClass}>
              Google Key {cfg?.google_ads.has_google_key ? `(Configured: ${cfg.google_ads.google_key_preview})` : '(Not set)'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={googleKey}
                disabled={!canEdit}
                onChange={(e) => setGoogleKey(e.target.value)}
                placeholder="Enter new Google Key or click Generate"
                className={inputBg}
              />
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => setGoogleKey(generateRandomSecret('gads'))}
                className="px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40 shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Generate
              </button>
            </div>
          </div>
        </div>

        {/* Meta (Facebook & Instagram) */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold font-display">2. Meta (Facebook & Instagram Lead Ads)</h2>
              <p className={`text-[11px] ${mutedText}`}>
                Configure in Meta App Dashboard → Webhooks (Page → leadgen) using the Callback URL and Verify Token.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={metaEnabled}
                disabled={!canEdit}
                onChange={(e) => setMetaEnabled(e.target.checked)}
                className="rounded border-slate-400"
              />
              Enabled
            </label>
          </div>
          {urls && (
            <div>
              <label className={labelClass}>Meta Callback URL (GET verify + POST leadgen)</label>
              <div className="flex gap-2">
                <input readOnly value={urls.meta} className={`${inputBg} font-mono`} />
                <button
                  type="button"
                  onClick={() => copyText('meta', urls.meta)}
                  className="px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40"
                >
                  {copiedKey === 'meta' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>
                Verify Token {cfg?.meta.has_verify_token ? `(${cfg.meta.verify_token_preview})` : ''}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={metaVerifyToken}
                  disabled={!canEdit}
                  onChange={(e) => setMetaVerifyToken(e.target.value)}
                  placeholder="Enter or generate token"
                  className={inputBg}
                />
                <button
                  type="button"
                  disabled={!canEdit}
                  onClick={() => setMetaVerifyToken(generateRandomSecret('meta_verify'))}
                  className="px-2.5 py-2 rounded-xl border border-slate-700 text-xs hover:bg-slate-800/40 shrink-0"
                  title="Generate Verify Token"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                </button>
              </div>
            </div>
            <div>
              <label className={labelClass}>
                App Secret {cfg?.meta.has_app_secret ? '(Configured)' : '(Optional)'}
              </label>
              <input
                type="password"
                value={metaAppSecret}
                disabled={!canEdit}
                onChange={(e) => setMetaAppSecret(e.target.value)}
                placeholder="Meta App Secret for X-Hub-Signature-256"
                className={inputBg}
              />
            </div>
            <div>
              <label className={labelClass}>
                Page Access Token {cfg?.meta.has_page_access_token ? '(Configured)' : ''}
              </label>
              <input
                type="password"
                value={metaPageToken}
                disabled={!canEdit}
                onChange={(e) => setMetaPageToken(e.target.value)}
                placeholder="Long-lived Page Access Token"
                className={inputBg}
              />
            </div>
          </div>
        </div>

        {/* Justdial */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold font-display">3. Justdial Lead Push Webhook</h2>
              <p className={`text-[11px] ${mutedText}`}>
                Share this URL with Justdial Lead API / Vendor integration team (supports GET query params or POST JSON).
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={justdialEnabled}
                disabled={!canEdit}
                onChange={(e) => setJustdialEnabled(e.target.checked)}
                className="rounded border-slate-400"
              />
              Enabled
            </label>
          </div>
          {urls && (
            <div>
              <label className={labelClass}>Justdial Webhook URL</label>
              <div className="flex gap-2">
                <input readOnly value={urls.justdial} className={`${inputBg} font-mono`} />
                <button
                  type="button"
                  onClick={() => copyText('jd', urls.justdial)}
                  className="px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40"
                >
                  {copiedKey === 'jd' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </div>
            </div>
          )}
          <div>
            <label className={labelClass}>
              Justdial API Key {cfg?.justdial.has_api_key ? `(Configured: ${cfg.justdial.api_key_preview})` : '(Optional)'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={justdialKey}
                disabled={!canEdit}
                onChange={(e) => setJustdialKey(e.target.value)}
                placeholder="Enter API key or click Generate"
                className={inputBg}
              />
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => setJustdialKey(generateRandomSecret('jd'))}
                className="px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40 shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Generate
              </button>
            </div>
          </div>
        </div>

        {/* Travel Portals & Generic Inbound */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold font-display">4. Travel Portals & Generic Webhook (TravelTriangle, IndiaMART, Pabbly / Zapier)</h2>
              <p className={`text-[11px] ${mutedText}`}>
                Use these endpoints for TravelTriangle, IndiaMART, Sulekha, WordPress/Elementor forms, or Pabbly/Zapier flows. Send secret in <code className="font-mono">X-Webhook-Secret</code> header.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={genericEnabled}
                disabled={!canEdit}
                onChange={(e) => setGenericEnabled(e.target.checked)}
                className="rounded border-slate-400"
              />
              Enabled
            </label>
          </div>
          {urls && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { key: 'tt', label: 'TravelTriangle URL', url: urls.traveltriangle },
                { key: 'im', label: 'IndiaMART URL', url: urls.indiamart },
                { key: 'gen', label: 'Generic / Pabbly URL', url: urls.generic },
              ].map((item) => (
                <div key={item.key}>
                  <label className={labelClass}>{item.label}</label>
                  <div className="flex gap-1.5">
                    <input readOnly value={item.url} className={`${inputBg} font-mono text-[11px]`} />
                    <button
                      type="button"
                      onClick={() => copyText(item.key, item.url)}
                      className="px-2.5 py-2 rounded-xl border border-slate-700 text-xs hover:bg-slate-800/40 shrink-0"
                    >
                      {copiedKey === item.key ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div>
            <label className={labelClass}>
              Webhook Secret {cfg?.generic.has_webhook_secret ? `(Configured: ${cfg.generic.webhook_secret_preview})` : '(Optional)'}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={genericSecret}
                disabled={!canEdit}
                onChange={(e) => setGenericSecret(e.target.value)}
                placeholder="Enter secret or click Generate"
                className={inputBg}
              />
              <button
                type="button"
                disabled={!canEdit}
                onClick={() => setGenericSecret(generateRandomSecret('crm_wh'))}
                className="px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40 shrink-0"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Generate
              </button>
            </div>
          </div>
        </div>

        {canEdit && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updateMut.isPending}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-60"
            >
              {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Online Lead Settings
            </button>
          </div>
        )}
      </form>

      {/* Test Lead Simulator */}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        <div>
          <h2 className="text-sm font-bold font-display flex items-center gap-2">
            <Send className="h-4 w-4 text-emerald-500" />
            Test Lead Capture Simulator
          </h2>
          <p className={`text-[11px] ${mutedText}`}>
            Save settings first, then simulate an incoming lead from any platform to verify lead creation, numbering, notifications, and logs.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
          <div>
            <label className={labelClass}>Platform</label>
            <select
              value={testProvider}
              onChange={(e) => setTestProvider(e.target.value as TestProvider)}
              className={inputBg}
            >
              <option value="google_ads">Google Ads</option>
              <option value="meta">Meta (Facebook / IG)</option>
              <option value="justdial">Justdial</option>
              <option value="traveltriangle">TravelTriangle</option>
              <option value="indiamart">IndiaMART</option>
              <option value="generic">Generic Webhook</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Contact Name</label>
            <input value={testName} onChange={(e) => setTestName(e.target.value)} className={inputBg} />
          </div>
          <div>
            <label className={labelClass}>Mobile</label>
            <input value={testMobile} onChange={(e) => setTestMobile(e.target.value)} className={inputBg} />
          </div>
          <div>
            <label className={labelClass}>Destination</label>
            <input value={testDest} onChange={(e) => setTestDest(e.target.value)} className={inputBg} />
          </div>
          <button
            type="button"
            disabled={!canEdit || testMut.isPending}
            onClick={handleTest}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {testMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            Send Test Lead
          </button>
        </div>
      </div>

      {/* Webhook Logs */}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold font-display flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-500" />
            Recent Webhook Activity Logs
          </h2>
          <div className="flex items-center gap-2">
            <select
              value={logProvider}
              onChange={(e) => setLogProvider(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-700 bg-transparent text-xs"
            >
              <option value="">All Providers</option>
              <option value="google_ads">Google Ads</option>
              <option value="meta">Meta</option>
              <option value="justdial">Justdial</option>
              <option value="traveltriangle">TravelTriangle</option>
              <option value="indiamart">IndiaMART</option>
              <option value="generic">Generic</option>
            </select>
            <select
              value={logStatus}
              onChange={(e) => setLogStatus(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-700 bg-transparent text-xs"
            >
              <option value="">All Statuses</option>
              <option value="processed">Processed</option>
              <option value="duplicate">Duplicate</option>
              <option value="failed">Failed</option>
              <option value="ignored">Ignored</option>
            </select>
            <button
              type="button"
              onClick={() => refetchLogs()}
              className="px-3 py-1.5 rounded-xl border border-slate-700 text-xs flex items-center gap-1 hover:bg-slate-800/40"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${logsFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'}`}>
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Provider</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Lead</th>
                <th className="py-2 pr-3">External ID</th>
                <th className="py-2">Notes / Error</th>
              </tr>
            </thead>
            <tbody>
              {(logsRes?.data ?? []).length === 0 ? (
                <tr>
                  <td colSpan={6} className={`py-6 text-center ${mutedText}`}>
                    No webhook logs yet.
                  </td>
                </tr>
              ) : (
                (logsRes?.data ?? []).map((log) => (
                  <tr key={log.id} className={`border-b ${isDark ? 'border-slate-800/60' : 'border-slate-100'}`}>
                    <td className="py-2 pr-3 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-2 pr-3 font-medium">{log.provider}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          log.status === 'processed'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : log.status === 'duplicate'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-rose-500/15 text-rose-400'
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2 pr-3">
                      {log.lead ? `${log.lead.lead_no} (${log.lead.contact_name})` : '—'}
                    </td>
                    <td className="py-2 pr-3 font-mono text-[11px]">{log.external_lead_id || '—'}</td>
                    <td className={`py-2 ${mutedText}`}>{log.error_message || 'OK'}</td>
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
