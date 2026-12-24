import { ApiClientError } from '../api/justToursClient';
import { AiProviderKey, AiSettingsUpdatePayload } from '../api/useAiToolsApi';

export const AI_PROVIDER_LABELS: Record<AiProviderKey, { name: string; defaultModel: string; note: string }> = {
  gemini: {
    name: 'Google Gemini',
    defaultModel: 'gemini-3.5-flash-lite',
    note: 'Native multimodal PDF & business card vision over HTTPS.',
  },
  openai: {
    name: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    note: 'Structured JSON vision adapter for images.',
  },
  anthropic: {
    name: 'Anthropic Claude',
    defaultModel: 'claude-3-5-sonnet-20241022',
    note: 'Native PDF document & vision extraction over HTTPS.',
  },
};

export interface ConnectionStatusInfo {
  kind: 'success' | 'auth_failed' | 'rate_limited' | 'unavailable' | 'timeout' | 'missing_key' | 'error';
  title: string;
  message: string;
}

export function classifyAiConnectionError(err: unknown): ConnectionStatusInfo {
  if (err instanceof ApiClientError) {
    switch (err.code) {
      case 'AI_INVALID_CREDENTIALS':
        return {
          kind: 'auth_failed',
          title: 'Authentication Failure',
          message: err.message || 'The provider rejected your API credentials.',
        };
      case 'AI_RATE_LIMITED':
      case 'AI_REQUEST_LIMIT_EXCEEDED':
        return {
          kind: 'rate_limited',
          title: 'Rate Limit Exceeded',
          message: err.message || 'Provider rate limit or quota exceeded. Please try again later.',
        };
      case 'AI_TIMEOUT':
        return {
          kind: 'timeout',
          title: 'Request Timed Out',
          message: err.message || 'Provider did not respond before the timeout.',
        };
      case 'AI_PROVIDER_UNAVAILABLE':
        return {
          kind: 'unavailable',
          title: 'Provider Unavailable',
          message: err.message || 'AI provider is temporarily unavailable.',
        };
      case 'AI_KEY_MISSING':
        return {
          kind: 'missing_key',
          title: 'API Key Missing',
          message: err.message || 'Save an API key for this provider before testing.',
        };
      default:
        return {
          kind: 'error',
          title: 'Connection Failed',
          message: err.message || 'Could not reach AI provider.',
        };
    }
  }
  return {
    kind: 'error',
    title: 'Connection Failed',
    message: err instanceof Error ? err.message : 'Unexpected error testing provider.',
  };
}

export function buildSafeSettingsPayload(args: {
  enabled: boolean;
  documentAnalyzer: boolean;
  cardScanner: boolean;
  activeProvider: AiProviderKey;
  executionMode: 'sync' | 'queue';
  timeoutSeconds: number;
  maxRetries: number;
  dailyRequests: number;
  monthlyRequests: number;
  providerDrafts: Record<
    AiProviderKey,
    {
      model: string;
      newApiKey: string;
      clearApiKey: boolean;
      inputPer1m: string;
      outputPer1m: string;
    }
  >;
}): AiSettingsUpdatePayload {
  const providers: NonNullable<AiSettingsUpdatePayload['providers']> = {};
  (['gemini', 'openai', 'anthropic'] as AiProviderKey[]).forEach((p) => {
    const d = args.providerDrafts[p];
    const trimmedKey = d.newApiKey.trim();
    providers[p] = {
      model: d.model.trim() || AI_PROVIDER_LABELS[p].defaultModel,
      ...(d.clearApiKey
        ? { clear_api_key: true }
        : trimmedKey !== ''
        ? { api_key: trimmedKey }
        : {}),
      pricing: {
        input_per_1m_usd: d.inputPer1m.trim() === '' ? null : Number(d.inputPer1m),
        output_per_1m_usd: d.outputPer1m.trim() === '' ? null : Number(d.outputPer1m),
      },
    };
  });

  return {
    enabled: args.enabled,
    features: {
      document_analyzer: args.documentAnalyzer,
      card_scanner: args.cardScanner,
    },
    active_provider: args.activeProvider,
    execution_mode: args.executionMode,
    timeout_seconds: Math.max(5, Math.min(90, Math.round(args.timeoutSeconds))),
    max_retries: Math.max(0, Math.min(2, Math.round(args.maxRetries))),
    limits: {
      daily_requests: Math.max(0, Math.round(args.dailyRequests)),
      monthly_requests: Math.max(0, Math.round(args.monthlyRequests)),
    },
    providers,
  };
}
