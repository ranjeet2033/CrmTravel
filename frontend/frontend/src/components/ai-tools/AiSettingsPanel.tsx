import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Wifi,
  XCircle,
} from 'lucide-react';
import FormField from '../common/FormField';
import Skeleton from '../common/Skeleton';
import ConfirmDialog from '../common/ConfirmDialog';
import {
  AiProviderKey,
  useAiSettingsQuery,
  useAiUsageQuery,
  useTestAiConnectionMutation,
  useUpdateAiSettingsMutation,
} from '../../api/useAiToolsApi';
import { useAuthStore } from '../../store/authStore';
import {
  AI_PROVIDER_LABELS,
  buildSafeSettingsPayload,
  classifyAiConnectionError,
  ConnectionStatusInfo,
} from '../../utils/aiSettingsHelpers';

interface ProviderDraft {
  model: string;
  newApiKey: string;
  clearApiKey: boolean;
  inputPer1m: string;
  outputPer1m: string;
}

const PROVIDERS: AiProviderKey[] = ['gemini', 'openai', 'anthropic'];

function emptyDrafts(): Record<AiProviderKey, ProviderDraft> {
  return {
    gemini: { model: AI_PROVIDER_LABELS.gemini.defaultModel, newApiKey: '', clearApiKey: false, inputPer1m: '', outputPer1m: '' },
    openai: { model: AI_PROVIDER_LABELS.openai.defaultModel, newApiKey: '', clearApiKey: false, inputPer1m: '', outputPer1m: '' },
    anthropic: { model: AI_PROVIDER_LABELS.anthropic.defaultModel, newApiKey: '', clearApiKey: false, inputPer1m: '', outputPer1m: '' },
  };
}

