<?php

namespace App\Jobs;

use App\Models\AiDocumentJob;
use App\Models\User;
use App\Services\Ai\DocumentItineraryService;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\Ai\Support\AiJsonValidator;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

/**
 * Queue-compatible fallback for AI document analysis when execution_mode='queue'
 * or provider timeout budget exceeds safe PHP max_execution_time on shared hosting.
 *
 * Hostinger compatibility: when QUEUE_CONNECTION=sync (default), AiToolsController
 * runs analysis inline so no permanent queue worker is required. When switched to
 * QUEUE_CONNECTION=database, pair with a 1-minute cron:
 *   php artisan queue:work --stop-when-empty --max-time=50 --tries=1
 */
class ProcessAiDocumentJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 1;
    public int $timeout = 120;

    public function __construct(
        public readonly string $jobId,
        public readonly string $actorUserId,
        public readonly ?string $providerOverride = null,
    ) {}

    public function handle(DocumentItineraryService $docService): void
    {
        $job = AiDocumentJob::find($this->jobId);
        $actor = User::find($this->actorUserId);
        if (!$job || !$actor || $job->status === 'committed') {
            return;
        }

        try {
            $docService->analyzeJob($job, $actor, $this->providerOverride);
        } catch (AiProviderException $e) {
            // DocumentItineraryService already records sanitized status/error_message on AiProviderException.
            $job->refresh();
            if ($job->status !== 'failed') {
                $job->update([
                    'status' => 'failed',
                    'error_message' => mb_substr($e->getMessage(), 0, 500),
                ]);
            }
        } catch (Throwable $e) {
            $job->update([
                'status' => 'failed',
                'error_message' => mb_substr(AiJsonValidator::sanitizeErrorMessage($e->getMessage()), 0, 500),
            ]);
        }
    }
}
