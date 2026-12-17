<?php

namespace App\Services;

use App\Jobs\DispatchMessageJob;
use App\Models\Company;
use App\Models\Consent;
use App\Models\Message;
use App\Models\MessageTemplate;
use App\Models\PushSubscription;
use App\Models\User;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class CommunicationService
{
    public function __construct(private readonly AuditService $auditService) {}

    public function assertConsentAllowed(string $channel, ?string $relatedType, ?string $relatedId): void
    {
        if (!$relatedType || !$relatedId) {
            return;
        }

        // X-25: Opted-out / revoked contact blocked
        $revoked = Consent::where('subject_type', $relatedType)
            ->where('subject_id', $relatedId)
            ->where(function ($q) use ($channel) {
                $q->where('channel', $channel)->orWhere('channel', 'all');
            })
            ->where(function ($q) {
                $q->where('opt_in', false)->orWhere('status', 'revoked');
            })
            ->exists();

        if ($revoked) {
            throw ValidationException::withMessages([
                'recipient' => ["Contact has opted out of {$channel} communications."],
            ]);
        }
    }

    public function renderTemplate(MessageTemplate $tpl, array $variables = []): string
    {
        $body = $tpl->body;
        foreach ($variables as $k => $v) {
            $body = str_replace('{{' . $k . '}}', (string) $v, $body);
        }
        return $body;
    }

    public function dispatchMessage(array $data, ?User $actor = null): Message
    {
        $company = Company::active();
        $channel = $data['channel'];
        $relatedType = $data['related_type'] ?? null;
        $relatedId = $data['related_id'] ?? null;

        $this->assertConsentAllowed($channel, $relatedType, $relatedId);

        $body = $data['body'] ?? '';
        $subject = trim((string) ($data['subject'] ?? ''));
        $templateId = $data['template_id'] ?? null;

        if ($templateId) {
            $tpl = MessageTemplate::findOrFail($templateId);
            if ($tpl->status !== 'active') {
                throw ValidationException::withMessages(['template_id' => ['Message template is not active.']]);
            }
            if ($channel === 'whatsapp' && !$tpl->provider_template_id) {
                throw ValidationException::withMessages(['template_id' => ['WhatsApp template requires an approved provider_template_id.']]);
            }
            $body = $this->renderTemplate($tpl, $data['variables'] ?? []);
            if ($subject === '' && !empty($tpl->subject)) {
                $subject = (string) $tpl->subject;
            }
        }

        if ($channel === 'email' && $subject !== '' && !str_starts_with($body, 'Subject:')) {
            $body = "Subject: {$subject}\n\n{$body}";
        }

        $scheduledAt = $data['scheduled_at'] ?? null;
        $isScheduledFuture = $scheduledAt && strtotime((string) $scheduledAt) > time();

        $msg = Message::create([
            'company_id' => $company->id,
            'message_id' => 'MSG-' . strtoupper(Str::random(10)),
            'recipient' => $data['recipient'],
            'channel' => $channel,
            'template_id' => $templateId,
            'body' => $body,
            'related_type' => $relatedType,
            'related_id' => $relatedId,
            'scheduled_at' => $scheduledAt,
            'status' => $isScheduledFuture ? 'scheduled' : 'queued',
            'attempts' => 0,
            'created_by' => $actor?->id,
        ]);

        if (!$isScheduledFuture) {
            DispatchMessageJob::dispatch($msg->id);
        }

        $this->auditService->log('message.dispatch', 'message', $msg->id, null, [
            'channel' => $channel,
            'recipient' => $msg->recipient,
            'status' => $msg->fresh()->status,
        ]);

        return $msg->fresh('template');
    }

    public function retryMessage(Message $message, User $actor): Message
    {
        if ($message->status !== 'failed') {
            throw new HttpException(400, 'Only failed messages can be retried.');
        }

        $this->assertConsentAllowed($message->channel, $message->related_type, $message->related_id);

        $message->update(['status' => 'queued']);
        DispatchMessageJob::dispatch($message->id);

        $this->auditService->log('message.retry', 'message', $message->id, null, [
            'attempts' => $message->fresh()->attempts,
        ]);

        return $message->fresh('template');
    }

    public function mapsRouteLink(string $origin, string $destination): string
    {
        return 'https://www.google.com/maps/dir/?api=1&origin=' . urlencode($origin) . '&destination=' . urlencode($destination);
    }

    public function sendPushNotification(User $recipient, string $title, string $body, ?string $category = null): ?Message
    {
        $subs = PushSubscription::where('user_id', $recipient->id)->where('is_active', true)->get();
        if ($subs->isEmpty()) {
            return null;
        }

        $eligible = $subs->filter(function (PushSubscription $s) use ($category) {
            $prefs = $s->preferences ?? [];
            if (!empty($prefs['opt_out'])) {
                return false;
            }
            if ($category && array_key_exists($category, $prefs) && $prefs[$category] === false) {
                return false;
            }
            return true;
        });

        if ($eligible->isEmpty()) {
            return null;
        }

        $first = $eligible->first();
        return $this->dispatchMessage([
            'recipient' => $first->endpoint,
            'channel' => 'push',
            'body' => "{$title}: {$body}",
            'related_type' => 'user',
            'related_id' => $recipient->id,
        ], $recipient);
    }
}
