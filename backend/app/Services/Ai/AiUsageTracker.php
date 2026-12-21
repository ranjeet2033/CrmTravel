<?php

namespace App\Services\Ai;

use App\Models\AiUsageLog;
use App\Models\User;
use App\Services\Ai\Exceptions\AiProviderException;

class AiUsageTracker
{
    public function assertWithinLimits(string $companyId, array $limits, string $provider, ?string $model): void
    {
        $dailyLimit = isset($limits['daily_requests']) ? (int) $limits['daily_requests'] : 0;
        $monthlyLimit = isset($limits['monthly_requests']) ? (int) $limits['monthly_requests'] : 0;

        if ($dailyLimit > 0) {
            $todayCount = AiUsageLog::where('company_id', $companyId)
                ->where('created_at', '>=', now()->startOfDay())
                ->where('feature', '!=', 'connection_test')
                ->count();
            if ($todayCount >= $dailyLimit) {
                throw new AiProviderException(
                    'AI_REQUEST_LIMIT_EXCEEDED',
                    "Daily AI request limit ({$dailyLimit}) has been reached for your organization.",
                    429,
                    $provider,
                    $model
                );
            }
        }

        if ($monthlyLimit > 0) {
            $monthCount = AiUsageLog::where('company_id', $companyId)
                ->where('created_at', '>=', now()->startOfMonth())
                ->where('feature', '!=', 'connection_test')
                ->count();
            if ($monthCount >= $monthlyLimit) {
                throw new AiProviderException(
                    'AI_REQUEST_LIMIT_EXCEEDED',
                    "Monthly AI request limit ({$monthlyLimit}) has been reached for your organization.",
                    429,
                    $provider,
                    $model
                );
            }
        }
    }

    public function estimateCostUsd(int $inputTokens, int $outputTokens, ?array $pricing): ?string
    {
        if (!$pricing) {
            return null;
        }
        $inPerMillion = isset($pricing['input_per_1m_usd']) ? (float) $pricing['input_per_1m_usd'] : null;
        $outPerMillion = isset($pricing['output_per_1m_usd']) ? (float) $pricing['output_per_1m_usd'] : null;
        if ($inPerMillion === null && $outPerMillion === null) {
            return null;
        }
        $cost = (($inputTokens / 1_000_000) * ($inPerMillion ?? 0.0))
            + (($outputTokens / 1_000_000) * ($outPerMillion ?? 0.0));
        return number_format($cost, 6, '.', '');
    }

    /**
     * Never accepts raw documents, base64 images, or API credentials in metadata.
     */
    public function record(
        string $companyId,
        ?User $actor,
        string $feature,
        string $provider,
        ?string $model,
        string $status,
        int $inputTokens = 0,
        int $outputTokens = 0,
        int $totalTokens = 0,
        int $latencyMs = 0,
        ?string $errorCode = null,
        ?array $pricing = null,
        ?array $safeMetadata = null
    ): AiUsageLog {
        $resolvedTotal = $totalTokens > 0 ? $totalTokens : ($inputTokens + $outputTokens);
        $cost = $this->estimateCostUsd($inputTokens, $outputTokens, $pricing);

        return AiUsageLog::create([
            'company_id' => $companyId,
            'user_id' => $actor?->id,
            'feature' => $feature,
            'provider' => $provider,
            'model' => $model,
            'input_tokens' => max(0, $inputTokens),
            'output_tokens' => max(0, $outputTokens),
            'total_tokens' => max(0, $resolvedTotal),
            'estimated_cost_usd' => $cost,
            'latency_ms' => max(0, $latencyMs),
            'status' => $status,
            'error_code' => $errorCode,
            'metadata_json' => $safeMetadata,
        ]);
    }

    public function summaryForCompany(string $companyId, int $recentLimit = 20): array
    {
        $limit = max(1, min(100, $recentLimit));
        $monthQuery = AiUsageLog::where('company_id', $companyId)
            ->where('created_at', '>=', now()->startOfMonth());

        $todayCount = AiUsageLog::where('company_id', $companyId)
            ->where('created_at', '>=', now()->startOfDay())
            ->where('feature', '!=', 'connection_test')
            ->count();

        $monthTotals = (clone $monthQuery)
            ->selectRaw("COUNT(*) as total_requests, SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as success_requests, SUM(CASE WHEN status != 'success' THEN 1 ELSE 0 END) as failed_requests, COALESCE(SUM(input_tokens), 0) as input_tokens, COALESCE(SUM(output_tokens), 0) as output_tokens, COALESCE(SUM(total_tokens), 0) as total_tokens, SUM(estimated_cost_usd) as estimated_cost_usd, AVG(latency_ms) as avg_latency_ms")
            ->first();

        $recent = AiUsageLog::where('company_id', $companyId)
            ->with('user:id,name')
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get([
                'id',
                'user_id',
                'feature',
                'provider',
                'model',
                'input_tokens',
                'output_tokens',
                'total_tokens',
                'estimated_cost_usd',
                'latency_ms',
                'status',
                'error_code',
                'created_at',
            ]);

        return [
            'period' => now()->format('Y-m'),
            'today_requests' => $todayCount,
            'month_requests' => (int) ($monthTotals?->total_requests ?? 0),
            'success_requests' => (int) ($monthTotals?->success_requests ?? 0),
            'failed_requests' => (int) ($monthTotals?->failed_requests ?? 0),
            'input_tokens' => (int) ($monthTotals?->input_tokens ?? 0),
            'output_tokens' => (int) ($monthTotals?->output_tokens ?? 0),
            'total_tokens' => (int) ($monthTotals?->total_tokens ?? 0),
            'estimated_cost_usd' => $monthTotals?->estimated_cost_usd !== null
                ? number_format((float) $monthTotals->estimated_cost_usd, 6, '.', '')
                : null,
            'avg_latency_ms' => (int) round((float) ($monthTotals?->avg_latency_ms ?? 0)),
            'recent_logs' => $recent,
        ];
    }
}
