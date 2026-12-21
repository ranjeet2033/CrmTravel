<?php

namespace App\Services\Ai;

readonly class AiProviderResponse
{
    public function __construct(
        public array $data,
        public string $provider,
        public string $model,
        public int $inputTokens = 0,
        public int $outputTokens = 0,
        public int $totalTokens = 0,
        public int $latencyMs = 0,
        public int $httpStatus = 200,
        public array $warnings = [],
    ) {}
}
