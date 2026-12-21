import { describe, it, expect } from 'vitest';
import { ApiClientError } from '../api/justToursClient';
import { buildSafeSettingsPayload, classifyAiConnectionError } from '../utils/aiSettingsHelpers';

describe('AI Provider Settings helpers', () => {
  it('classifies auth failure, rate limit, timeout, unavailable, and missing key errors cleanly', () => {
    expect(classifyAiConnectionError(new ApiClientError({ code: 'AI_INVALID_CREDENTIALS', message: 'Bad key' }, 422)).kind).toBe('auth_failed');
    expect(classifyAiConnectionError(new ApiClientError({ code: 'AI_RATE_LIMITED', message: 'Too many' }, 429)).kind).toBe('rate_limited');
    expect(classifyAiConnectionError(new ApiClientError({ code: 'AI_TIMEOUT', message: 'Timed out' }, 504)).kind).toBe('timeout');
    expect(classifyAiConnectionError(new ApiClientError({ code: 'AI_PROVIDER_UNAVAILABLE', message: 'Down' }, 503)).kind).toBe('unavailable');
    expect(classifyAiConnectionError(new ApiClientError({ code: 'AI_KEY_MISSING', message: 'No key' }, 422)).kind).toBe('missing_key');
  });

  it('omits empty API keys from payload so existing encrypted keys are preserved', () => {
    const payload = buildSafeSettingsPayload({
      enabled: true,
      documentAnalyzer: true,
      cardScanner: false,
      activeProvider: 'gemini',
      executionMode: 'sync',
      timeoutSeconds: 120,
      maxRetries: 5,
      dailyRequests: 100,
      monthlyRequests: 1000,
      providerDrafts: {
        gemini: { model: 'gemini-2.5-flash', newApiKey: '', clearApiKey: false, inputPer1m: '0.3', outputPer1m: '2.5' },
        openai: { model: 'gpt-4o-mini', newApiKey: 'sk-replace-123', clearApiKey: false, inputPer1m: '', outputPer1m: '' },
        anthropic: { model: '', newApiKey: '', clearApiKey: true, inputPer1m: '', outputPer1m: '' },
      },
    });

    expect(payload.features).toEqual({ document_analyzer: true, card_scanner: false });
    expect(payload.timeout_seconds).toBe(90);
    expect(payload.max_retries).toBe(2);
    expect(payload.providers?.gemini).not.toHaveProperty('api_key');
    expect(payload.providers?.openai?.api_key).toBe('sk-replace-123');
    expect(payload.providers?.anthropic?.clear_api_key).toBe(true);
    expect(payload.providers?.anthropic?.model).toBe('claude-3-5-sonnet-20241022');
  });
});
