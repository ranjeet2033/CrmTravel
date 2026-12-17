<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\LeadWebhookLog;
use App\Models\User;
use App\Services\AuditService;
use App\Services\OnlineLeadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class LeadWebhookController extends Controller
{
    public function __construct(
        private readonly OnlineLeadService $onlineLeadService,
        private readonly AuditService $auditService
    ) {}

    /**
     * Meta (Facebook & Instagram) Webhook Verification Challenge.
     */
    public function verifyMeta(Request $request): Response
    {
        $company = Company::active();
        $cfg = $this->onlineLeadService->getRawConfig($company->id);

        $mode = $request->query('hub_mode', $request->query('hub.mode'));
        $token = $request->query('hub_verify_token', $request->query('hub.verify_token'));
        $challenge = (string) $request->query('hub_challenge', $request->query('hub.challenge', ''));

        if ($mode === 'subscribe' && $cfg['meta']['verify_token'] !== '' && hash_equals($cfg['meta']['verify_token'], (string) $token)) {
            return response($challenge, 200)->header('Content-Type', 'text/plain');
        }

        return response('Forbidden', 403);
    }

    /**
     * Meta (Facebook & Instagram) Leadgen Webhook Receiver.
     */
    public function handleMeta(Request $request): JsonResponse
    {
        $result = $this->onlineLeadService->handleMetaWebhook(
            $request->all(),
            $request->getContent(),
            $request->header('X-Hub-Signature-256'),
            $request->ip()
        );

        return response()->json(['data' => $result], 200);
    }

    /**
     * Google Ads Lead Form Extension Webhook Receiver.
     */
    public function handleGoogleAds(Request $request): JsonResponse
    {
        $result = $this->onlineLeadService->handleGoogleAdsWebhook(
            $request->all(),
            $request->ip()
        );

        return response()->json([
            'data' => [
                'duplicate' => $result['duplicate'],
                'lead_no' => $result['lead']->lead_no,
                'lead_id' => $result['lead']->id,
            ],
        ], $result['duplicate'] ? 200 : 201);
    }

    /**
     * Justdial Lead Push Webhook Receiver (supports GET query params or POST body).
     */
    public function handleJustdial(Request $request): JsonResponse
    {
        $payload = array_merge($request->query(), $request->post());
        $headerKey = $request->header('X-Api-Key') ?: $request->header('X-Webhook-Secret');

        $result = $this->onlineLeadService->handleJustdialWebhook(
            $payload,
            $headerKey,
            $request->ip()
        );

        return response()->json([
            'data' => [
                'duplicate' => $result['duplicate'],
                'lead_no' => $result['lead']->lead_no,
                'lead_id' => $result['lead']->id,
            ],
        ], $result['duplicate'] ? 200 : 201);
    }

    /**
     * Generic / Travel Portals Inbound Lead Webhook (TravelTriangle, IndiaMART, Pabbly, Zapier, Landing Pages).
     */
    public function handleGeneric(Request $request, ?string $platform = null): JsonResponse
    {
        $headerSecret = $request->header('X-Webhook-Secret') ?: $request->header('X-Api-Key');

        $result = $this->onlineLeadService->handleGenericWebhook(
            $request->all(),
            $platform,
            $headerSecret,
            $request->ip()
        );

        return response()->json([
            'data' => [
                'duplicate' => $result['duplicate'],
                'lead_no' => $result['lead']->lead_no,
                'lead_id' => $result['lead']->id,
            ],
        ], $result['duplicate'] ? 200 : 201);
    }

    /**
     * Admin: Get Online Lead Integration settings + webhook URLs + assignable users.
     */
    public function getSettings(Request $request): JsonResponse
    {
        $company = Company::active();
        $baseUrl = rtrim($request->getSchemeAndHttpHost(), '/');

        $users = User::where('company_id', $company->id)
            ->where('status', 'active')
            ->orderBy('name')
            ->get(['id', 'name', 'email']);

        return response()->json([
            'data' => [
                'config' => $this->onlineLeadService->getMaskedConfig($company->id),
                'webhook_urls' => [
                    'meta' => "{$baseUrl}/api/v1/webhooks/leads/meta",
                    'google_ads' => "{$baseUrl}/api/v1/webhooks/leads/google",
                    'justdial' => "{$baseUrl}/api/v1/webhooks/leads/justdial",
                    'generic' => "{$baseUrl}/api/v1/webhooks/leads/inbound",
                    'traveltriangle' => "{$baseUrl}/api/v1/webhooks/leads/inbound/TravelTriangle",
                    'indiamart' => "{$baseUrl}/api/v1/webhooks/leads/inbound/IndiaMART",
                ],
                'assignable_users' => $users,
            ],
        ]);
    }

    /**
     * Admin: Update Online Lead Integration settings.
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $data = $request->validate([
            'meta' => ['sometimes', 'array'],
            'meta.enabled' => ['sometimes', 'boolean'],
            'meta.verify_token' => ['nullable', 'string', 'max:200'],
            'meta.app_secret' => ['nullable', 'string', 'max:200'],
            'meta.page_access_token' => ['nullable', 'string', 'max:500'],
            'google_ads' => ['sometimes', 'array'],
            'google_ads.enabled' => ['sometimes', 'boolean'],
            'google_ads.google_key' => ['nullable', 'string', 'max:200'],
            'justdial' => ['sometimes', 'array'],
            'justdial.enabled' => ['sometimes', 'boolean'],
            'justdial.api_key' => ['nullable', 'string', 'max:200'],
            'generic' => ['sometimes', 'array'],
            'generic.enabled' => ['sometimes', 'boolean'],
            'generic.webhook_secret' => ['nullable', 'string', 'max:200'],
            'assignment_mode' => ['sometimes', 'in:unassigned,fixed_user,round_robin'],
            'auto_assign_user_id' => ['nullable', 'uuid', 'exists:users,id'],
        ]);

        $company = Company::active();
        $updated = $this->onlineLeadService->updateConfig($company->id, $data, $request->user()?->id);

        $this->auditService->log('online_lead_integrations.updated', 'system_setting', $company->id, null, [
            'assignment_mode' => $updated['assignment_mode'],
            'meta_enabled' => $updated['meta']['enabled'],
            'google_ads_enabled' => $updated['google_ads']['enabled'],
            'justdial_enabled' => $updated['justdial']['enabled'],
            'generic_enabled' => $updated['generic']['enabled'],
        ], $request->user());

        return response()->json(['data' => $updated]);
    }

    /**
     * Admin: List recent webhook logs.
     */
    public function logs(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = LeadWebhookLog::where('company_id', $company->id)
            ->with('lead:id,lead_no,contact_name,mobile,status')
            ->orderByDesc('created_at');

        if ($request->filled('provider')) {
            $query->where('provider', $request->input('provider'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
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

    /**
     * Admin: Simulate a test lead for a chosen platform using current saved config.
     */
    public function testCapture(Request $request): JsonResponse
    {
        $data = $request->validate([
            'provider' => ['required', 'in:google_ads,meta,justdial,traveltriangle,indiamart,generic'],
            'contact_name' => ['nullable', 'string', 'max:120'],
            'mobile' => ['nullable', 'string', 'max:20'],
            'destination' => ['nullable', 'string', 'max:120'],
        ]);

        $company = Company::active();
        $cfg = $this->onlineLeadService->getRawConfig($company->id);

        $name = $data['contact_name'] ?: 'Test Online Traveller';
        $mobile = $data['mobile'] ?: ('98' . random_int(10000000, 99999999));
        $destination = $data['destination'] ?: 'Goa';
        $uniq = substr((string) now()->timestamp . random_int(100, 999), -8);

        $provider = $data['provider'];

        if ($provider === 'google_ads') {
            if (!$cfg['google_ads']['enabled']) {
                throw new HttpException(422, 'Enable Google Ads integration first before testing.');
            }
            $res = $this->onlineLeadService->handleGoogleAdsWebhook([
                'lead_id' => 'test-gads-' . $uniq,
                'campaign_id' => '20261217',
                'google_key' => $cfg['google_ads']['google_key'],
                'is_test' => true,
                'user_column_data' => [
                    ['column_id' => 'FULL_NAME', 'string_value' => $name],
                    ['column_id' => 'PHONE_NUMBER', 'string_value' => $mobile],
                    ['column_id' => 'EMAIL', 'string_value' => "test{$uniq}@example.com"],
                    ['column_id' => 'DESTINATION', 'string_value' => $destination],
                ],
            ], $request->ip());

            return response()->json(['data' => ['lead_no' => $res['lead']->lead_no, 'provider' => 'google_ads']], 201);
        }

        if ($provider === 'meta') {
            if (!$cfg['meta']['enabled']) {
                throw new HttpException(422, 'Enable Meta (FB/IG) integration first before testing.');
            }
            $payload = [
                'object' => 'page',
                'entry' => [[
                    'id' => 'test-page',
                    'changes' => [[
                        'field' => 'leadgen',
                        'value' => [
                            'leadgen_id' => 'test-meta-' . $uniq,
                            'platform' => 'fb',
                            'campaign_name' => 'Winter Holiday Campaign',
                            'field_data' => [
                                ['name' => 'full_name', 'values' => [$name]],
                                ['name' => 'phone_number', 'values' => [$mobile]],
                                ['name' => 'email', 'values' => ["test{$uniq}@example.com"]],
                                ['name' => 'destination', 'values' => [$destination]],
                            ],
                        ],
                    ]],
                ]],
            ];
            $raw = json_encode($payload) ?: '{}';
            $sig = $cfg['meta']['app_secret'] !== ''
                ? 'sha256=' . hash_hmac('sha256', $raw, $cfg['meta']['app_secret'])
                : null;
            $res = $this->onlineLeadService->handleMetaWebhook($payload, $raw, $sig, $request->ip());

            return response()->json(['data' => ['lead_no' => $res['leads'][0] ?? null, 'provider' => 'meta']], 201);
        }

        if ($provider === 'justdial') {
            if (!$cfg['justdial']['enabled']) {
                throw new HttpException(422, 'Enable Justdial integration first before testing.');
            }
            $res = $this->onlineLeadService->handleJustdialWebhook([
                'leadid' => 'test-jd-' . $uniq,
                'name' => $name,
                'mobile' => $mobile,
                'email' => "test{$uniq}@example.com",
                'city' => $destination,
                'category' => 'Domestic Tour Packages',
            ], $cfg['justdial']['api_key'], $request->ip());

            return response()->json(['data' => ['lead_no' => $res['lead']->lead_no, 'provider' => 'justdial']], 201);
        }

        if (!$cfg['generic']['enabled']) {
            throw new HttpException(422, 'Enable Generic / Travel Portals integration first before testing.');
        }

        $platformLabel = match ($provider) {
            'traveltriangle' => 'TravelTriangle',
            'indiamart' => 'IndiaMART',
            default => 'Webhook',
        };

        $res = $this->onlineLeadService->handleGenericWebhook([
            'external_lead_id' => 'test-' . $provider . '-' . $uniq,
            'contact_name' => $name,
            'mobile' => $mobile,
            'email' => "test{$uniq}@example.com",
            'destination' => $destination,
            'adults' => 2,
            'campaign' => "{$platformLabel} Test Lead",
        ], $platformLabel, $cfg['generic']['webhook_secret'], $request->ip());

        return response()->json(['data' => ['lead_no' => $res['lead']->lead_no, 'provider' => $provider]], 201);
    }
}
