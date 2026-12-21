<?php

namespace App\Services\Ai\Providers;

use App\Services\Ai\AiProviderResponse;
use App\Services\Ai\Contracts\AiProviderInterface;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\Ai\Support\AiJsonValidator;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;

abstract class AbstractHttpAiProvider implements AiProviderInterface
{
    public function testConnection(array $config): AiProviderResponse
    {
        return $this->extractStructuredJson(
            'You are a connectivity check service. Return strictly valid JSON.',
            'Respond with {"status":"ok"} and nothing else.',
            [
                'type' => 'object',
                'required' => ['status'],
                'properties' => [
                    'status' => ['type' => 'string'],
                ],
            ],
            $config
        );
    }

    protected function resolveApiKey(array $config, ?string $model): string
    {
        $apiKey = trim((string) ($config['api_key'] ?? ''));
        if ($apiKey === '') {
            throw new AiProviderException(
                'AI_KEY_MISSING',
                strtoupper($this->key()) . ' API key is not configured for this organization.',
                422,
                $this->key(),
                $model
            );
        }
        return $apiKey;
    }

    protected function resolveModel(array $config): string
    {
        $model = trim((string) ($config['model'] ?? ''));
        return $model !== '' ? $model : $this->defaultModel();
    }

    protected function resolveTimeout(array $config): int
    {
        $timeout = (int) ($config['timeout_seconds'] ?? 30);
        return max(5, min(90, $timeout));
    }

    protected function resolveMaxRetries(array $config): int
    {
        $retries = (int) ($config['max_retries'] ?? 1);
        return max(0, min(2, $retries));
    }

    /**
     * Executes an HTTPS provider call with safe retries for transient timeouts / 5xx only.
     * Never retries 4xx credential, validation, or rate-limit errors blindly.
     *
     * @param callable(): Response $requestFn
     */
    protected function executeHttpWithRetry(callable $requestFn, array $config, string $model, string $apiKey): array
    {
        $maxRetries = $this->resolveMaxRetries($config);
        $attempt = 0;
        $startNs = hrtime(true);

        while (true) {
            $attempt++;
            try {
                $response = $requestFn();
            } catch (ConnectionException $e) {
                $latencyMs = (int) round((hrtime(true) - $startNs) / 1_000_000);
                if ($attempt <= $maxRetries) {
                    $this->backoffBeforeRetry($attempt);
                    continue;
                }
                throw new AiProviderException(
                    'AI_TIMEOUT',
                    'AI provider request timed out or could not connect: ' . AiJsonValidator::sanitizeErrorMessage($e->getMessage(), $apiKey),
                    504,
                    $this->key(),
                    $model,
                    $latencyMs,
                    true,
                    $e
                );
            }

            $latencyMs = (int) round((hrtime(true) - $startNs) / 1_000_000);
            $status = $response->status();

            if ($status >= 500 && $attempt <= $maxRetries) {
                $this->backoffBeforeRetry($attempt);
                continue;
            }

            if ($status >= 400) {
                $this->throwForHttpError($response, $model, $apiKey, $latencyMs);
            }

            return [$response, $latencyMs];
        }
    }

    protected function throwForHttpError(Response $response, string $model, string $apiKey, int $latencyMs): never
    {
        $status = $response->status();
        $rawMsg = (string) ($response->json('error.message') ?? $response->json('message') ?? $response->body());
        $cleanMsg = AiJsonValidator::sanitizeErrorMessage($rawMsg, $apiKey);

        if ($status === 429) {
            throw new AiProviderException(
                'AI_RATE_LIMITED',
                'AI provider rate limit exceeded. Please wait briefly and try again.',
                429,
                $this->key(),
                $model,
                $latencyMs,
                true
            );
        }

        if ($status === 401 || $status === 403 || $this->looksLikeCredentialError($status, $cleanMsg)) {
            throw new AiProviderException(
                'AI_INVALID_CREDENTIALS',
                'AI provider rejected the configured API credentials.',
                422,
                $this->key(),
                $model,
                $latencyMs,
                false
            );
        }

        if ($status >= 500) {
            throw new AiProviderException(
                'AI_PROVIDER_UNAVAILABLE',
                'AI provider is temporarily unavailable.',
                503,
                $this->key(),
                $model,
                $latencyMs,
                true
            );
        }

        throw new AiProviderException(
            'AI_PROVIDER_UNAVAILABLE',
            $cleanMsg !== '' ? "AI provider request failed: {$cleanMsg}" : 'AI provider request failed.',
            502,
            $this->key(),
            $model,
            $latencyMs,
            false
        );
    }

    protected function looksLikeCredentialError(int $status, string $message): bool
    {
        if ($status !== 400) {
            return false;
        }
        $lower = strtolower($message);
        return str_contains($lower, 'api key')
            || str_contains($lower, 'api_key_invalid')
            || str_contains($lower, 'invalid key')
            || str_contains($lower, 'unauthorized');
    }

    private function backoffBeforeRetry(int $attempt): void
    {
        if (app()->environment('testing')) {
            return;
        }
        usleep($attempt * 300_000);
    }
}
