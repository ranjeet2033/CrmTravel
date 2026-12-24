<?php

namespace App\Services\Ai\Providers;

use App\Services\Ai\AiProviderResponse;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\Ai\Support\AiJsonValidator;
use Illuminate\Support\Facades\Http;

class GeminiProvider extends AbstractHttpAiProvider
{
    public const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
    public const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

    public function key(): string
    {
        return 'gemini';
    }

    public function defaultModel(): string
    {
        return self::DEFAULT_MODEL;
    }

    public function extractStructuredJson(
        string $systemPrompt,
        string $userPrompt,
        array $schema,
        array $config,
        ?string $binaryContent = null,
        ?string $mimeType = null
    ): AiProviderResponse {
        $model = $this->resolveModel($config);
        $apiKey = $this->resolveApiKey($config, $model);
        $timeout = $this->resolveTimeout($config);

        $endpoint = self::BASE_URL . '/' . rawurlencode($model) . ':generateContent';
        AiJsonValidator::assertHttpsEndpoint($endpoint, $this->key());

        $parts = [['text' => $userPrompt]];
        if ($binaryContent !== null && $mimeType !== null) {
            $parts[] = [
                'inline_data' => [
                    'mime_type' => $mimeType,
                    'data' => base64_encode($binaryContent),
                ],
            ];
        }

        $payload = [
            'system_instruction' => [
                'parts' => [['text' => $systemPrompt]],
            ],
            'contents' => [
                [
                    'role' => 'user',
                    'parts' => $parts,
                ],
            ],
            'generationConfig' => [
                'temperature' => 0.1,
                'responseMimeType' => 'application/json',
            ],
        ];

        [$response, $latencyMs] = $this->executeHttpWithRetry(
            fn () => Http::timeout($timeout)
                ->connectTimeout(min(10, $timeout))
                ->acceptJson()
                ->withHeaders(['x-goog-api-key' => $apiKey])
                ->post($endpoint, $payload),
            $config,
            $model,
            $apiKey
        );

        $rawText = (string) ($response->json('candidates.0.content.parts.0.text') ?? '');
        if ($rawText === '') {
            throw new AiProviderException(
                'AI_INVALID_JSON',
                'Gemini returned no structured content.',
                502,
                $this->key(),
                $model,
                $latencyMs
            );
        }

        $decoded = AiJsonValidator::decodeJsonObject($rawText, $this->key(), $model, $latencyMs);
        $validated = !empty($schema)
            ? AiJsonValidator::validateSchema($decoded, $schema, $this->key(), $model, $latencyMs)
            : $decoded;

        $inputTokens = (int) ($response->json('usageMetadata.promptTokenCount') ?? 0);
        $outputTokens = (int) ($response->json('usageMetadata.candidatesTokenCount') ?? 0);
        $totalTokens = (int) ($response->json('usageMetadata.totalTokenCount') ?? ($inputTokens + $outputTokens));

        return new AiProviderResponse(
            data: $validated,
            provider: $this->key(),
            model: $model,
            inputTokens: $inputTokens,
            outputTokens: $outputTokens,
            totalTokens: $totalTokens,
            latencyMs: $latencyMs,
            httpStatus: $response->status(),
        );
    }
}
