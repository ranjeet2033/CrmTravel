<?php

namespace App\Services\Ai\Support;

use App\Services\Ai\Exceptions\AiProviderException;
use JsonException;

class AiJsonValidator
{
    public static function decodeJsonObject(
        string $rawText,
        string $provider,
        ?string $model,
        int $latencyMs
    ): array {
        $trimmed = trim($rawText);

        // Defensively unwrap ```json ... ``` fences if a provider wraps structured output.
        if (preg_match('/^```(?:json)?\s*([\s\S]*?)\s*```$/i', $trimmed, $m)) {
            $trimmed = trim($m[1]);
        }

        if ($trimmed === '') {
            throw new AiProviderException(
                'AI_INVALID_JSON',
                'AI provider returned an empty response body.',
                502,
                $provider,
                $model,
                $latencyMs
            );
        }

        try {
            $decoded = json_decode($trimmed, true, 512, JSON_THROW_ON_ERROR);
        } catch (JsonException) {
            throw new AiProviderException(
                'AI_INVALID_JSON',
                'AI provider returned malformed JSON.',
                502,
                $provider,
                $model,
                $latencyMs
            );
        }

        if (!is_array($decoded) || array_is_list($decoded)) {
            throw new AiProviderException(
                'AI_INVALID_JSON',
                'AI provider response must be a JSON object.',
                502,
                $provider,
                $model,
                $latencyMs
            );
        }

        return $decoded;
    }

    /**
     * Validate decoded JSON object against a safe subset of JSON Schema:
     * required, properties.<key>.type (string|integer|number|boolean|array|object|null), enum, max_length.
     */
    public static function validateSchema(
        array $data,
        array $schema,
        string $provider,
        ?string $model,
        int $latencyMs
    ): array {
        $required = $schema['required'] ?? [];
        if (is_array($required)) {
            foreach ($required as $field) {
                if (!is_string($field) || !array_key_exists($field, $data)) {
                    throw new AiProviderException(
                        'AI_SCHEMA_VALIDATION_FAILED',
                        "AI output is missing required field: {$field}.",
                        502,
                        $provider,
                        $model,
                        $latencyMs
                    );
                }
            }
        }

        $properties = $schema['properties'] ?? [];
        if (is_array($properties)) {
            foreach ($properties as $field => $rules) {
                if (!array_key_exists($field, $data) || !is_array($rules)) {
                    continue;
                }
                $value = $data[$field];
                $types = $rules['type'] ?? null;
                if ($types !== null) {
                    $allowedTypes = is_array($types) ? $types : [$types];
                    if (!self::matchesAnyType($value, $allowedTypes)) {
                        throw new AiProviderException(
                            'AI_SCHEMA_VALIDATION_FAILED',
                            "AI output field '{$field}' has an invalid type.",
                            502,
                            $provider,
                            $model,
                            $latencyMs
                        );
                    }
                }

                if (isset($rules['enum']) && is_array($rules['enum']) && $value !== null) {
                    if (!in_array($value, $rules['enum'], true)) {
                        throw new AiProviderException(
                            'AI_SCHEMA_VALIDATION_FAILED',
                            "AI output field '{$field}' contains an unexpected value.",
                            502,
                            $provider,
                            $model,
                            $latencyMs
                        );
                    }
                }

                if (isset($rules['max_length']) && is_string($value) && mb_strlen($value) > (int) $rules['max_length']) {
                    $data[$field] = mb_substr($value, 0, (int) $rules['max_length']);
                }
            }
        }

        return $data;
    }

    public static function maskApiKey(?string $apiKey): ?string
    {
        if ($apiKey === null) {
            return null;
        }
        $clean = trim($apiKey);
        if ($clean === '') {
            return null;
        }
        $len = strlen($clean);
        if ($len <= 8) {
            return str_repeat('*', max(4, $len - 2)) . substr($clean, -2);
        }
        return substr($clean, 0, 4) . str_repeat('*', 6) . substr($clean, -4);
    }

    public static function sanitizeErrorMessage(string $message, ?string $apiKey = null): string
    {
        $sanitized = $message;
        if ($apiKey !== null && $apiKey !== '') {
            $sanitized = str_replace($apiKey, '[REDACTED]', $sanitized);
        }
        $sanitized = preg_replace('/(AIza[0-9A-Za-z_\-]{10,}|sk-[0-9A-Za-z_\-]{10,})/', '[REDACTED]', $sanitized) ?? $sanitized;
        $sanitized = preg_replace('/\s+/', ' ', trim($sanitized)) ?? '';
        return mb_substr($sanitized, 0, 240);
    }

    public static function assertHttpsEndpoint(string $url, string $provider): void
    {
        $parsed = parse_url($url);
        if (($parsed['scheme'] ?? '') !== 'https' || empty($parsed['host'])) {
            throw new AiProviderException(
                'AI_PROVIDER_UNAVAILABLE',
                'AI provider endpoint must use HTTPS.',
                503,
                $provider
            );
        }
    }

    private static function matchesAnyType(mixed $value, array $allowedTypes): bool
    {
        foreach ($allowedTypes as $type) {
            $ok = match ($type) {
                'null' => $value === null,
                'string' => is_string($value),
                'integer' => is_int($value),
                'number' => is_int($value) || is_float($value),
                'boolean' => is_bool($value),
                'array' => is_array($value),
                'object' => is_array($value) && !array_is_list($value),
                default => false,
            };
            if ($ok) {
                return true;
            }
        }
        return false;
    }
}
