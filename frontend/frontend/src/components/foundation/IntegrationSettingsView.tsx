import React, { useEffect, useState } from 'react';
import { KeyRound, Mail, MessageSquare, Smartphone, ShieldCheck, Save, Send, Loader2 } from 'lucide-react';
import {
  useIntegrationSettingsQuery,
  useTestEmailSettingsMutation,
  useUpdateIntegrationSettingsMutation,
} from '../../api/useStep14Api';
import { useAuthStore } from '../../store/authStore';

export default function IntegrationSettingsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const canEdit = can('company', 'edit');

  const { data: res, isLoading, isError, error } = useIntegrationSettingsQuery();
  const updateMut = useUpdateIntegrationSettingsMutation();
  const testMailMut = useTestEmailSettingsMutation();

  const [mailer, setMailer] = useState<'log' | 'smtp'>('log');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('587');
  const [encryption, setEncryption] = useState<'tls' | 'ssl' | 'none'>('tls');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fromAddress, setFromAddress] = useState('');
  const [fromName, setFromName] = useState('JUST Tours CRM');

  const [waProvider, setWaProvider] = useState<'sandbox' | 'meta_cloud' | 'interakt' | 'gupshup'>('sandbox');
  const [waPhoneId, setWaPhoneId] = useState('');
  const [waWabaId, setWaWabaId] = useState('');
  const [waToken, setWaToken] = useState('');

  const [smsProvider, setSmsProvider] = useState<'sandbox' | 'msg91' | 'twilio'>('sandbox');
  const [smsSenderId, setSmsSenderId] = useState('');
  const [smsApiKey, setSmsApiKey] = useState('');

  const [webhookSecret, setWebhookSecret] = useState('');
  const [testEmailTo, setTestEmailTo] = useState('');

  const saved = res?.data;

  useEffect(() => {
    if (!saved) return;
    setMailer(saved.email.mailer);
    setHost(saved.email.host);
    setPort(saved.email.port);
    setEncryption(saved.email.encryption);
    setUsername(saved.email.username);
    setFromAddress(saved.email.from_address);
    setFromName(saved.email.from_name);

    setWaProvider(saved.whatsapp.provider);
    setWaPhoneId(saved.whatsapp.phone_number_id);
    setWaWabaId(saved.whatsapp.business_account_id);

    setSmsProvider(saved.sms.provider);
    setSmsSenderId(saved.sms.sender_id);
  }, [saved]);

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark
    ? 'w-full px-3 py-2 rounded-xl border border-slate-800 bg-slate-950 text-slate-100 text-xs disabled:opacity-60'
    : 'w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs disabled:opacity-60';
  const labelClass = `block text-xs font-medium mb-1 ${isDark ? 'text-slate-300' : 'text-slate-700'}`;
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit) return;
    try {
      await updateMut.mutateAsync({
        email: {
          mailer,
          host: host.trim(),
          port: port.trim() || '587',
          encryption,
          username: username.trim(),
          password: password || undefined,
          from_address: fromAddress.trim() || undefined,
          from_name: fromName.trim() || undefined,
        },
        whatsapp: {
          provider: waProvider,
          phone_number_id: waPhoneId.trim(),
          business_account_id: waWabaId.trim(),
          api_token: waToken || undefined,
        },
        sms: {
          provider: smsProvider,
          sender_id: smsSenderId.trim(),
          api_key: smsApiKey || undefined,
        },
        webhook: {
          secret: webhookSecret || undefined,
        },
      });
      setPassword('');
      setWaToken('');
      setSmsApiKey('');
      setWebhookSecret('');
      addToast('Integration credentials saved (secrets encrypted).', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to save integration credentials', 'error');
    }
  };

  const handleTestEmail = async () => {
    if (!testEmailTo.trim()) {
      addToast('Enter a recipient email address to test.', 'error');
      return;
    }
    try {
      const r = await testMailMut.mutateAsync(testEmailTo.trim());
      addToast(`${r.data.message} (${r.data.mailer})`, 'success');
    } catch (err: any) {
      addToast(err.message || 'SMTP test failed', 'error');
    }
  };

  if (isLoading) {
    return <div className={`py-20 text-center text-xs ${mutedText}`}>Loading integration credentials...</div>;
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
          <KeyRound className="h-6 w-6 text-blue-500" />
          Integrations & Messaging Credentials
        </h1>
        <p className={`text-xs mt-1 ${mutedText}`}>
          Configure SMTP Email, WhatsApp Business API, SMS Gateway, and Webhook Secret from the UI. Secrets are encrypted at rest.
        </p>
      </div>

      {isError && (
        <div
          className={`p-3 rounded-xl border text-xs ${
            isDark ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {error instanceof Error ? error.message : 'Failed to load integration settings.'}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Email SMTP */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold font-display flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-500" /> Email (SMTP) Configuration
            </h2>
            {saved?.email.has_password && (
              <span className="text-[11px] font-mono text-emerald-500">SMTP password saved (encrypted)</span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Mailer Mode</label>
              <select disabled={!canEdit} value={mailer} onChange={(e) => setMailer(e.target.value as 'log' | 'smtp')} className={inputBg}>
                <option value="log">Log (Local Testing)</option>
                <option value="smtp">SMTP (Live Email)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>SMTP Host</label>
              <input disabled={!canEdit} placeholder="smtp.gmail.com" value={host} onChange={(e) => setHost(e.target.value)} className={inputBg} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelClass}>Port</label>
                <input disabled={!canEdit} placeholder="587" value={port} onChange={(e) => setPort(e.target.value)} className={`${inputBg} font-mono`} />
              </div>
              <div>
                <label className={labelClass}>Encryption</label>
                <select disabled={!canEdit} value={encryption} onChange={(e) => setEncryption(e.target.value as 'tls' | 'ssl' | 'none')} className={inputBg}>
                  <option value="tls">TLS</option>
                  <option value="ssl">SSL</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>SMTP Username</label>
              <input disabled={!canEdit} placeholder="noreply@yourdomain.com" value={username} onChange={(e) => setUsername(e.target.value)} className={inputBg} />
            </div>
            <div>
              <label className={labelClass}>SMTP Password</label>
              <input
                type="password"
                disabled={!canEdit}
                placeholder={saved?.email.has_password ? 'Leave blank to keep existing' : 'App password / SMTP key'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputBg}
              />
            </div>
            <div>
              <label className={labelClass}>From Address</label>
              <input type="email" disabled={!canEdit} placeholder="bookings@justtours.in" value={fromAddress} onChange={(e) => setFromAddress(e.target.value)} className={inputBg} />
            </div>
            <div className="sm:col-span-3">
              <label className={labelClass}>From Name</label>
              <input disabled={!canEdit} placeholder="JUST Tours CRM" value={fromName} onChange={(e) => setFromName(e.target.value)} className={inputBg} />
            </div>
          </div>

          {canEdit && (
            <div className={`pt-3 border-t flex flex-wrap items-center gap-2 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <input
                type="email"
                placeholder="Test recipient email (save settings first)..."
                value={testEmailTo}
                onChange={(e) => setTestEmailTo(e.target.value)}
                className={`${inputBg} max-w-xs`}
              />
              <button
                type="button"
                disabled={testMailMut.isPending}
                onClick={handleTestEmail}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 ${
                  isDark ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-100' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800'
                }`}
              >
                {testMailMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                Send Test Email
              </button>
            </div>
          )}
        </div>

        {/* WhatsApp Business API */}
        <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold font-display flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-emerald-500" /> WhatsApp Business API
            </h2>
            {saved?.whatsapp.has_api_token && (
              <span className="text-[11px] font-mono text-emerald-500">API token saved (encrypted)</span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Provider</label>
              <select disabled={!canEdit} value={waProvider} onChange={(e) => setWaProvider(e.target.value as any)} className={inputBg}>
                <option value="sandbox">Sandbox (Local Simulation)</option>
                <option value="meta_cloud">Meta WhatsApp Cloud API</option>
                <option value="interakt">Interakt</option>
                <option value="gupshup">Gupshup</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Phone Number ID</label>
              <input disabled={!canEdit} placeholder="Meta Phone Number ID" value={waPhoneId} onChange={(e) => setWaPhoneId(e.target.value)} className={`${inputBg} font-mono`} />
            </div>
            <div>
              <label className={labelClass}>Business Account (WABA) ID</label>
              <input disabled={!canEdit} placeholder="Optional WABA ID" value={waWabaId} onChange={(e) => setWaWabaId(e.target.value)} className={`${inputBg} font-mono`} />
            </div>
            <div>
              <label className={labelClass}>Permanent API Token</label>
              <input
                type="password"
                disabled={!canEdit}
                placeholder={saved?.whatsapp.has_api_token ? 'Leave blank to keep existing' : 'EAAG...'}
                value={waToken}
                onChange={(e) => setWaToken(e.target.value)}
                className={inputBg}
              />
            </div>
          </div>
        </div>

        {/* SMS & Webhook */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold font-display flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-amber-500" /> SMS Gateway
              </h2>
              {saved?.sms.has_api_key && (
                <span className="text-[11px] font-mono text-emerald-500">API key saved</span>
              )}
            </div>
            <div className="space-y-3">
              <div>
                <label className={labelClass}>Provider</label>
                <select disabled={!canEdit} value={smsProvider} onChange={(e) => setSmsProvider(e.target.value as any)} className={inputBg}>
                  <option value="sandbox">Sandbox (Local Simulation)</option>
                  <option value="msg91">MSG91</option>
                  <option value="twilio">Twilio</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Sender ID</label>
                <input disabled={!canEdit} placeholder="JSTTRS" value={smsSenderId} onChange={(e) => setSmsSenderId(e.target.value)} className={`${inputBg} font-mono`} />
              </div>
              <div>
                <label className={labelClass}>API Key / Auth Token</label>
                <input
                  type="password"
                  disabled={!canEdit}
                  placeholder={saved?.sms.has_api_key ? 'Leave blank to keep existing' : 'Enter SMS API key'}
                  value={smsApiKey}
                  onChange={(e) => setSmsApiKey(e.target.value)}
                  className={inputBg}
                />
              </div>
            </div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold font-display flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-500" /> Webhook Security
              </h2>
              {saved?.webhook.has_secret && (
                <span className="text-[11px] font-mono text-emerald-500">Secret saved</span>
              )}
            </div>
            <p className={`text-xs ${mutedText}`}>
              Incoming delivery callbacks to <code className="font-mono">/api/v1/webhooks/&#123;provider&#125;</code> must send this value in the{' '}
              <code className="font-mono">X-Webhook-Secret</code> header.
            </p>
            <div>
              <label className={labelClass}>Webhook Secret</label>
              <input
                type="password"
                disabled={!canEdit}
                placeholder={saved?.webhook.has_secret ? 'Leave blank to keep existing' : 'Enter webhook secret'}
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
                className={inputBg}
              />
            </div>
          </div>
        </div>

        {canEdit && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updateMut.isPending}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save All Credentials
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
