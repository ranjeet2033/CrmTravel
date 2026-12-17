<?php

namespace App\Services;

use App\Models\Company;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadSource;
use App\Models\LeadWebhookLog;
use App\Models\NotificationRecord;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class OnlineLeadService
{
    public const SETTING_KEY = 'online_lead_integrations';

    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly NumberingService $numberingService
    ) {}

    public function getRawConfig(string $companyId): array
    {
        $row = SystemSetting::where('company_id', $companyId)
            ->where('key', self::SETTING_KEY)
            ->first();

        $val = is_array($row?->value) ? $row->value : [];

        return [
            'meta' => [
                'enabled' => (bool) ($val['meta']['enabled'] ?? false),
                'verify_token' => $this->decryptValue($val['meta']['verify_token_enc'] ?? null),
                'app_secret' => $this->decryptValue($val['meta']['app_secret_enc'] ?? null),
                'page_access_token' => $this->decryptValue($val['meta']['page_access_token_enc'] ?? null),
            ],
            'google_ads' => [
                'enabled' => (bool) ($val['google_ads']['enabled'] ?? false),
                'google_key' => $this->decryptValue($val['google_ads']['google_key_enc'] ?? null),
            ],
            'justdial' => [
                'enabled' => (bool) ($val['justdial']['enabled'] ?? false),
                'api_key' => $this->decryptValue($val['justdial']['api_key_enc'] ?? null),
            ],
            'generic' => [
                'enabled' => (bool) ($val['generic']['enabled'] ?? true),
                'webhook_secret' => $this->decryptValue($val['generic']['webhook_secret_enc'] ?? null),
            ],
            'assignment_mode' => $val['assignment_mode'] ?? 'unassigned',
            'auto_assign_user_id' => $val['auto_assign_user_id'] ?? null,
        ];
    }

    public function getMaskedConfig(string $companyId): array
    {
        $cfg = $this->getRawConfig($companyId);

        return [
            'meta' => [
                'enabled' => $cfg['meta']['enabled'],
                'has_verify_token' => $cfg['meta']['verify_token'] !== '',
                'verify_token_preview' => $this->mask($cfg['meta']['verify_token']),
                'has_app_secret' => $cfg['meta']['app_secret'] !== '',
                'has_page_access_token' => $cfg['meta']['page_access_token'] !== '',
            ],
            'google_ads' => [
                'enabled' => $cfg['google_ads']['enabled'],
                'has_google_key' => $cfg['google_ads']['google_key'] !== '',
                'google_key_preview' => $this->mask($cfg['google_ads']['google_key']),
            ],
            'justdial' => [
                'enabled' => $cfg['justdial']['enabled'],
                'has_api_key' => $cfg['justdial']['api_key'] !== '',
                'api_key_preview' => $this->mask($cfg['justdial']['api_key']),
            ],
            'generic' => [
                'enabled' => $cfg['generic']['enabled'],
                'has_webhook_secret' => $cfg['generic']['webhook_secret'] !== '',
                'webhook_secret_preview' => $this->mask($cfg['generic']['webhook_secret']),
            ],
            'assignment_mode' => $cfg['assignment_mode'],
            'auto_assign_user_id' => $cfg['auto_assign_user_id'],
        ];
    }

    public function updateConfig(string $companyId, array $input, ?string $userId = null): array
    {
        $existing = SystemSetting::where('company_id', $companyId)
            ->where('key', self::SETTING_KEY)
            ->first();
        $val = is_array($existing?->value) ? $existing->value : [];

        if (isset($input['meta'])) {
            $val['meta']['enabled'] = (bool) ($input['meta']['enabled'] ?? ($val['meta']['enabled'] ?? false));
            if (!empty($input['meta']['verify_token'])) {
                $val['meta']['verify_token_enc'] = Crypt::encryptString($input['meta']['verify_token']);
            }
            if (!empty($input['meta']['app_secret'])) {
                $val['meta']['app_secret_enc'] = Crypt::encryptString($input['meta']['app_secret']);
            }
            if (!empty($input['meta']['page_access_token'])) {
                $val['meta']['page_access_token_enc'] = Crypt::encryptString($input['meta']['page_access_token']);
            }
        }

        if (isset($input['google_ads'])) {
            $val['google_ads']['enabled'] = (bool) ($input['google_ads']['enabled'] ?? ($val['google_ads']['enabled'] ?? false));
            if (!empty($input['google_ads']['google_key'])) {
                $val['google_ads']['google_key_enc'] = Crypt::encryptString($input['google_ads']['google_key']);
            }
        }

        if (isset($input['justdial'])) {
            $val['justdial']['enabled'] = (bool) ($input['justdial']['enabled'] ?? ($val['justdial']['enabled'] ?? false));
            if (!empty($input['justdial']['api_key'])) {
                $val['justdial']['api_key_enc'] = Crypt::encryptString($input['justdial']['api_key']);
            }
        }

        if (isset($input['generic'])) {
            $val['generic']['enabled'] = (bool) ($input['generic']['enabled'] ?? ($val['generic']['enabled'] ?? true));
            if (!empty($input['generic']['webhook_secret'])) {
                $val['generic']['webhook_secret_enc'] = Crypt::encryptString($input['generic']['webhook_secret']);
            }
        }

        if (array_key_exists('assignment_mode', $input)) {
            $val['assignment_mode'] = $input['assignment_mode'];
        }
        if (array_key_exists('auto_assign_user_id', $input)) {
            $val['auto_assign_user_id'] = $input['auto_assign_user_id'];
        }

        SystemSetting::updateOrCreate(
            ['company_id' => $companyId, 'key' => self::SETTING_KEY],
            ['value' => $val, 'updated_by' => $userId]
        );

        return $this->getMaskedConfig($companyId);
    }

    public function handleMetaWebhook(array $payload, string $rawBody, ?string $signatureHeader, ?string $ip): array
    {
        $company = Company::active();
        $cfg = $this->getRawConfig($company->id);

        if (!$cfg['meta']['enabled']) {
            $this->logWebhook($company->id, 'meta', null, null, 'ignored', 403, 'Meta Lead Ads integration is disabled.', $payload, $ip);
            throw new HttpException(403, 'Meta Lead Ads integration is disabled.');
        }

        $appSecret = $cfg['meta']['app_secret'];
        if ($appSecret !== '') {
            $expected = 'sha256=' . hash_hmac('sha256', $rawBody, $appSecret);
            if (!$signatureHeader || !hash_equals($expected, $signatureHeader)) {
                $this->logWebhook($company->id, 'meta', null, null, 'failed', 401, 'Invalid X-Hub-Signature-256.', $payload, $ip);
                throw new HttpException(401, 'Invalid Meta webhook signature.');
            }
        }

        $results = [];
        $entries = $payload['entry'] ?? [];
        if (!is_array($entries) || count($entries) === 0) {
            $this->logWebhook($company->id, 'meta', null, null, 'ignored', 200, 'No entries in Meta payload.', $payload, $ip);
            return ['processed' => 0, 'leads' => []];
        }

        foreach ($entries as $entry) {
            foreach (($entry['changes'] ?? []) as $change) {
                if (($change['field'] ?? '') !== 'leadgen') {
                    continue;
                }
                $value = $change['value'] ?? [];
                $leadgenId = (string) ($value['leadgen_id'] ?? '');
                $platform = strtolower((string) ($value['platform'] ?? 'fb'));
                $sourceName = $platform === 'ig' ? 'Instagram' : 'Facebook';

                $fieldMap = $this->extractMetaFieldData($value['field_data'] ?? []);
                $adName = $value['ad_name'] ?? null;
                $campaignName = $value['campaign_name'] ?? ($value['adgroup_id'] ?? null);

                // If inline field_data is absent and page_access_token is configured, fetch from Meta Graph API
                if (empty($fieldMap) && $leadgenId !== '' && $cfg['meta']['page_access_token'] !== '') {
                    $graph = $this->fetchMetaLeadFromGraph($leadgenId, $cfg['meta']['page_access_token']);
                    if ($graph) {
                        $fieldMap = $this->extractMetaFieldData($graph['field_data'] ?? []);
                        $campaignName = $graph['campaign_name'] ?? $campaignName;
                        $adName = $graph['ad_name'] ?? $adName;
                        if (!empty($graph['platform']) && strtolower((string) $graph['platform']) === 'ig') {
                            $sourceName = 'Instagram';
                        }
                    }
                }

                $contactName = $fieldMap['full_name']
                    ?? trim(($fieldMap['first_name'] ?? '') . ' ' . ($fieldMap['last_name'] ?? ''))
                    ?: 'Meta Lead';
                $mobile = $fieldMap['phone_number'] ?? ($fieldMap['phone'] ?? ($fieldMap['mobile'] ?? ''));

                if ($mobile === '') {
                    $this->logWebhook($company->id, 'meta', $leadgenId ?: null, null, 'failed', 422, 'Missing phone_number in Meta lead payload.', $value, $ip);
                    continue;
                }

                $res = $this->captureLead($company, [
                    'provider' => 'meta',
                    'source_name' => $sourceName,
                    'external_lead_id' => $leadgenId !== '' ? 'meta:' . $leadgenId : null,
                    'contact_name' => $contactName,
                    'mobile' => $mobile,
                    'email' => $fieldMap['email'] ?? null,
                    'destination_name' => $fieldMap['destination'] ?? ($fieldMap['city'] ?? null),
                    'travel_start' => $fieldMap['travel_date'] ?? null,
                    'adults' => $fieldMap['adults'] ?? 1,
                    'budget' => $fieldMap['budget'] ?? null,
                    'campaign' => $campaignName ?: $adName,
                    'utm_source' => strtolower($sourceName),
                    'utm_medium' => 'paid_social',
                    'utm_campaign' => $campaignName,
                    'special_requirements' => $this->buildExtraNotes($fieldMap, ['full_name', 'first_name', 'last_name', 'phone_number', 'phone', 'mobile', 'email']),
                    'raw_payload' => $value,
                ], $ip);

                $results[] = $res;
            }
        }

        return [
            'processed' => count($results),
            'leads' => array_map(fn ($r) => $r['lead']->lead_no, $results),
        ];
    }

    public function handleGoogleAdsWebhook(array $payload, ?string $ip): array
    {
        $company = Company::active();
        $cfg = $this->getRawConfig($company->id);

        if (!$cfg['google_ads']['enabled']) {
            $this->logWebhook($company->id, 'google_ads', null, null, 'ignored', 403, 'Google Ads integration is disabled.', $payload, $ip);
            throw new HttpException(403, 'Google Ads integration is disabled.');
        }

        $expectedKey = $cfg['google_ads']['google_key'];
        $incomingKey = (string) ($payload['google_key'] ?? '');
        if ($expectedKey !== '' && !hash_equals($expectedKey, $incomingKey)) {
            $this->logWebhook($company->id, 'google_ads', $payload['lead_id'] ?? null, null, 'failed', 401, 'Invalid google_key.', $payload, $ip);
            throw new HttpException(401, 'Invalid Google Ads webhook key.');
        }

        $cols = [];
        foreach (($payload['user_column_data'] ?? []) as $col) {
            $key = strtoupper((string) ($col['column_id'] ?? ($col['column_name'] ?? '')));
            if ($key !== '') {
                $cols[$key] = (string) ($col['string_value'] ?? '');
            }
        }

        $contactName = $cols['FULL_NAME']
            ?? trim(($cols['FIRST_NAME'] ?? '') . ' ' . ($cols['LAST_NAME'] ?? ''))
            ?: 'Google Ads Lead';
        $mobile = $cols['PHONE_NUMBER'] ?? ($cols['MOBILE'] ?? '');
        $leadId = (string) ($payload['lead_id'] ?? '');

        if ($mobile === '') {
            $this->logWebhook($company->id, 'google_ads', $leadId ?: null, null, 'failed', 422, 'Missing PHONE_NUMBER in Google Ads payload.', $payload, $ip);
            throw new HttpException(422, 'Missing PHONE_NUMBER in Google Ads payload.');
        }

        $campaign = isset($payload['campaign_id']) ? 'Google Campaign #' . $payload['campaign_id'] : null;

        return $this->captureLead($company, [
            'provider' => 'google_ads',
            'source_name' => 'Google Ads',
            'external_lead_id' => $leadId !== '' ? 'gads:' . $leadId : null,
            'contact_name' => $contactName,
            'mobile' => $mobile,
            'email' => $cols['EMAIL'] ?? null,
            'destination_name' => $cols['DESTINATION'] ?? ($cols['CITY'] ?? null),
            'travel_start' => $cols['TRAVEL_DATE'] ?? null,
            'adults' => $cols['ADULTS'] ?? 1,
            'budget' => $cols['BUDGET'] ?? null,
            'campaign' => $campaign,
            'utm_source' => 'google',
            'utm_medium' => 'cpc',
            'utm_campaign' => $campaign,
            'special_requirements' => $this->buildExtraNotes($cols, ['FULL_NAME', 'FIRST_NAME', 'LAST_NAME', 'PHONE_NUMBER', 'MOBILE', 'EMAIL']),
            'raw_payload' => $payload,
        ], $ip);
    }

    public function handleJustdialWebhook(array $payload, ?string $headerKey, ?string $ip): array
    {
        $company = Company::active();
        $cfg = $this->getRawConfig($company->id);

        if (!$cfg['justdial']['enabled']) {
            $this->logWebhook($company->id, 'justdial', null, null, 'ignored', 403, 'Justdial integration is disabled.', $payload, $ip);
            throw new HttpException(403, 'Justdial integration is disabled.');
        }

        $expectedKey = $cfg['justdial']['api_key'];
        $incomingKey = (string) ($headerKey ?: ($payload['api_key'] ?? ($payload['secret'] ?? '')));
        if ($expectedKey !== '' && !hash_equals($expectedKey, $incomingKey)) {
            $this->logWebhook($company->id, 'justdial', $payload['leadid'] ?? null, null, 'failed', 401, 'Invalid Justdial API key.', $payload, $ip);
            throw new HttpException(401, 'Invalid Justdial API key.');
        }

        $leadId = (string) ($payload['leadid'] ?? ($payload['lead_id'] ?? ''));
        $contactName = (string) ($payload['name'] ?? ($payload['contact_name'] ?? 'Justdial Lead'));
        $mobile = (string) ($payload['mobile'] ?? ($payload['phone'] ?? ''));

        if ($mobile === '') {
            $this->logWebhook($company->id, 'justdial', $leadId ?: null, null, 'failed', 422, 'Missing mobile/phone in Justdial payload.', $payload, $ip);
            throw new HttpException(422, 'Missing mobile/phone in Justdial payload.');
        }

        $category = $payload['category'] ?? null;
        $city = $payload['city'] ?? ($payload['area'] ?? null);

        return $this->captureLead($company, [
            'provider' => 'justdial',
            'source_name' => 'Justdial',
            'external_lead_id' => $leadId !== '' ? 'jd:' . $leadId : null,
            'contact_name' => $contactName,
            'mobile' => $mobile,
            'email' => $payload['email'] ?? null,
            'destination_name' => $payload['destination'] ?? $city,
            'campaign' => $category,
            'utm_source' => 'justdial',
            'utm_medium' => 'marketplace',
            'utm_campaign' => $category,
            'special_requirements' => trim(implode(' | ', array_filter([
                $category ? "Category: {$category}" : null,
                $city ? "City/Area: {$city}" : null,
                $payload['brancharea'] ?? null,
                $payload['remarks'] ?? null,
            ]))),
            'raw_payload' => $payload,
        ], $ip);
    }

    public function handleGenericWebhook(array $payload, ?string $platform, ?string $headerSecret, ?string $ip): array
    {
        $company = Company::active();
        $cfg = $this->getRawConfig($company->id);

        if (!$cfg['generic']['enabled']) {
            $this->logWebhook($company->id, 'generic', null, null, 'ignored', 403, 'Generic webhook integration is disabled.', $payload, $ip);
            throw new HttpException(403, 'Generic webhook integration is disabled.');
        }

        $expectedSecret = $cfg['generic']['webhook_secret'];
        $incomingSecret = (string) ($headerSecret ?: ($payload['secret'] ?? ($payload['api_key'] ?? '')));
        if ($expectedSecret !== '' && !hash_equals($expectedSecret, $incomingSecret)) {
            $this->logWebhook($company->id, 'generic', null, null, 'failed', 401, 'Invalid webhook secret.', $payload, $ip);
            throw new HttpException(401, 'Invalid webhook secret.');
        }

        $sourceName = $this->resolveGenericSourceName($platform ?: ($payload['source'] ?? ($payload['platform'] ?? 'Webhook')));
        $externalId = (string) ($payload['external_lead_id'] ?? ($payload['lead_id'] ?? ($payload['UNIQUE_QUERY_ID'] ?? ($payload['id'] ?? ''))));
        $contactName = (string) ($payload['contact_name'] ?? ($payload['name'] ?? ($payload['full_name'] ?? ($payload['SENDER_NAME'] ?? 'Online Lead'))));
        $mobile = (string) ($payload['mobile'] ?? ($payload['phone'] ?? ($payload['phone_number'] ?? ($payload['SENDER_MOBILE'] ?? ''))));

        if ($mobile === '') {
            $this->logWebhook($company->id, 'generic', $externalId ?: null, null, 'failed', 422, 'Missing mobile/phone in inbound payload.', $payload, $ip);
            throw new HttpException(422, 'Missing mobile/phone in inbound payload.');
        }

        return $this->captureLead($company, [
            'provider' => $platform ? strtolower($platform) : 'generic',
            'source_name' => $sourceName,
            'external_lead_id' => $externalId !== '' ? strtolower($sourceName) . ':' . $externalId : null,
            'contact_name' => $contactName,
            'mobile' => $mobile,
            'email' => $payload['email'] ?? ($payload['SENDER_EMAIL'] ?? null),
            'destination_name' => $payload['destination_name'] ?? ($payload['destination'] ?? ($payload['city'] ?? ($payload['SUBJECT'] ?? null))),
            'travel_start' => $payload['travel_start'] ?? ($payload['travel_date'] ?? null),
            'travel_end' => $payload['travel_end'] ?? null,
            'adults' => $payload['adults'] ?? 1,
            'children' => $payload['children'] ?? 0,
            'budget' => $payload['budget'] ?? null,
            'campaign' => $payload['campaign'] ?? ($payload['utm_campaign'] ?? null),
            'utm_source' => $payload['utm_source'] ?? strtolower($sourceName),
            'utm_medium' => $payload['utm_medium'] ?? 'webhook',
            'utm_campaign' => $payload['utm_campaign'] ?? ($payload['campaign'] ?? null),
            'special_requirements' => $payload['special_requirements'] ?? ($payload['notes'] ?? ($payload['message'] ?? ($payload['QUERY_MESSAGE'] ?? null))),
            'raw_payload' => $payload,
        ], $ip);
    }

    private function captureLead(Company $company, array $data, ?string $ip): array
    {
        $externalId = $data['external_lead_id'] ?? null;
        if ($externalId) {
            $existing = Lead::where('company_id', $company->id)
                ->where('external_lead_id', $externalId)
                ->first();
            if ($existing) {
                $this->logWebhook($company->id, $data['provider'], $externalId, $existing->id, 'duplicate', 200, 'Duplicate external_lead_id ignored.', $data['raw_payload'] ?? null, $ip);
                return ['duplicate' => true, 'lead' => $existing];
            }
        }

        $source = LeadSource::firstOrCreate(
            ['company_id' => $company->id, 'name' => $data['source_name']],
            ['is_active' => true]
        );

        $normalizedMobile = $this->authService->normalizeMobile((string) $data['mobile']);
        $normalizedEmail = !empty($data['email']) ? $this->authService->normalizeEmail((string) $data['email']) : null;
        $ownerUserId = $this->resolveAutoAssignee($company->id);

        $leadNo = $this->numberingService->nextNumber($company->id, 'lead');

        $travelStart = $this->parseDateOrNull($data['travel_start'] ?? null);
        $travelEnd = $this->parseDateOrNull($data['travel_end'] ?? null);

        $lead = Lead::create([
            'company_id' => $company->id,
            'lead_no' => $leadNo,
            'lead_type' => 'B2C',
            'source_id' => $source->id,
            'external_lead_id' => $externalId,
            'campaign' => isset($data['campaign']) ? Str::limit((string) $data['campaign'], 120, '') : null,
            'utm_source' => isset($data['utm_source']) ? Str::limit((string) $data['utm_source'], 100, '') : null,
            'utm_medium' => isset($data['utm_medium']) ? Str::limit((string) $data['utm_medium'], 100, '') : null,
            'utm_campaign' => isset($data['utm_campaign']) ? Str::limit((string) $data['utm_campaign'], 120, '') : null,
            'contact_name' => Str::limit((string) $data['contact_name'], 180, ''),
            'mobile' => Str::limit($normalizedMobile, 20, ''),
            'email' => $normalizedEmail ? Str::limit($normalizedEmail, 191, '') : null,
            'destination_name' => isset($data['destination_name']) ? Str::limit((string) $data['destination_name'], 180, '') : null,
            'travel_start' => $travelStart,
            'travel_end' => $travelEnd,
            'adults' => max(1, (int) ($data['adults'] ?? 1)),
            'children' => max(0, (int) ($data['children'] ?? 0)),
            'budget' => is_numeric($data['budget'] ?? null) ? (float) $data['budget'] : null,
            'special_requirements' => !empty($data['special_requirements']) ? Str::limit((string) $data['special_requirements'], 1500, '') : null,
            'priority' => 'medium',
            'status' => 'new',
            'owner_user_id' => $ownerUserId,
            'raw_payload' => $data['raw_payload'] ?? null,
            'version' => 1,
        ]);

        LeadActivity::create([
            'lead_id' => $lead->id,
            'type' => 'lead.online_captured',
            'description' => "Online lead {$leadNo} captured from {$data['source_name']}",
            'meta_json' => [
                'provider' => $data['provider'],
                'source' => $data['source_name'],
                'external_lead_id' => $externalId,
                'campaign' => $lead->campaign,
            ],
            'occurred_at' => now(),
        ]);

        $this->auditService->log('lead.online_captured', 'lead', $lead->id, null, [
            'lead_no' => $leadNo,
            'source' => $data['source_name'],
            'provider' => $data['provider'],
            'contact_name' => $lead->contact_name,
        ]);

        $this->notifyTeam($company->id, $lead, $data['source_name'], $ownerUserId);

        $this->logWebhook($company->id, $data['provider'], $externalId, $lead->id, 'processed', 201, null, $data['raw_payload'] ?? null, $ip);

        return ['duplicate' => false, 'lead' => $lead];
    }

    private function resolveAutoAssignee(string $companyId): ?string
    {
        $cfg = $this->getRawConfig($companyId);
        $mode = $cfg['assignment_mode'] ?? 'unassigned';

        if ($mode === 'fixed_user' && !empty($cfg['auto_assign_user_id'])) {
            $user = User::where('company_id', $companyId)
                ->where('id', $cfg['auto_assign_user_id'])
                ->where('status', 'active')
                ->first();
            return $user?->id;
        }

        if ($mode === 'round_robin') {
            $candidates = User::where('company_id', $companyId)
                ->where('status', 'active')
                ->whereHas('roles', function ($q) {
                    $q->whereIn('name', ['Sales Executive', 'Sales Manager', 'Team Lead']);
                })
                ->withCount(['assignedLeads' => function ($q) {
                    $q->whereDate('created_at', today());
                }])
                ->orderBy('assigned_leads_count')
                ->orderBy('id')
                ->first();

            return $candidates?->id;
        }

        return null;
    }

    private function notifyTeam(string $companyId, Lead $lead, string $sourceName, ?string $ownerUserId): void
    {
        $recipients = [];
        if ($ownerUserId) {
            $recipients = [$ownerUserId];
        } else {
            $recipients = User::where('company_id', $companyId)
                ->where('status', 'active')
                ->whereHas('roles', function ($q) {
                    $q->whereIn('name', ['Super Admin', 'Sales Manager']);
                })
                ->limit(5)
                ->pluck('id')
                ->all();
        }

        foreach ($recipients as $userId) {
            NotificationRecord::create([
                'company_id' => $companyId,
                'recipient_user_id' => $userId,
                'channel' => 'in_app',
                'title' => "New {$sourceName} Lead: {$lead->contact_name}",
                'message' => "{$lead->lead_no} ({$lead->mobile})" . ($lead->destination_name ? " - {$lead->destination_name}" : ''),
                'related_type' => 'lead',
                'related_id' => $lead->id,
                'status' => 'unread',
            ]);
        }
    }

    private function logWebhook(
        string $companyId,
        string $provider,
        ?string $externalLeadId,
        ?string $leadId,
        string $status,
        int $httpStatus,
        ?string $errorMessage,
        ?array $payload,
        ?string $ip
    ): void {
        LeadWebhookLog::create([
            'company_id' => $companyId,
            'provider' => $provider,
            'external_lead_id' => $externalLeadId,
            'lead_id' => $leadId,
            'status' => $status,
            'http_status' => $httpStatus,
            'error_message' => $errorMessage,
            'payload' => $payload,
            'ip_address' => $ip,
            'created_at' => now(),
        ]);
    }

    private function fetchMetaLeadFromGraph(string $leadgenId, string $pageAccessToken): ?array
    {
        try {
            $response = Http::timeout(8)->get("https://graph.facebook.com/v20.0/{$leadgenId}", [
                'fields' => 'field_data,created_time,ad_name,campaign_name,platform',
                'access_token' => $pageAccessToken,
            ]);
            if ($response->successful()) {
                return $response->json();
            }
        } catch (\Throwable) {
            // Silently fall back to inline data; logged if phone missing
        }
        return null;
    }

    private function extractMetaFieldData(array $fieldData): array
    {
        $map = [];
        foreach ($fieldData as $item) {
            $name = strtolower((string) ($item['name'] ?? ''));
            $values = $item['values'] ?? [];
            if ($name !== '' && is_array($values) && isset($values[0])) {
                $map[$name] = (string) $values[0];
            }
        }
        return $map;
    }

    private function buildExtraNotes(array $fields, array $excludeKeys): ?string
    {
        $notes = [];
        foreach ($fields as $k => $v) {
            if (in_array($k, $excludeKeys, true) || $v === '') {
                continue;
            }
            $notes[] = "{$k}: {$v}";
        }
        return count($notes) > 0 ? implode(' | ', $notes) : null;
    }

    private function resolveGenericSourceName(string $raw): string
    {
        return match (strtolower(trim($raw))) {
            'google', 'google_ads', 'googleads' => 'Google Ads',
            'fb', 'facebook', 'meta' => 'Facebook',
            'ig', 'instagram' => 'Instagram',
            'jd', 'justdial' => 'Justdial',
            'traveltriangle', 'travel_triangle' => 'TravelTriangle',
            'indiamart', 'india_mart' => 'IndiaMART',
            'website', 'web' => 'Website',
            'whatsapp', 'wa' => 'WhatsApp',
            default => Str::limit(trim($raw) ?: 'Webhook', 80, ''),
        };
    }

    private function parseDateOrNull(mixed $value): ?string
    {
        if (empty($value) || !is_string($value)) {
            return null;
        }
        try {
            return \Carbon\Carbon::parse($value)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }

    private function decryptValue(?string $encrypted): string
    {
        if (!$encrypted) {
            return '';
        }
        try {
            return Crypt::decryptString($encrypted);
        } catch (\Throwable) {
            return '';
        }
    }

    private function mask(string $value): string
    {
        if ($value === '') {
            return '';
        }
        if (strlen($value) <= 4) {
            return str_repeat('*', strlen($value));
        }
        return str_repeat('*', max(4, strlen($value) - 4)) . substr($value, -4);
    }
}
