<?php

namespace App\Services\Messaging;

use App\Models\Message;
use Illuminate\Support\Str;
use RuntimeException;

class OmnichannelAdapter implements ChannelAdapterInterface
{
    public function send(Message $message): array
    {
        // Simulated failure trigger for retry/failed-queue testing without exposing secrets
        if (str_contains($message->body, '[SIMULATE_FAIL]') || str_contains($message->recipient, 'fail@')) {
            throw new RuntimeException('Simulated provider delivery timeout.');
        }

        $prefix = strtoupper(substr($message->channel, 0, 2));
        return [
            'provider_id' => $prefix . '-' . strtoupper(Str::random(10)),
            'status' => 'sent',
        ];
    }
}
