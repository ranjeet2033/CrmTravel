<?php

namespace App\Services\Ai\Providers;

use App\Services\Ai\AiProviderResponse;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\Ai\Support\AiJsonValidator;
use Illuminate\Support\Facades\Http;

class OpenAiProvider extends AbstractHttpAiProvider
{
    public const DEFAULT_MODEL = 'gpt-4o-mini';
    public const ENDPOINT = 'https://api.openai.com/v1/chat/completions';

    public function key(): string
    {
        return 'openai';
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

        $userContent = [['type' => 'text', 'text' => $userPrompt]];
        if ($binaryContent !== null && $mimeType !== null) {
            if (!str_starts_with($mimeType, 'image/')) {
                throw new AiProviderException(
                    'AI_INVALID_MEDIA',
                    'OpenAI chat vision adapter supports image inputs directly; select Gemini or Anthropic for native PDF analysis.',
                    422,
                    $this->key(),
                    $model
                );
            }
            $userContent[] = [
                'type' => 'image_url',
                'image_url' => [
                    'url' => 'data:' . $mimeType . ';base64,' . base64_encode($binaryContent),
                ],
            ];
        }

        $payload = [
            'model' => $model,
            'temperature' => 0.1,
            'response_format' => ['type' => 'json_object'],
            'messages' => [
                ['role' => 'system', 'content' => $systemPrompt],
                ['role' => 'user', 'content' => $userContent],
            ],
        ];

        [$response, $latencyMs] = $this->executeHttpWithRetry(
            fn () => Http::timeout($timeout)
                ->connectTimeout(min(10, $timeout))
                ->acceptJson()
                ->withToken($apiKey)
                ->post(self::ENDPOINT, $payload),
            $config,
            $model,
            $apiKey
        );

        $rawText = (string) ($response->json('choices.0.message.content') ?? '');
        if ($rawText === '') {
            throw new AiProviderException(
                'AI_INVALID_JSON',
                'OpenAI returned no structured content.',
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

        $inputTokens = (int) ($response->json('usage.prompt_tokens') ?? 0);
        $outputTokens = (int) ($response->json('usage.completion_tokens') ?? 0);
        $totalTokens = (int) ($response->json('usage.total_tokens') ?? ($inputTokens + $outputTokens));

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
