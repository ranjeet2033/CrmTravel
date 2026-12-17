<?php

namespace App\Services\Messaging;

use App\Models\Message;
use App\Models\SystemSetting;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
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

        $setting = SystemSetting::where('company_id', $message->company_id)
            ->where('key', 'integration_credentials')
            ->first();
        $creds = is_array($setting?->value) ? $setting->value : [];

        if ($message->channel === 'email') {
            if (!filter_var($message->recipient, FILTER_VALIDATE_EMAIL)) {
                throw new RuntimeException('Invalid recipient email address.');
            }

            $subject = 'JUST Tours CRM Notification';
            $plainBody = $message->body;

            if (preg_match('/^Subject:\s*(.+?)\R{1,2}([\s\S]*)$/u', $message->body, $matches)) {
                $subject = trim($matches[1]) ?: $subject;
                $plainBody = trim($matches[2]);
            }

            $emailCfg = $creds['email'] ?? [];
            if (($emailCfg['mailer'] ?? 'log') === 'smtp' && !empty($emailCfg['host'])) {
                $enc = ($emailCfg['encryption'] ?? 'tls') === 'none' ? null : ($emailCfg['encryption'] ?? 'tls');
                $password = !empty($emailCfg['password_encrypted'])
                    ? Crypt::decryptString($emailCfg['password_encrypted'])
                    : null;

                Config::set('mail.mailers.dynamic_smtp', [
                    'transport' => 'smtp',
                    'host' => $emailCfg['host'],
                    'port' => (int) ($emailCfg['port'] ?? 587),
                    'encryption' => $enc,
                    'username' => $emailCfg['username'] ?? null,
                    'password' => $password,
                    'timeout' => 15,
                ]);

                Mail::mailer('dynamic_smtp')->raw($plainBody, function ($mail) use ($message, $subject, $emailCfg) {
                    if (!empty($emailCfg['from_address'])) {
                        $mail->from($emailCfg['from_address'], $emailCfg['from_name'] ?? 'JUST Tours CRM');
                    }
                    $mail->to($message->recipient)->subject($subject);
                });
            } else {
                Mail::raw($plainBody, function ($mail) use ($message, $subject) {
                    $mail->to($message->recipient)->subject($subject);
                });
            }
        }

        if ($message->channel === 'whatsapp') {
            $digits = preg_replace('/\D+/', '', (string) $message->recipient);
            if (strlen($digits) < 7) {
                throw new RuntimeException('Invalid WhatsApp recipient phone number.');
            }

            $waCfg = $creds['whatsapp'] ?? [];
            if (($waCfg['provider'] ?? 'sandbox') === 'meta_cloud' && !empty($waCfg['phone_number_id']) && !empty($waCfg['api_token_encrypted'])) {
                $token = Crypt::decryptString($waCfg['api_token_encrypted']);
                $resp = Http::withToken($token)->timeout(15)->post(
                    "https://graph.facebook.com/v20.0/{$waCfg['phone_number_id']}/messages",
                    [
                        'messaging_product' => 'whatsapp',
                        'to' => $digits,
                        'type' => 'text',
                        'text' => ['body' => $message->body],
                    ]
                );
                if ($resp->failed()) {
                    throw new RuntimeException('WhatsApp Cloud API error: ' . $resp->body());
                }
                $waId = $resp->json('messages.0.id');
                if ($waId) {
                    return ['provider_id' => $waId, 'status' => 'sent'];
                }
            }
        }

        $prefix = strtoupper(substr($message->channel, 0, 2));
        return [
            'provider_id' => $prefix . '-' . strtoupper(Str::random(10)),
            'status' => 'sent',
        ];
    }
}
