<?php

namespace App\Jobs;

use App\Models\Message;
use App\Services\Messaging\OmnichannelAdapter;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Throwable;

class DispatchMessageJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function backoff(): array
    {
        return [10, 60, 300];
    }

    public function __construct(public readonly string $messageRecordId) {}

    public function handle(OmnichannelAdapter $adapter): void
    {
        $msg = Message::find($this->messageRecordId);
        if (!$msg) {
            return;
        }

        $msg->increment('attempts');
        try {
            $res = $adapter->send($msg);
            $msg->update([
                'provider_id' => $res['provider_id'],
                'status' => $res['status'],
                'error' => null,
            ]);
        } catch (Throwable $e) {
            $msg->update([
                'status' => 'failed',
                'error' => substr($e->getMessage(), 0, 500),
            ]);
        }
    }
}
