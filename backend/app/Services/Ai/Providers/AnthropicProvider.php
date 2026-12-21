<?php

namespace App\Services\Ai\Providers;

use App\Services\Ai\AiProviderResponse;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\Ai\Support\AiJsonValidator;
use Illuminate\Support\Facades\Http;

class AnthropicProvider extends AbstractHttpAiProvider
{
    public const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022';
    public const ENDPOINT = 'https://api.anthropic.com/v1/messages';

    public function key(): string
    {
        return 'anthropic';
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

        AiJsonValidator::assertHttpsEndpoint(self::ENDPOINT, $this->key());

        $contentBlocks = [];
        if ($binaryContent !== null && $mimeType !== null) {
            if ($mimeType === 'application/pdf') {
                $contentBlocks[] = [
                    'type' => 'document',
                    'source' => [
                        'type' => 'base64',
                        'media_type' => 'application/pdf',
                        'data' => base64_encode($binaryContent),
                    ],
                ];
            } elseif (str_starts_with($mimeType, 'image/')) {
                $contentBlocks[] = [
                    'type' => 'image',
                    'source' => [
                        'type' => 'base64',
                        'media_type' => $mimeType,
                        'data' => base64_encode($binaryContent),
                    ],
                ];
            } else {
                throw new AiProviderException(
                    'AI_INVALID_MEDIA',
                    'Unsupported media MIME type for Anthropic adapter.',
                    422,
                    $this->key(),
                    $model
                );
            }
        }
        $contentBlocks[] = ['type' => 'text', 'text' => $userPrompt];

        $payload = [
            'model' => $model,
            'max_tokens' => 4096,
            'temperature' => 0.1,
            'system' => $systemPrompt . "\nRespond with strictly valid JSON only.",
            'messages' => [
                ['role' => 'user', 'content' => $contentBlocks],
            ],
        ];

        [$response, $latencyMs] = $this->executeHttpWithRetry(
            fn () => Http::timeout($timeout)
                ->connectTimeout(min(10, $timeout))
                ->acceptJson()
                ->withHeaders([
                    'x-api-key' => $apiKey,
                    'anthropic-version' => '2023-06-01',
                ])
                ->post(self::ENDPOINT, $payload),
            $config,
            $model,
            $apiKey
        );

        $rawText = (string) ($response->json('content.0.text') ?? '');
        if ($rawText === '') {
            throw new AiProviderException(
                'AI_INVALID_JSON',
                'Anthropic returned no structured content.',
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

        $inputTokens = (int) ($response->json('usage.input_tokens') ?? 0);
        $outputTokens = (int) ($response->json('usage.output_tokens') ?? 0);

        return new AiProviderResponse(
            data: $validated,
            provider: $this->key(),
            model: $model,
            inputTokens: $inputTokens,
            outputTokens: $outputTokens,
            totalTokens: $inputTokens + $outputTokens,
            latencyMs: $latencyMs,
            httpStatus: $response->status(),
        );
    }
}
