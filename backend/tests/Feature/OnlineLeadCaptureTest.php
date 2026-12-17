<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\LeadWebhookLog;
use App\Models\NotificationRecord;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OnlineLeadCaptureTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
    }

    private function adminHeaders(): array
    {
        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ]);
        $res->assertStatus(200);
        return ['Authorization' => 'Bearer ' . $res->json('data.access_token')];
    }

    private function configureAllPlatforms(array $headers): void
    {
        $this->putJson('/api/v1/lead-integrations/settings', [
            'meta' => [
                'enabled' => true,
                'verify_token' => 'meta-verify-123',
                'app_secret' => 'meta-app-secret-xyz',
            ],
            'google_ads' => [
                'enabled' => true,
                'google_key' => 'gads-secret-key-123',
            ],
            'justdial' => [
                'enabled' => true,
                'api_key' => 'jd-secret-key-123',
            ],
            'generic' => [
                'enabled' => true,
                'webhook_secret' => 'generic-secret-123',
            ],
            'assignment_mode' => 'round_robin',
        ], $headers)->assertStatus(200);
    }

    public function test_admin_can_view_and_update_online_lead_settings(): void
    {
        $headers = $this->adminHeaders();
        $this->configureAllPlatforms($headers);

        $res = $this->getJson('/api/v1/lead-integrations/settings', $headers)
            ->assertStatus(200);

        $res->assertJsonPath('data.config.meta.enabled', true);
        $res->assertJsonPath('data.config.meta.has_verify_token', true);
        $res->assertJsonPath('data.config.google_ads.enabled', true);
        $res->assertJsonPath('data.config.google_ads.has_google_key', true);
        $res->assertJsonPath('data.config.justdial.enabled', true);
        $res->assertJsonPath('data.config.generic.enabled', true);
        $res->assertJsonStructure([
            'data' => [
                'webhook_urls' => ['meta', 'google_ads', 'justdial', 'generic', 'traveltriangle', 'indiamart'],
            ],
        ]);
    }

    public function test_google_ads_webhook_captures_lead_and_prevents_duplicates(): void
    {
        $headers = $this->adminHeaders();
        $this->configureAllPlatforms($headers);

        // Wrong key -> 401
        $this->postJson('/api/v1/webhooks/leads/google', [
            'lead_id' => 'gads-001',
            'google_key' => 'wrong-key',
            'user_column_data' => [
                ['column_id' => 'FULL_NAME', 'string_value' => 'Amit Verma'],
                ['column_id' => 'PHONE_NUMBER', 'string_value' => '9876500001'],
            ],
        ])->assertStatus(401);

        // Valid key -> 201
        $payload = [
            'lead_id' => 'gads-001',
            'campaign_id' => '998877',
            'google_key' => 'gads-secret-key-123',
            'user_column_data' => [
                ['column_id' => 'FULL_NAME', 'string_value' => 'Amit Verma'],
                ['column_id' => 'PHONE_NUMBER', 'string_value' => '9876500001'],
                ['column_id' => 'EMAIL', 'string_value' => 'AMIT@EXAMPLE.COM'],
                ['column_id' => 'DESTINATION', 'string_value' => 'Kashmir'],
            ],
        ];

        $res = $this->postJson('/api/v1/webhooks/leads/google', $payload)->assertStatus(201);
        $res->assertJsonPath('data.duplicate', false);
        $leadId = $res->json('data.lead_id');

        $lead = Lead::with('source')->findOrFail($leadId);
        $this->assertSame('Google Ads', $lead->source?->name);
        $this->assertSame('+919876500001', $lead->mobile);
        $this->assertSame('amit@example.com', $lead->email);
        $this->assertSame('Kashmir', $lead->destination_name);
        $this->assertSame('google', $lead->utm_source);
        $this->assertTrue(NotificationRecord::where('related_id', $lead->id)->exists());

        // Duplicate lead_id -> 200 & duplicate=true, no extra lead created
        $dup = $this->postJson('/api/v1/webhooks/leads/google', $payload)->assertStatus(200);
        $dup->assertJsonPath('data.duplicate', true);
        $this->assertSame(1, Lead::where('external_lead_id', 'gads:gads-001')->count());
    }

    public function test_meta_webhook_verification_and_facebook_instagram_lead_capture(): void
    {
        $headers = $this->adminHeaders();
        $this->configureAllPlatforms($headers);

        // Wrong verify token -> 403
        $this->get('/api/v1/webhooks/leads/meta?hub_mode=subscribe&hub_verify_token=bad&hub_challenge=CHAL123')
            ->assertStatus(403);

        // Valid verify token -> 200 plain challenge
        $this->get('/api/v1/webhooks/leads/meta?hub_mode=subscribe&hub_verify_token=meta-verify-123&hub_challenge=CHAL123')
            ->assertStatus(200)
            ->assertSeeText('CHAL123');

        // POST with invalid signature -> 401
        $payload = [
            'object' => 'page',
            'entry' => [[
                'id' => 'page-1',
                'changes' => [[
                    'field' => 'leadgen',
                    'value' => [
                        'leadgen_id' => 'fb-lead-99',
                        'platform' => 'ig',
                        'campaign_name' => 'Bali Honeymoon IG',
                        'field_data' => [
                            ['name' => 'full_name', 'values' => ['Priya Nair']],
                            ['name' => 'phone_number', 'values' => ['+919822223333']],
                            ['name' => 'email', 'values' => ['priya@example.com']],
                            ['name' => 'destination', 'values' => ['Bali']],
                        ],
                    ],
                ]],
            ]],
        ];

        $this->postJson('/api/v1/webhooks/leads/meta', $payload, ['X-Hub-Signature-256' => 'sha256=invalid'])
            ->assertStatus(401);

        // POST with valid signature
        $raw = json_encode($payload, JSON_UNESCAPED_SLASHES);
        $sig = 'sha256=' . hash_hmac('sha256', $raw, 'meta-app-secret-xyz');

        $res = $this->call(
            'POST',
            '/api/v1/webhooks/leads/meta',
            [],
            [],
            [],
            [
                'CONTENT_TYPE' => 'application/json',
                'HTTP_X_HUB_SIGNATURE_256' => $sig,
            ],
            $raw
        );
        $res->assertStatus(200);
        $res->assertJsonPath('data.processed', 1);

        $lead = Lead::with('source')->where('external_lead_id', 'meta:fb-lead-99')->firstOrFail();
        $this->assertSame('Instagram', $lead->source?->name);
        $this->assertSame('Priya Nair', $lead->contact_name);
        $this->assertSame('Bali', $lead->destination_name);
    }

    public function test_justdial_and_travel_portal_webhooks_and_admin_test_simulator(): void
    {
        $headers = $this->adminHeaders();
        $this->configureAllPlatforms($headers);

        // Justdial GET push
        $this->getJson('/api/v1/webhooks/leads/justdial?api_key=jd-secret-key-123&leadid=jd-555&name=Rohan%20Das&mobile=9833334444&city=Manali&category=Honeymoon%20Packages')
            ->assertStatus(201);

        $jdLead = Lead::with('source')->where('external_lead_id', 'jd:jd-555')->firstOrFail();
        $this->assertSame('Justdial', $jdLead->source?->name);
        $this->assertSame('Manali', $jdLead->destination_name);

        // TravelTriangle generic inbound webhook
        $this->postJson('/api/v1/webhooks/leads/inbound/TravelTriangle', [
            'external_lead_id' => 'tt-777',
            'contact_name' => 'Sneha Kapoor',
            'mobile' => '9844445555',
            'destination' => 'Kerala',
            'adults' => 4,
            'budget' => 85000,
        ], ['X-Webhook-Secret' => 'generic-secret-123'])->assertStatus(201);

        $ttLead = Lead::with('source')->where('external_lead_id', 'traveltriangle:tt-777')->firstOrFail();
        $this->assertSame('TravelTriangle', $ttLead->source?->name);
        $this->assertSame(4, $ttLead->adults);

        // Admin Test Simulator + Logs check
        $this->postJson('/api/v1/lead-integrations/test', [
            'provider' => 'indiamart',
            'contact_name' => 'Vikram Test',
            'mobile' => '9855556666',
            'destination' => 'Ladakh',
        ], $headers)->assertStatus(201);

        $logs = $this->getJson('/api/v1/lead-integrations/logs', $headers)->assertStatus(200);
        $this->assertGreaterThanOrEqual(3, count($logs->json('data')));
        $this->assertTrue(LeadWebhookLog::where('provider', 'justdial')->where('status', 'processed')->exists());
    }
}
