<?php

namespace App\Services\Messaging;

use App\Models\Message;

interface ChannelAdapterInterface
{
    /**
     * @return array{provider_id: string, status: string}
     */
    public function send(Message $message): array;
}
