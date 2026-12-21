<?php

namespace App\Services\Ai\Contracts;

use App\Services\Ai\AiProviderResponse;

interface AiProviderInterface
{
    public function key(): string;

    public function defaultModel(): string;

    /**
     * Send a prompt (and optional document/image bytes) over HTTPS and return validated structured JSON metadata.
     */
    public function extractStructuredJson(
        string $systemPrompt,
        string $userPrompt,
        array $schema,
        array $config,
        ?string $binaryContent = null,
        ?string $mimeType = null
    ): AiProviderResponse;

    /**
     * Perform a minimal JSON roundtrip check against the configured HTTPS endpoint.
     */
    public function testConnection(array $config): AiProviderResponse;
}