export default function AiSettingsPanel() {
  const { theme, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const { data: settingsRes, isLoading, isError, refetch } = useAiSettingsQuery();
  const { data: usageRes, refetch: refetchUsage } = useAiUsageQuery(10);
  const updateMut = useUpdateAiSettingsMutation();
  const testMut = useTestAiConnectionMutation();

  const settings = settingsRes?.data;
  const usage = usageRes?.data;

  const [enabled, setEnabled] = useState(false);
  const [documentAnalyzer, setDocumentAnalyzer] = useState(true);
  const [cardScanner, setCardScanner] = useState(true);
  const [activeProvider, setActiveProvider] = useState<AiProviderKey>('gemini');
  const [executionMode, setExecutionMode] = useState<'sync' | 'queue'>('sync');
  const [timeoutSeconds, setTimeoutSeconds] = useState(30);
  const [maxRetries, setMaxRetries] = useState(1);
  const [dailyRequests, setDailyRequests] = useState(200);
  const [monthlyRequests, setMonthlyRequests] = useState(2000);
  const [providerDrafts, setProviderDrafts] = useState<Record<AiProviderKey, ProviderDraft>>(emptyDrafts);
  const [testResult, setTestResult] = useState<ConnectionStatusInfo | null>(null);
  const [clearKeyConfirm, setClearKeyConfirm] = useState<AiProviderKey | null>(null);

  // Hydrate form from masked server response (never stores API keys in localStorage)
  useEffect(() => {
    if (!settings) return;
    setEnabled(settings.enabled);
    setDocumentAnalyzer(settings.features?.document_analyzer ?? true);
    setCardScanner(settings.features?.card_scanner ?? true);
    setActiveProvider(settings.active_provider);
    setExecutionMode(settings.execution_mode);
    setTimeoutSeconds(settings.timeout_seconds);
    setMaxRetries(settings.max_retries);
    setDailyRequests(settings.limits.daily_requests);
    setMonthlyRequests(settings.limits.monthly_requests);
    setProviderDrafts({
      gemini: {
        model: settings.providers.gemini?.model || AI_PROVIDER_LABELS.gemini.defaultModel,
        newApiKey: '',
        clearApiKey: false,
        inputPer1m: settings.providers.gemini?.pricing?.input_per_1m_usd?.toString() ?? '',
        outputPer1m: settings.providers.gemini?.pricing?.output_per_1m_usd?.toString() ?? '',
      },
      openai: {
        model: settings.providers.openai?.model || AI_PROVIDER_LABELS.openai.defaultModel,
        newApiKey: '',
        clearApiKey: false,
        inputPer1m: settings.providers.openai?.pricing?.input_per_1m_usd?.toString() ?? '',
        outputPer1m: settings.providers.openai?.pricing?.output_per_1m_usd?.toString() ?? '',
      },
      anthropic: {
        model: settings.providers.anthropic?.model || AI_PROVIDER_LABELS.anthropic.defaultModel,
        newApiKey: '',
        clearApiKey: false,
        inputPer1m: settings.providers.anthropic?.pricing?.input_per_1m_usd?.toString() ?? '',
        outputPer1m: settings.providers.anthropic?.pricing?.output_per_1m_usd?.toString() ?? '',
      },
    });
  }, [settings]);

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200 text-slate-900 shadow-xs';
  const subCardBg = isDark
    ? 'bg-slate-950/60 border-slate-800'
    : 'bg-slate-50 border-slate-200';
  const inputBg = isDark
    ? 'bg-slate-950 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-blue-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-500';

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = buildSafeSettingsPayload({
        enabled,
        documentAnalyzer,
        cardScanner,
        activeProvider,
        executionMode,
        timeoutSeconds,
        maxRetries,
        dailyRequests,
        monthlyRequests,
        providerDrafts,
      });
      await updateMut.mutateAsync(payload);
      // Immediately wipe raw key inputs from React memory after encrypted save
      setProviderDrafts((prev) => ({
        gemini: { ...prev.gemini, newApiKey: '', clearApiKey: false },
        openai: { ...prev.openai, newApiKey: '', clearApiKey: false },
        anthropic: { ...prev.anthropic, newApiKey: '', clearApiKey: false },
      }));
      addToast('AI provider settings saved securely (keys encrypted).', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save AI settings.', 'error');
    }
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    try {
      const res = await testMut.mutateAsync(activeProvider);
      setTestResult({
        kind: 'success',
        title: 'Connected Successfully',
        message: `${AI_PROVIDER_LABELS[activeProvider].name} (${res.data.model}) responded in ${res.data.latency_ms} ms (${res.data.total_tokens} tokens).`,
      });
      addToast('AI provider connection verified!', 'success');
    } catch (err: unknown) {
      const info = classifyAiConnectionError(err);
      setTestResult(info);
      addToast(`${info.title}: ${info.message}`, 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton variant="card" theme={theme} />
        <Skeleton variant="table" rows={5} theme={theme} />
      </div>
    );
  }

  if (isError || !settings) {
    return (
      <div className={`p-6 rounded-2xl border text-center space-y-3 ${cardBg}`}>
        <p className="text-sm font-semibold text-rose-500">Unable to load AI provider settings.</p>
        <button type="button" onClick={() => refetch()} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">
          Retry
        </button>
      </div>
    );
  }

  const activeCfg = settings.providers[activeProvider];
  const activeDraft = providerDrafts[activeProvider];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link to="/settings" className="text-xs text-blue-500 hover:underline inline-flex items-center gap-1 mb-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Settings
          </Link>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Sparkles className="h-6 w-6 text-blue-500" />
            AI Provider Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure Gemini, OpenAI, or Anthropic credentials securely (encrypted in DB, never returned to browser or stored in localStorage).
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold border inline-flex items-center gap-1.5 ${
            !enabled
              ? 'bg-slate-500/15 text-slate-400 border-slate-500/30'
              : settings.is_configured
              ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
              : 'bg-amber-500/15 text-amber-500 border-amber-500/30'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${!enabled ? 'bg-slate-400' : settings.is_configured ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          {!enabled ? 'AI Disabled' : settings.is_configured ? `${AI_PROVIDER_LABELS[activeProvider].name} Configured` : 'Missing API Key'}
        </span>
      </div>

      {/* Security Notice */}
      <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${subCardBg}`}>
        <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
        <span>
          API keys are encrypted at rest via Laravel <code className="font-mono">Crypt::encryptString</code> inside <code className="font-mono">system_settings</code> (<code className="font-mono">ai_provider_settings</code>). Existing WhatsApp &amp; SMTP settings remain completely separate.
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Feature Toggles */}
        <div className={`p-5 rounded-2xl border space-y-4 ${cardBg}`}>
          <h2 className="text-sm font-bold font-display">1. Feature Controls</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer ${subCardBg}`}>
              <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="mt-1" />
              <div>
                <div className="text-xs font-bold">Enable AI Suite (Master Kill-Switch)</div>
                <div className="text-[11px] text-slate-400">Turn off to block all outbound AI calls immediately.</div>
              </div>
            </label>
            <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer ${subCardBg}`}>
              <input type="checkbox" checked={documentAnalyzer} onChange={(e) => setDocumentAnalyzer(e.target.checked)} className="mt-1" />
              <div>
                <div className="text-xs font-bold">AI Document Analyzer</div>
                <div className="text-[11px] text-slate-400">PDF/image parsing &amp; itinerary generator.</div>
              </div>
            </label>
            <label className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer ${subCardBg}`}>
              <input type="checkbox" checked={cardScanner} onChange={(e) => setCardScanner(e.target.checked)} className="mt-1" />
              <div>
                <div className="text-xs font-bold">AI Business Card Scanner</div>
                <div className="text-[11px] text-slate-400">Visiting card OCR &amp; lead capture.</div>
              </div>
            </label>
          </div>
        </div>

        {/* Provider Selection & Credentials */}
        <div className={`p-5 rounded-2xl border space-y-4 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold font-display">2. Active Provider &amp; Encrypted Credentials</h2>
            <button
              type="button"
              disabled={testMut.isPending}
              onClick={handleTestConnection}
              className="px-3.5 py-1.5 rounded-xl border border-blue-500/40 text-blue-500 hover:bg-blue-500/10 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {testMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wifi className="h-3.5 w-3.5" />}
              Test Connection
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PROVIDERS.map((pKey) => {
              const meta = AI_PROVIDER_LABELS[pKey];
              const pInfo = settings.providers[pKey];
              const selected = activeProvider === pKey;
              return (
                <button
                  key={pKey}
                  type="button"
                  onClick={() => {
                    setActiveProvider(pKey);
                    setTestResult(null);
                  }}
                  className={`p-4 rounded-xl border text-left transition cursor-pointer ${
                    selected
                      ? 'border-blue-500 bg-blue-500/10 ring-1 ring-blue-500/40'
                      : isDark
                      ? 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs">{meta.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        pInfo?.has_api_key
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-amber-500/15 text-amber-500'
                      }`}
                    >
                      {pInfo?.has_api_key ? 'Key Saved' : 'No Key'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{meta.note}</p>
                  {pInfo?.api_key_masked && (
                    <div className="text-[10px] font-mono text-slate-500 mt-2">
                      Saved: {pInfo.api_key_masked}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {testResult && (
            <div
              role="status"
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                testResult.kind === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                  : testResult.kind === 'rate_limited'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
              }`}
            >
              {testResult.kind === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : testResult.kind === 'rate_limited' ? (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">{testResult.title}</div>
                <div>{testResult.message}</div>
              </div>
            </div>
          )}

          {/* Active Provider Fields */}
          <div className={`p-4 rounded-xl border grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 ${subCardBg}`}>
            <FormField label={`${AI_PROVIDER_LABELS[activeProvider].name} Model`}>
              <input
                value={activeDraft.model}
                onChange={(e) =>
                  setProviderDrafts((prev) => ({
                    ...prev,
                    [activeProvider]: { ...prev[activeProvider], model: e.target.value },
                  }))
                }
                placeholder={AI_PROVIDER_LABELS[activeProvider].defaultModel}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
              />
            </FormField>
            <FormField
              label={activeCfg.has_api_key ? 'Replace API Key (leave blank to keep)' : 'Enter API Key'}
              hint={activeCfg.has_api_key ? `Current masked key: ${activeCfg.api_key_masked}` : 'Never stored in browser localStorage'}
              className="md:col-span-2"
            >
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={activeDraft.newApiKey}
                    onChange={(e) =>
                      setProviderDrafts((prev) => ({
                        ...prev,
                        [activeProvider]: { ...prev[activeProvider], newApiKey: e.target.value, clearApiKey: false },
                      }))
                    }
                    placeholder={activeCfg.has_api_key ? 'Paste new key to rotate...' : 'Paste provider API key...'}
                    className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                  />
                </div>
                {activeCfg.has_api_key && (
                  <button
                    type="button"
                    onClick={() => setClearKeyConfirm(activeProvider)}
                    className="px-3 py-2 rounded-xl border border-rose-500/40 text-rose-500 text-xs font-semibold cursor-pointer"
                  >
                    Clear Key
                  </button>
                )}
              </div>
            </FormField>
            <FormField label="Token Pricing (USD / 1M)" hint="Optional cost estimate">
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="In $"
                  value={activeDraft.inputPer1m}
                  onChange={(e) =>
                    setProviderDrafts((prev) => ({
                      ...prev,
                      [activeProvider]: { ...prev[activeProvider], inputPer1m: e.target.value },
                    }))
                  }
                  className={`w-full px-2 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Out $"
                  value={activeDraft.outputPer1m}
                  onChange={(e) =>
                    setProviderDrafts((prev) => ({
                      ...prev,
                      [activeProvider]: { ...prev[activeProvider], outputPer1m: e.target.value },
                    }))
                  }
                  className={`w-full px-2 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
              </div>
            </FormField>
          </div>
        </div>

        {/* Execution Mode & Request Limits */}
        <div className={`p-5 rounded-2xl border space-y-4 ${cardBg}`}>
          <h2 className="text-sm font-bold font-display">3. Execution Mode &amp; Safe Request Limits</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <FormField label="Execution Mode" hint="Use sync on Hostinger">
              <select
                value={executionMode}
                onChange={(e) => setExecutionMode(e.target.value as 'sync' | 'queue')}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              >
                <option value="sync">Synchronous (Hostinger Ready)</option>
                <option value="queue">Queue Worker (Future Scale)</option>
              </select>
            </FormField>
            <FormField label="Daily Request Limit">
              <input type="number" min={0} value={dailyRequests} onChange={(e) => setDailyRequests(Number(e.target.value) || 0)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
            </FormField>
            <FormField label="Monthly Request Limit">
              <input type="number" min={0} value={monthlyRequests} onChange={(e) => setMonthlyRequests(Number(e.target.value) || 0)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
            </FormField>
            <FormField label="Timeout (seconds)">
              <input type="number" min={5} max={90} value={timeoutSeconds} onChange={(e) => setTimeoutSeconds(Number(e.target.value) || 30)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
            </FormField>
            <FormField label="Safe Retries (0–2)">
              <input type="number" min={0} max={2} value={maxRetries} onChange={(e) => setMaxRetries(Number(e.target.value) || 0)} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
            </FormField>
          </div>
          <div className="flex justify-end pt-2 border-t border-slate-500/20">
            <button
              type="submit"
              disabled={updateMut.isPending}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {updateMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save AI Settings
            </button>
          </div>
        </div>
      </form>

      {/* Usage Summary */}
      {usage && (
        <div className={`p-5 rounded-2xl border space-y-3 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold font-display">Usage Telemetry ({usage.period})</h2>
            <button type="button" onClick={() => refetchUsage()} className="px-2.5 py-1 rounded-lg border border-slate-500/30 text-xs inline-flex items-center gap-1 cursor-pointer">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className={`p-3 rounded-xl border ${subCardBg}`}>
              <div className="text-slate-400">Today / Month</div>
              <div className="text-lg font-extrabold font-mono mt-0.5">{usage.today_requests} / {usage.month_requests}</div>
            </div>
            <div className={`p-3 rounded-xl border ${subCardBg}`}>
              <div className="text-slate-400">Success / Failed</div>
              <div className="text-lg font-extrabold font-mono mt-0.5">{usage.success_requests} / {usage.failed_requests}</div>
            </div>
            <div className={`p-3 rounded-xl border ${subCardBg}`}>
              <div className="text-slate-400">Total Tokens</div>
              <div className="text-lg font-extrabold font-mono mt-0.5">{usage.total_tokens.toLocaleString()}</div>
            </div>
            <div className={`p-3 rounded-xl border ${subCardBg}`}>
              <div className="text-slate-400">Est. Cost (USD)</div>
              <div className="text-lg font-extrabold font-mono mt-0.5">{usage.estimated_cost_usd ? `$${usage.estimated_cost_usd}` : '—'}</div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={clearKeyConfirm !== null}
        title="Remove Saved API Key?"
        message={`This marks the saved ${clearKeyConfirm?.toUpperCase()} API key for removal on your next Save.`}
        confirmLabel="Mark Key for Removal"
        theme={theme}
        onConfirm={() => {
          if (clearKeyConfirm) {
            setProviderDrafts((prev) => ({
              ...prev,
              [clearKeyConfirm]: { ...prev[clearKeyConfirm], newApiKey: '', clearApiKey: true },
            }));
            addToast('Key marked for removal. Click "Save AI Settings" to apply.', 'info');
          }
          setClearKeyConfirm(null);
        }}
        onCancel={() => setClearKeyConfirm(null)}
      />
    </div>
  );
}
