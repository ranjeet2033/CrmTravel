<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Consent;
use App\Models\IntegrationEvent;
use App\Models\Message;
use App\Models\MessageTemplate;
use App\Models\SystemSetting;
use Illuminate\Support\Facades\Crypt;
use App\Services\AuditService;
use App\Services\CommunicationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class CommunicationController extends Controller
{
    public function __construct(
        private readonly CommunicationService $commService,
        private readonly AuditService $auditService
    ) {}

    public function messages(Request $request): JsonResponse
    {
        $query = $this->scopeCompany(Message::with('template:id,template_name,channel'), $request->user())
            ->orderByDesc('created_at');
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('channel')) {
            $query->where('channel', $request->input('channel'));
        }
        if ($request->filled('related_type')) {
            $query->where('related_type', $request->input('related_type'));
        }
        if ($request->filled('related_id')) {
            $query->where('related_id', $request->input('related_id'));
        }

        $perPage = min(max((int) $request->integer('page_size', 25), 1), 100);
        $paginated = $query->paginate($perPage);

        return response()->json([
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function storeMessage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'recipient' => ['required', 'string', 'max:160'],
            'channel' => ['required', 'in:email,whatsapp,sms,push'],
            'template_id' => ['nullable', 'uuid', 'exists:message_templates,id'],
            'subject' => ['nullable', 'string', 'max:200'],
            'body' => ['required_without:template_id', 'nullable', 'string', 'max:4000'],
            'variables' => ['sometimes', 'array'],
            'related_type' => ['nullable', 'string', 'max:60'],
            'related_id' => ['nullable', 'uuid'],
            'scheduled_at' => ['nullable', 'date'],
        ]);

        $msg = $this->commService->dispatchMessage($data, $request->user());
        return response()->json(['data' => $msg], 201);
    }

    public function retryMessage(Request $request, Message $message): JsonResponse
    {
        $this->ensureSameTenant($message, $request->user());
        $retried = $this->commService->retryMessage($message, $request->user());
        return response()->json(['data' => $retried]);
    }

    // Templates (SCR-147)
    public function templates(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->scopeCompany(MessageTemplate::query(), $request->user())->orderBy('template_name')->get()]);
    }

    public function storeTemplate(Request $request): JsonResponse
    {
        $company = Company::active();
        $data = $request->validate([
            'channel' => ['required', 'in:email,whatsapp,sms,push'],
            'template_name' => ['required', 'string', 'max:100'],
            'subject' => ['nullable', 'string', 'max:200'],
            'body' => ['required', 'string', 'max:4000'],
            'provider_template_id' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'in:active,draft,archived'],
        ]);

        if (MessageTemplate::where('company_id', $company->id)->where('template_name', $data['template_name'])->exists()) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'template_name' => ['Template name already exists.'],
            ]);
        }

        $tpl = MessageTemplate::create([
            'company_id' => $company->id,
            ...$data,
            'status' => $data['status'] ?? 'active',
        ]);
        $this->auditService->log('message_template.create', 'message_template', $tpl->id, null, $tpl->toArray());
        return response()->json(['data' => $tpl], 201);
    }

    public function updateTemplate(Request $request, MessageTemplate $template): JsonResponse
    {
        $data = $request->validate([
            'subject' => ['nullable', 'string', 'max:200'],
            'body' => ['sometimes', 'string', 'max:4000'],
            'provider_template_id' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'in:active,draft,archived'],
        ]);
        $template->update($data);
        $this->auditService->log('message_template.update', 'message_template', $template->id, null, $template->fresh()->toArray());
        return response()->json(['data' => $template->fresh()]);
    }

    public function consents(): JsonResponse
    {
        return response()->json(['data' => Consent::orderByDesc('captured_at')->limit(100)->get()]);
    }

    public function storeConsent(Request $request): JsonResponse
    {
        $data = $request->validate([
            'subject_type' => ['required', 'in:customer,lead,agent'],
            'subject_id' => ['required', 'uuid'],
            'channel' => ['required', 'in:email,whatsapp,sms,all'],
            'purpose' => ['required', 'string', 'max:100'],
            'opt_in' => ['required', 'boolean'],
            'channel_preference' => ['nullable', 'string', 'max:30'],
            'source' => ['required', 'string', 'max:80'],
        ]);

        $consent = Consent::create([
            'company_id' => Company::active()->id,
            'subject_type' => $data['subject_type'],
            'subject_id' => $data['subject_id'],
            'channel' => $data['channel'],
            'purpose' => $data['purpose'],
            'status' => $data['opt_in'] ? 'granted' : 'revoked',
            'opt_in' => $data['opt_in'],
            'channel_preference' => $data['channel_preference'] ?? $data['channel'],
            'source' => $data['source'],
            'captured_at' => now(),
        ]);

        $this->auditService->log('consent.update', 'consent', $consent->id, null, $consent->toArray());
        return response()->json(['data' => $consent], 201);
    }

    // Authenticated Webhooks (X-26, X-27)
    public function handleWebhook(Request $request, string $provider): JsonResponse
    {
        if (!in_array($provider, ['whatsapp', 'email', 'sms'], true)) {
            throw new HttpException(404, 'Unknown webhook provider.');
        }

        $expectedSecret = (string) config('services.webhook.secret');
        $setting = SystemSetting::where('company_id', Company::active()->id)
            ->where('key', 'integration_credentials')
            ->first();
        if (!empty($setting?->value['webhook']['secret_encrypted'])) {
            $expectedSecret = Crypt::decryptString($setting->value['webhook']['secret_encrypted']);
        }
        $provided = (string) $request->header('X-Webhook-Secret', '');
        if ($provided === '' || !hash_equals($expectedSecret, $provided)) {
            throw new HttpException(401, 'Unauthorized webhook signature.');
        }

        $data = $request->validate([
            'provider_ref' => ['required', 'string', 'max:120'],
            'event_type' => ['required', 'string', 'max:60'],
            'message_id' => ['nullable', 'string', 'max:60'],
            'delivery_status' => ['nullable', 'in:sent,delivered,failed'],
        ]);

        // X-27: Duplicate callback processed once
        $existing = IntegrationEvent::where('provider_ref', $data['provider_ref'])->first();
        if ($existing) {
            return response()->json([
                'data' => [
                    'provider_ref' => $data['provider_ref'],
                    'duplicate' => true,
                    'status' => 'duplicate_ignored',
                ],
            ]);
        }

        $event = IntegrationEvent::create([
            'company_id' => Company::active()->id,
            'provider' => $provider,
            'event_type' => $data['event_type'],
            'provider_ref' => $data['provider_ref'],
            'payload_hash' => hash('sha256', (string) $request->getContent()),
            'processed_at' => now(),
            'status' => 'processed',
        ]);

        if (!empty($data['message_id']) && !empty($data['delivery_status'])) {
            Message::where('message_id', $data['message_id'])->update(['status' => $data['delivery_status']]);
        }

        return response()->json([
            'data' => [
                'id' => $event->id,
                'provider_ref' => $event->provider_ref,
                'duplicate' => false,
                'status' => 'processed',
            ],
        ]);
    }

    public function integrationHealth(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = $this->tenantCompanyId($user);

        $setting = SystemSetting::when($companyId, fn ($q) => $q->where('company_id', $companyId))
            ->where('key', 'integration_credentials')
            ->first();
        $creds = is_array($setting?->value) ? $setting->value : [];

        $hasWhatsApp = !empty($creds['whatsapp_phone_number_id']) || !empty($creds['whatsapp_access_token']) || !empty(config('services.whatsapp.token'));
        $hasEmail = !empty($creds['smtp_host']) || !empty(config('mail.mailers.smtp.host'));
        $hasSms = !empty($creds['sms_api_key']) || !empty(config('services.sms.key'));

        $failedCount = $this->scopeCompany(Message::where('status', 'failed'), $user)->count();
        $queuedCount = $this->scopeCompany(Message::whereIn('status', ['queued', 'scheduled']), $user)->count();
        $webhookQuery = IntegrationEvent::where('status', 'processed');
        if ($companyId) {
            $webhookQuery->where('company_id', $companyId);
        }

        return response()->json([
            'data' => [
                'adapters' => [
                    ['provider' => 'whatsapp', 'status' => $hasWhatsApp ? 'healthy' : 'unconfigured', 'mode' => 'queued'],
                    ['provider' => 'email', 'status' => $hasEmail ? 'healthy' : 'unconfigured', 'mode' => 'queued'],
                    ['provider' => 'sms', 'status' => $hasSms ? 'healthy' : 'unconfigured', 'mode' => 'queued'],
                ],
                'failed_messages_count' => $failedCount,
                'queued_messages_count' => $queuedCount,
                'processed_webhooks_count' => $webhookQuery->count(),
            ],
        ]);
    }
}
