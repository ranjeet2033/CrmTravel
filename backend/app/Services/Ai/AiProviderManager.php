<?php

namespace App\Services\Ai;

use App\Models\SystemSetting;
use App\Models\User;
use App\Services\Ai\Contracts\AiProviderInterface;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\Ai\Providers\AnthropicProvider;
use App\Services\Ai\Providers\GeminiProvider;
use App\Services\Ai\Providers\OpenAiProvider;
use App\Services\Ai\Support\AiJsonValidator;
use App\Services\AuditService;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Support\Facades\Crypt;

class AiProviderManager
{
    public const SETTING_KEY = 'ai_provider_settings';
    public const SUPPORTED_PROVIDERS = ['gemini', 'openai', 'anthropic'];
    public const ALLOWED_MEDIA_MIMES = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp',
    ];
    public const MAX_MEDIA_BYTES = 10 * 1024 * 1024; // 10MB

    /** @var array<string, AiProviderInterface> */
    private array $providers;

    public function __construct(
        private readonly AiUsageTracker $usageTracker,
        private readonly AuditService $auditService,
        ?GeminiProvider $gemini = null,
        ?OpenAiProvider $openAi = null,
        ?AnthropicProvider $anthropic = null,
    ) {
        $gemini ??= new GeminiProvider();
        $openAi ??= new OpenAiProvider();
        $anthropic ??= new AnthropicProvider();

        $this->providers = [
            $gemini->key() => $gemini,
            $openAi->key() => $openAi,
            $anthropic->key() => $anthropic,
        ];
    }

    public function provider(string $key): AiProviderInterface
    {
        if (!isset($this->providers[$key])) {
            throw new AiProviderException(
                'AI_PROVIDER_UNSUPPORTED',
                "Unsupported AI provider: {$key}.",
                422,
                $key
            );
        }
        return $this->providers[$key];
    }

    /**
     * Return safe, masked settings for UI / API responses.
     * NEVER decrypts or returns plaintext API credentials.
     */
    public function getPublicSettings(string $companyId): array
    {
        $raw = $this->loadRawSettings($companyId);
        $candidate = $raw['active_provider'] ?? 'gemini';
        $activeProvider = in_array($candidate, self::SUPPORTED_PROVIDERS, true)
            ? $candidate
            : 'gemini';

        $providersOut = [];
        foreach (self::SUPPORTED_PROVIDERS as $pKey) {
            $cfg = $raw['providers'][$pKey] ?? [];
            $provider = $this->providers[$pKey];
            $hasKey = !empty($cfg['api_key_encrypted']);
            $providersOut[$pKey] = [
                'provider' => $pKey,
                'model' => !empty($cfg['model']) ? (string) $cfg['model'] : $provider->defaultModel(),
                'has_api_key' => $hasKey,
                'api_key_masked' => $hasKey ? ($cfg['api_key_masked'] ?? '********') : null,
                'pricing' => [
                    'input_per_1m_usd' => isset($cfg['pricing']['input_per_1m_usd']) && $cfg['pricing']['input_per_1m_usd'] !== null
                        ? (float) $cfg['pricing']['input_per_1m_usd']
                        : null,
                    'output_per_1m_usd' => isset($cfg['pricing']['output_per_1m_usd']) && $cfg['pricing']['output_per_1m_usd'] !== null
                        ? (float) $cfg['pricing']['output_per_1m_usd']
                        : null,
                ],
            ];
        }

        return [
            'enabled' => (bool) ($raw['enabled'] ?? false),
            'features' => [
                'document_analyzer' => (bool) ($raw['features']['document_analyzer'] ?? true),
                'card_scanner' => (bool) ($raw['features']['card_scanner'] ?? true),
            ],
            'active_provider' => $activeProvider,
            'is_configured' => (bool) ($providersOut[$activeProvider]['has_api_key'] ?? false),
            'execution_mode' => ($raw['execution_mode'] ?? 'sync') === 'queue' ? 'queue' : 'sync',
            'timeout_seconds' => max(5, min(90, (int) ($raw['timeout_seconds'] ?? 30))),
            'max_retries' => max(0, min(2, (int) ($raw['max_retries'] ?? 1))),
            'limits' => [
                'daily_requests' => max(0, (int) ($raw['limits']['daily_requests'] ?? 200)),
                'monthly_requests' => max(0, (int) ($raw['limits']['monthly_requests'] ?? 2000)),
            ],
            'providers' => $providersOut,
        ];
    }

    /**
     * Save encrypted AI provider credentials & settings scoped strictly to $companyId.
     * Never writes plaintext credentials to system_settings or audit_logs.
     */
    public function updateSettings(string $companyId, array $input, User $actor): array
    {
        $prev = $this->loadRawSettings($companyId);
        $nextProviders = [];

        foreach (self::SUPPORTED_PROVIDERS as $pKey) {
            $prevCfg = $prev['providers'][$pKey] ?? [];
            $inCfg = $input['providers'][$pKey] ?? [];

            $encryptedKey = $prevCfg['api_key_encrypted'] ?? null;
            $maskedKey = $prevCfg['api_key_masked'] ?? null;

            if (!empty($inCfg['clear_api_key'])) {
                $encryptedKey = null;
                $maskedKey = null;
            } elseif (isset($inCfg['api_key']) && trim((string) $inCfg['api_key']) !== '') {
                $plainKey = trim((string) $inCfg['api_key']);
                $encryptedKey = Crypt::encryptString($plainKey);
                $maskedKey = AiJsonValidator::maskApiKey($plainKey);
            }

            $prevPricing = is_array($prevCfg['pricing'] ?? null) ? $prevCfg['pricing'] : [];
            $inPricing = is_array($inCfg['pricing'] ?? null) ? $inCfg['pricing'] : [];

            $nextProviders[$pKey] = [
                'model' => !empty($inCfg['model'])
                    ? trim((string) $inCfg['model'])
                    : (!empty($prevCfg['model']) ? (string) $prevCfg['model'] : $this->providers[$pKey]->defaultModel()),
                'api_key_encrypted' => $encryptedKey,
                'api_key_masked' => $maskedKey,
                'pricing' => [
                    'input_per_1m_usd' => array_key_exists('input_per_1m_usd', $inPricing)
                        ? ($inPricing['input_per_1m_usd'] !== null ? (float) $inPricing['input_per_1m_usd'] : null)
                        : ($prevPricing['input_per_1m_usd'] ?? null),
                    'output_per_1m_usd' => array_key_exists('output_per_1m_usd', $inPricing)
                        ? ($inPricing['output_per_1m_usd'] !== null ? (float) $inPricing['output_per_1m_usd'] : null)
                        : ($prevPricing['output_per_1m_usd'] ?? null),
                ],
            ];
        }

        $prevFeatures = is_array($prev['features'] ?? null) ? $prev['features'] : [];
        $inFeatures = is_array($input['features'] ?? null) ? $input['features'] : [];

        $next = [
            'enabled' => array_key_exists('enabled', $input) ? (bool) $input['enabled'] : (bool) ($prev['enabled'] ?? false),
            'features' => [
                'document_analyzer' => array_key_exists('document_analyzer', $inFeatures)
                    ? (bool) $inFeatures['document_analyzer']
                    : (bool) ($prevFeatures['document_analyzer'] ?? true),
                'card_scanner' => array_key_exists('card_scanner', $inFeatures)
                    ? (bool) $inFeatures['card_scanner']
                    : (bool) ($prevFeatures['card_scanner'] ?? true),
            ],
            'active_provider' => $input['active_provider'] ?? ($prev['active_provider'] ?? 'gemini'),
            'execution_mode' => $input['execution_mode'] ?? ($prev['execution_mode'] ?? 'sync'),
            'timeout_seconds' => max(5, min(90, (int) ($input['timeout_seconds'] ?? ($prev['timeout_seconds'] ?? 30)))),
            'max_retries' => max(0, min(2, (int) ($input['max_retries'] ?? ($prev['max_retries'] ?? 1)))),
            'limits' => [
                'daily_requests' => max(0, (int) ($input['limits']['daily_requests'] ?? ($prev['limits']['daily_requests'] ?? 200))),
                'monthly_requests' => max(0, (int) ($input['limits']['monthly_requests'] ?? ($prev['limits']['monthly_requests'] ?? 2000))),
            ],
            'providers' => $nextProviders,
        ];

        SystemSetting::updateOrCreate(
            ['company_id' => $companyId, 'key' => self::SETTING_KEY],
            ['value' => $next, 'updated_by' => $actor->id]
        );

        // Audit only non-sensitive configuration metadata.
        $this->auditService->log(
            'ai_settings.update',
            'system_setting',
            $companyId,
            null,
            [
                'enabled' => $next['enabled'],
                'features' => $next['features'],
                'active_provider' => $next['active_provider'],
                'execution_mode' => $next['execution_mode'],
                'timeout_seconds' => $next['timeout_seconds'],
                'daily_limit' => $next['limits']['daily_requests'],
                'monthly_limit' => $next['limits']['monthly_requests'],
                'configured_providers' => array_keys(array_filter(
                    $next['providers'],
                    fn (array $cfg) => !empty($cfg['api_key_encrypted'])
                )),
            ],
            $actor,
            $companyId
        );

        return $this->getPublicSettings($companyId);
    }

    /**
     * Dispatch a structured JSON extraction call with tenant isolation,
     * limit checks, usage logging, and audit hygiene.
     */
    public function extractStructuredJson(
        string $companyId,
        User $actor,
        string $feature,
        string $systemPrompt,
        string $userPrompt,
        array $schema,
        ?string $binaryContent = null,
        ?string $mimeType = null,
        ?string $providerOverride = null
    ): AiProviderResponse {
        $raw = $this->loadRawSettings($companyId);
        $providerKey = $providerOverride ?? ($raw['active_provider'] ?? 'gemini');

        if (!($raw['enabled'] ?? false)) {
            throw new AiProviderException(
                'AI_DISABLED',
                'AI features are currently disabled for your organization.',
                403,
                $providerKey
            );
        }

        if ($feature === 'document_analyzer' && ($raw['features']['document_analyzer'] ?? true) === false) {
            throw new AiProviderException(
                'AI_DISABLED',
                'AI Document Analyzer is currently disabled for your organization.',
                403,
                $providerKey
            );
        }

        if ($feature === 'card_scanner' && ($raw['features']['card_scanner'] ?? true) === false) {
            throw new AiProviderException(
                'AI_DISABLED',
                'AI Business Card Scanner is currently disabled for your organization.',
                403,
                $providerKey
            );
        }

        if ($binaryContent !== null) {
            if (strlen($binaryContent) > self::MAX_MEDIA_BYTES) {
                throw new AiProviderException(
                    'AI_INVALID_MEDIA',
                    'Document exceeds maximum 10MB size limit for AI processing.',
                    422,
                    $providerKey
                );
            }
            if ($mimeType === null || !in_array($mimeType, self::ALLOWED_MEDIA_MIMES, true)) {
                throw new AiProviderException(
                    'AI_INVALID_MEDIA',
                    'Unsupported media MIME type for AI extraction.',
                    422,
                    $providerKey
                );
            }
        }

        $provider = $this->provider($providerKey);
        $runtimeCfg = $this->resolveRuntimeConfig($raw, $provider);

        $this->usageTracker->assertWithinLimits(
            $companyId,
            is_array($raw['limits'] ?? null) ? $raw['limits'] : [],
            $providerKey,
            $runtimeCfg['model']
        );

        return $this->invokeAndTrack(
            companyId: $companyId,
            actor: $actor,
            feature: $feature,
            provider: $provider,
            runtimeCfg: $runtimeCfg,
            call: fn () => $provider->extractStructuredJson(
                $systemPrompt,
                $userPrompt,
                $schema,
                $runtimeCfg,
                $binaryContent,
                $mimeType
            ),
            safeMetadata: [
                'has_media' => $binaryContent !== null,
                'media_mime' => $mimeType,
                'media_bytes' => $binaryContent !== null ? strlen($binaryContent) : 0,
            ]
        );
    }

    /**
     * Connectivity test for configured credentials; intentionally skips enabled flag so admins
     * can test a key before turning AI features on.
     */
    public function testConnection(string $companyId, User $actor, ?string $providerOverride = null): AiProviderResponse
    {
        $raw = $this->loadRawSettings($companyId);
        $providerKey = $providerOverride ?? ($raw['active_provider'] ?? 'gemini');
        $provider = $this->provider($providerKey);
        $runtimeCfg = $this->resolveRuntimeConfig($raw, $provider);

        return $this->invokeAndTrack(
            companyId: $companyId,
            actor: $actor,
            feature: 'connection_test',
            provider: $provider,
            runtimeCfg: $runtimeCfg,
            call: fn () => $provider->testConnection($runtimeCfg),
            safeMetadata: ['check' => 'ping']
        );
    }

    private function invokeAndTrack(
        string $companyId,
        User $actor,
        string $feature,
        AiProviderInterface $provider,
        array $runtimeCfg,
        callable $call,
        array $safeMetadata
    ): AiProviderResponse {
        try {
            /** @var AiProviderResponse $res */
            $res = $call();

            $this->usageTracker->record(
                companyId: $companyId,
                actor: $actor,
                feature: $feature,
                provider: $res->provider,
                model: $res->model,
                status: 'success',
                inputTokens: $res->inputTokens,
                outputTokens: $res->outputTokens,
                totalTokens: $res->totalTokens,
                latencyMs: $res->latencyMs,
                pricing: $runtimeCfg['pricing'] ?? null,
                safeMetadata: $safeMetadata
            );

            $this->auditService->log(
                "ai.{$feature}",
                'ai_usage',
                null,
                null,
                [
                    'provider' => $res->provider,
                    'model' => $res->model,
                    'status' => 'success',
                    'total_tokens' => $res->totalTokens,
                    'latency_ms' => $res->latencyMs,
                ],
                $actor,
                $companyId
            );

            return $res;
        } catch (AiProviderException $e) {
            $status = $e->errorCode === 'AI_RATE_LIMITED' ? 'rate_limited' : 'failed';

            $this->usageTracker->record(
                companyId: $companyId,
                actor: $actor,
                feature: $feature,
                provider: $provider->key(),
                model: $e->model ?? $runtimeCfg['model'],
                status: $status,
                latencyMs: $e->latencyMs,
                errorCode: $e->errorCode,
                pricing: $runtimeCfg['pricing'] ?? null,
                safeMetadata: $safeMetadata
            );

            $this->auditService->log(
                "ai.{$feature}_failed",
                'ai_usage',
                null,
                null,
                [
                    'provider' => $provider->key(),
                    'model' => $e->model ?? $runtimeCfg['model'],
                    'error_code' => $e->errorCode,
                    'latency_ms' => $e->latencyMs,
                ],
                $actor,
                $companyId
            );

            throw $e;
        }
    }

    private function loadRawSettings(string $companyId): array
    {
        $row = SystemSetting::where('company_id', $companyId)
            ->where('key', self::SETTING_KEY)
            ->first();
        return is_array($row?->value) ? $row->value : [];
    }

    private function resolveRuntimeConfig(array $raw, AiProviderInterface $provider): array
    {
        $pKey = $provider->key();
        $pCfg = is_array($raw['providers'][$pKey] ?? null) ? $raw['providers'][$pKey] : [];
        $model = !empty($pCfg['model']) ? (string) $pCfg['model'] : $provider->defaultModel();

        $encrypted = $pCfg['api_key_encrypted'] ?? null;
        $apiKey = '';
        if (!empty($encrypted) && is_string($encrypted)) {
            try {
                $apiKey = Crypt::decryptString($encrypted);
            } catch (DecryptException) {
                throw new AiProviderException(
                    'AI_INVALID_CREDENTIALS',
                    'Stored AI API key could not be decrypted. Please re-save your API key.',
                    422,
                    $pKey,
                    $model
                );
            }
        }

        return [
            'model' => $model,
            'api_key' => $apiKey,
            'timeout_seconds' => max(5, min(90, (int) ($raw['timeout_seconds'] ?? 30))),
            'max_retries' => max(0, min(2, (int) ($raw['max_retries'] ?? 1))),
            'pricing' => is_array($pCfg['pricing'] ?? null) ? $pCfg['pricing'] : null,
        ];
    }
}
