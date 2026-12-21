<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Ai\AiProviderManager;
use App\Services\Ai\AiUsageTracker;
use App\Services\Ai\Exceptions\AiProviderException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AiSettingsController extends Controller
{
    public function __construct(
        private readonly AiProviderManager $aiManager,
        private readonly AiUsageTracker $usageTracker,
    ) {}

    public function show(Request $request): JsonResponse
    {
        $companyId = $this->tenantCompanyId($request->user());
        return response()->json([
            'data' => $this->aiManager->getPublicSettings($companyId),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $companyId = $this->tenantCompanyId($request->user());

        $data = $request->validate([
            'enabled' => ['sometimes', 'boolean'],
            'features' => ['sometimes', 'array'],
            'features.document_analyzer' => ['sometimes', 'boolean'],
            'features.card_scanner' => ['sometimes', 'boolean'],
            'active_provider' => ['sometimes', 'in:gemini,openai,anthropic'],
            'execution_mode' => ['sometimes', 'in:sync,queue'],
            'timeout_seconds' => ['sometimes', 'integer', 'min:5', 'max:90'],
            'max_retries' => ['sometimes', 'integer', 'min:0', 'max:2'],
            'limits' => ['sometimes', 'array'],
            'limits.daily_requests' => ['sometimes', 'integer', 'min:0', 'max:100000'],
            'limits.monthly_requests' => ['sometimes', 'integer', 'min:0', 'max:1000000'],
            'providers' => ['sometimes', 'array'],
            'providers.gemini' => ['sometimes', 'array'],
            'providers.gemini.model' => ['nullable', 'string', 'max:80'],
            'providers.gemini.api_key' => ['nullable', 'string', 'max:500'],
            'providers.gemini.clear_api_key' => ['sometimes', 'boolean'],
            'providers.gemini.pricing' => ['sometimes', 'array'],
            'providers.gemini.pricing.input_per_1m_usd' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'providers.gemini.pricing.output_per_1m_usd' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'providers.openai' => ['sometimes', 'array'],
            'providers.openai.model' => ['nullable', 'string', 'max:80'],
            'providers.openai.api_key' => ['nullable', 'string', 'max:500'],
            'providers.openai.clear_api_key' => ['sometimes', 'boolean'],
            'providers.openai.pricing' => ['sometimes', 'array'],
            'providers.openai.pricing.input_per_1m_usd' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'providers.openai.pricing.output_per_1m_usd' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'providers.anthropic' => ['sometimes', 'array'],
            'providers.anthropic.model' => ['nullable', 'string', 'max:80'],
            'providers.anthropic.api_key' => ['nullable', 'string', 'max:500'],
            'providers.anthropic.clear_api_key' => ['sometimes', 'boolean'],
            'providers.anthropic.pricing' => ['sometimes', 'array'],
            'providers.anthropic.pricing.input_per_1m_usd' => ['nullable', 'numeric', 'min:0', 'max:1000'],
            'providers.anthropic.pricing.output_per_1m_usd' => ['nullable', 'numeric', 'min:0', 'max:1000'],
        ]);

        return response()->json([
            'data' => $this->aiManager->updateSettings($companyId, $data, $request->user()),
        ]);
    }

    public function test(Request $request): JsonResponse
    {
        $companyId = $this->tenantCompanyId($request->user());
        $data = $request->validate([
            'provider' => ['nullable', 'in:gemini,openai,anthropic'],
        ]);

        try {
            $res = $this->aiManager->testConnection(
                $companyId,
                $request->user(),
                $data['provider'] ?? null
            );

            return response()->json([
                'data' => [
                    'ok' => true,
                    'provider' => $res->provider,
                    'model' => $res->model,
                    'latency_ms' => $res->latencyMs,
                    'input_tokens' => $res->inputTokens,
                    'output_tokens' => $res->outputTokens,
                    'total_tokens' => $res->totalTokens,
                ],
            ]);
        } catch (AiProviderException $e) {
            return response()->json([
                'code' => $e->errorCode,
                'message' => $e->getMessage(),
                'field_errors' => (object) [],
                'request_id' => $request->header('X-Request-Id'),
            ], $e->httpStatus);
        }
    }

    public function usage(Request $request): JsonResponse
    {
        $companyId = $this->tenantCompanyId($request->user());
        $limit = min(max((int) $request->integer('limit', 20), 1), 100);

        return response()->json([
            'data' => $this->usageTracker->summaryForCompany($companyId, $limit),
        ]);
    }
}
