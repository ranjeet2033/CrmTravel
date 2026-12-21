<?php

namespace Tests\Feature;

use App\Models\AiUsageLog;
use App\Models\AuditLog;
use App\Models\Company;
use App\Models\Role;
use App\Models\SystemSetting;
use App\Models\User;
use App\Services\Ai\AiProviderManager;
use App\Services\Ai\Exceptions\AiProviderException;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AiInfrastructureTest extends TestCase
{
    use RefreshDatabase;

    private User $adminA;
    private string $tokenA;
    private Company $companyA;

    private User $salesA;
    private string $salesTokenA;

    private User $adminB;
    private string $tokenB;
    private Company $companyB;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);

        $this->adminA = User::where('email', 'admin@justtours.in')->firstOrFail();
        $this->companyA = Company::findOrFail($this->adminA->company_id);
        $this->tokenA = $this->loginAndToken('admin@justtours.in', 'Admin@2026!');

        $salesRole = Role::where('slug', 'sales_executive')->firstOrFail();
        $this->salesA = User::create([
            'company_id' => $this->companyA->id,
            'name' => 'Sales Restricted',
            'email' => 'sales.ai@justtours.in',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $this->salesA->roles()->attach($salesRole->id, ['is_primary' => true]);
        $this->salesTokenA = $this->loginAndToken('sales.ai@justtours.in', 'Sales@2026!');

        // Second isolated tenant
        $this->companyB = Company::create([
            'legal_name' => 'Tenant B Travels Pvt Ltd',
            'trade_name' => 'Tenant B Travels',
            'state_code' => '07',
            'currency_code' => 'INR',
            'is_active' => true,
        ]);
        $superRoleB = Role::create([
            'company_id' => $this->companyB->id,
            'name' => 'Super Admin B',
            'slug' => 'super_admin',
            'is_system' => true,
        ]);
        $roleA = Role::where('company_id', $this->companyA->id)->where('slug', 'super_admin')->firstOrFail();
        $superRoleB->permissions()->sync($roleA->permissions()->pluck('permissions.id')->all());

        $this->adminB = User::create([
            'company_id' => $this->companyB->id,
            'name' => 'Admin B',
            'email' => 'admin@tenantb.example',
            'password_hash' => Hash::make('TenantB@2026!'),
            'status' => 'active',
        ]);
        $this->adminB->roles()->attach($superRoleB->id, ['is_primary' => true]);
        $this->tokenB = $this->loginAndToken('admin@tenantb.example', 'TenantB@2026!');
    }

    public function test_settings_encrypt_api_keys_mask_responses_and_audit_without_secrets(): void
    {
        $secretKey = 'AIzaSyFakeSecretKeyValue1234567890';

        // Unauthenticated & unauthorized denied
        $this->getJson('/api/v1/ai/settings')->assertStatus(401);
        $this->getJson('/api/v1/ai/settings', ['Authorization' => "Bearer {$this->salesTokenA}"])->assertStatus(403);

        $res = $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
            'execution_mode' => 'sync',
            'timeout_seconds' => 25,
            'max_retries' => 1,
            'limits' => ['daily_requests' => 50, 'monthly_requests' => 500],
            'providers' => [
                'gemini' => [
                    'model' => 'gemini-2.5-flash',
                    'api_key' => $secretKey,
                    'pricing' => [
                        'input_per_1m_usd' => 0.30,
                        'output_per_1m_usd' => 2.50,
                    ],
                ],
            ],
        ], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonPath('data.active_provider', 'gemini')
            ->assertJsonPath('data.is_configured', true)
            ->assertJsonPath('data.execution_mode', 'sync')
            ->assertJsonPath('data.providers.gemini.has_api_key', true)
            ->assertJsonPath('data.providers.gemini.api_key_masked', 'AIza******7890');

        // Plaintext API key must never appear in response, DB setting, or audit log
        $this->assertStringNotContainsString($secretKey, $res->getContent());

        $getRes = $this->getJson('/api/v1/ai/settings', ['Authorization' => "Bearer {$this->tokenA}"])->assertOk();
        $this->assertStringNotContainsString($secretKey, $getRes->getContent());

        $setting = SystemSetting::where('company_id', $this->companyA->id)
            ->where('key', AiProviderManager::SETTING_KEY)
            ->firstOrFail();
        $this->assertStringNotContainsString($secretKey, json_encode($setting->value));
        $this->assertNotEmpty($setting->value['providers']['gemini']['api_key_encrypted']);

        $audit = AuditLog::where('company_id', $this->companyA->id)
            ->where('action', 'ai_settings.update')
            ->firstOrFail();
        $this->assertStringNotContainsString($secretKey, json_encode($audit->after_json));
    }

    public function test_successful_gemini_openai_and_anthropic_responses_track_tokens_and_cost(): void
    {
        $manager = app(AiProviderManager::class);

        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
            'providers' => [
                'gemini' => [
                    'model' => 'gemini-2.5-flash',
                    'api_key' => 'AIzaSyGeminiKeyTest0000001',
                    'pricing' => ['input_per_1m_usd' => 1.0, 'output_per_1m_usd' => 2.0],
                ],
                'openai' => [
                    'model' => 'gpt-4o-mini',
                    'api_key' => 'sk-openaiTestKey000000002',
                ],
                'anthropic' => [
                    'model' => 'claude-3-5-sonnet-20241022',
                    'api_key' => 'sk-ant-testKey0000000003',
                ],
            ],
        ], ['Authorization' => "Bearer {$this->tokenA}"])->assertOk();

        Http::fake([
            'https://generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => ['parts' => [['text' => '{"destination":"Kashmir","days":4}']]],
                ]],
                'usageMetadata' => [
                    'promptTokenCount' => 1000,
                    'candidatesTokenCount' => 500,
                    'totalTokenCount' => 1500,
                ],
            ], 200),
            'https://api.openai.com/*' => Http::response([
                'choices' => [[
                    'message' => ['content' => '{"destination":"Goa","days":3}'],
                ]],
                'usage' => [
                    'prompt_tokens' => 200,
                    'completion_tokens' => 100,
                    'total_tokens' => 300,
                ],
            ], 200),
            'https://api.anthropic.com/*' => Http::response([
                'content' => [['text' => "```json\n{\"destination\":\"Kerala\",\"days\":5}\n```"]],
                'usage' => [
                    'input_tokens' => 400,
                    'output_tokens' => 250,
                ],
            ], 200),
        ]);

        $schema = [
            'type' => 'object',
            'required' => ['destination', 'days'],
            'properties' => [
                'destination' => ['type' => 'string'],
                'days' => ['type' => 'integer'],
            ],
        ];

        $gemRes = $manager->extractStructuredJson(
            $this->companyA->id,
            $this->adminA,
            'document_analyzer',
            'Return JSON.',
            'Analyze itinerary.',
            $schema,
            'fake-pdf-bytes',
            'application/pdf'
        );
        $this->assertSame('Kashmir', $gemRes->data['destination']);
        $this->assertSame(1500, $gemRes->totalTokens);

        $log = AiUsageLog::where('company_id', $this->companyA->id)->where('provider', 'gemini')->firstOrFail();
        $this->assertSame('0.002000', $log->estimated_cost_usd);
        $this->assertStringNotContainsString('fake-pdf-bytes', json_encode($log->metadata_json));

        $oaiRes = $manager->extractStructuredJson(
            $this->companyA->id,
            $this->adminA,
            'card_scanner',
            'Return JSON.',
            'Scan card.',
            $schema,
            'fake-img-bytes',
            'image/jpeg',
            'openai'
        );
        $this->assertSame('Goa', $oaiRes->data['destination']);

        $antRes = $manager->extractStructuredJson(
            $this->companyA->id,
            $this->adminA,
            'document_analyzer',
            'Return JSON.',
            'Analyze PDF.',
            $schema,
            'fake-pdf-bytes',
            'application/pdf',
            'anthropic'
        );
        $this->assertSame('Kerala', $antRes->data['destination']);

        // Confirm API key sent in header, never in query string
        Http::assertSent(function ($req) {
            return str_starts_with($req->url(), 'https://generativelanguage.googleapis.com/')
                && !str_contains($req->url(), 'key=')
                && $req->hasHeader('x-goog-api-key', 'AIzaSyGeminiKeyTest0000001');
        });
    }

    public function test_invalid_json_and_schema_validation_are_rejected(): void
    {
        $this->configureTenantGemini($this->tokenA, true, 'AIzaSyValidTestKey123456789');
        $manager = app(AiProviderManager::class);

        Http::fakeSequence()
            ->push(['candidates' => [['content' => ['parts' => [['text' => '{broken json']]]]]], 200)
            ->push(['candidates' => [['content' => ['parts' => [['text' => '{"wrong_field":123}']]]]]], 200);

        try {
            $manager->extractStructuredJson($this->companyA->id, $this->adminA, 'document_analyzer', 'Sys', 'Usr', []);
            $this->fail('Expected AI_INVALID_JSON exception.');
        } catch (AiProviderException $e) {
            $this->assertSame('AI_INVALID_JSON', $e->errorCode);
        }

        try {
            $manager->extractStructuredJson(
                $this->companyA->id,
                $this->adminA,
                'document_analyzer',
                'Sys',
                'Usr',
                ['type' => 'object', 'required' => ['destination']]
            );
            $this->fail('Expected AI_SCHEMA_VALIDATION_FAILED exception.');
        } catch (AiProviderException $e) {
            $this->assertSame('AI_SCHEMA_VALIDATION_FAILED', $e->errorCode);
        }
    }

    public function test_missing_api_key_and_disabled_feature_block_external_calls(): void
    {
        Http::fake();

        // Disabled by default -> AI_DISABLED (403)
        try {
            app(AiProviderManager::class)->extractStructuredJson(
                $this->companyA->id,
                $this->adminA,
                'document_analyzer',
                'Sys',
                'Usr',
                []
            );
            $this->fail('Expected AI_DISABLED.');
        } catch (AiProviderException $e) {
            $this->assertSame('AI_DISABLED', $e->errorCode);
            $this->assertSame(403, $e->httpStatus);
        }

        // Enabled without key -> AI_KEY_MISSING (422)
        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
        ], ['Authorization' => "Bearer {$this->tokenA}"])->assertOk();

        $this->postJson('/api/v1/ai/settings/test', [], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertStatus(422)
            ->assertJsonPath('code', 'AI_KEY_MISSING');

        Http::assertNothingSent();
    }

    public function test_invalid_credentials_does_not_leak_key_or_return_401(): void
    {
        $secret = 'AIzaSyBadCredsKey9999999999';
        $this->configureTenantGemini($this->tokenA, true, $secret, 1);

        Http::fake([
            '*' => Http::response(['error' => ['message' => "API key invalid: {$secret}"]], 403),
        ]);
        $badRes = $this->postJson('/api/v1/ai/settings/test', [], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertStatus(422)
            ->assertJsonPath('code', 'AI_INVALID_CREDENTIALS');
        $this->assertStringNotContainsString($secret, $badRes->getContent());
    }

    public function test_rate_limit_returns_429_without_retry_storm(): void
    {
        $this->configureTenantGemini($this->tokenA, true, 'AIzaSyRateLimitKey99999999', 1);
        $attempts = 0;
        Http::fake(function () use (&$attempts) {
            $attempts++;
            return Http::response(['error' => ['message' => 'Quota exceeded']], 429);
        });
        $this->postJson('/api/v1/ai/settings/test', [], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertStatus(429)
            ->assertJsonPath('code', 'AI_RATE_LIMITED');
        $this->assertSame(1, $attempts);
    }

    public function test_provider_unavailable_retries_once_and_returns_503(): void
    {
        $this->configureTenantGemini($this->tokenA, true, 'AIzaSyDownKey999999999999', 1);
        $attempts503 = 0;
        Http::fake(function () use (&$attempts503) {
            $attempts503++;
            return Http::response(['error' => ['message' => 'Service down']], 503);
        });
        $this->postJson('/api/v1/ai/settings/test', [], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertStatus(503)
            ->assertJsonPath('code', 'AI_PROVIDER_UNAVAILABLE');
        $this->assertSame(2, $attempts503);
    }

    public function test_timeout_retries_once_and_returns_504(): void
    {
        $this->configureTenantGemini($this->tokenA, true, 'AIzaSyTimeoutKey999999999', 1);
        $attemptsTimeout = 0;
        Http::fake(function () use (&$attemptsTimeout) {
            $attemptsTimeout++;
            throw new ConnectionException('cURL error 28: Operation timed out');
        });
        $this->postJson('/api/v1/ai/settings/test', [], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertStatus(504)
            ->assertJsonPath('code', 'AI_TIMEOUT');
        $this->assertSame(2, $attemptsTimeout);
    }

    public function test_daily_request_limit_and_cross_tenant_isolation(): void
    {
        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
            'limits' => ['daily_requests' => 1, 'monthly_requests' => 10],
            'providers' => [
                'gemini' => ['api_key' => 'AIzaSyTenantAKey1234567890'],
            ],
        ], ['Authorization' => "Bearer {$this->tokenA}"])->assertOk();

        Http::fake([
            '*' => Http::response([
                'candidates' => [['content' => ['parts' => [['text' => '{"ok":true}']]]]],
                'usageMetadata' => ['promptTokenCount' => 10, 'candidatesTokenCount' => 5, 'totalTokenCount' => 15],
            ], 200),
        ]);

        $manager = app(AiProviderManager::class);
        $manager->extractStructuredJson($this->companyA->id, $this->adminA, 'document_analyzer', 'Sys', 'Usr', []);

        // Second request hits Tenant A daily limit
        try {
            $manager->extractStructuredJson($this->companyA->id, $this->adminA, 'document_analyzer', 'Sys', 'Usr', []);
            $this->fail('Expected AI_REQUEST_LIMIT_EXCEEDED.');
        } catch (AiProviderException $e) {
            $this->assertSame('AI_REQUEST_LIMIT_EXCEEDED', $e->errorCode);
            $this->assertSame(429, $e->httpStatus);
        }

        // Tenant B cannot see Tenant A's credentials, settings, or usage logs
        $this->getJson('/api/v1/ai/settings', ['Authorization' => "Bearer {$this->tokenB}"])
            ->assertOk()
            ->assertJsonPath('data.enabled', false)
            ->assertJsonPath('data.is_configured', false)
            ->assertJsonPath('data.providers.gemini.has_api_key', false);

        $this->getJson('/api/v1/ai/usage', ['Authorization' => "Bearer {$this->tokenB}"])
            ->assertOk()
            ->assertJsonPath('data.month_requests', 0);

        $this->getJson('/api/v1/ai/usage', ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertOk()
            ->assertJsonPath('data.month_requests', 1);
    }

    public function test_per_feature_toggles_isolate_document_analyzer_and_card_scanner(): void
    {
        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'features' => [
                'document_analyzer' => false,
                'card_scanner' => true,
            ],
            'active_provider' => 'gemini',
            'providers' => ['gemini' => ['api_key' => 'AIzaSyFeatureToggleKey1234']],
        ], ['Authorization' => "Bearer {$this->tokenA}"])
            ->assertOk()
            ->assertJsonPath('data.features.document_analyzer', false)
            ->assertJsonPath('data.features.card_scanner', true);

        Http::fake([
            '*' => Http::response([
                'candidates' => [['content' => ['parts' => [['text' => '{"ok":true}']]]]],
                'usageMetadata' => ['promptTokenCount' => 5, 'candidatesTokenCount' => 5, 'totalTokenCount' => 10],
            ], 200),
        ]);

        $manager = app(AiProviderManager::class);

        // Card scanner works
        $res = $manager->extractStructuredJson($this->companyA->id, $this->adminA, 'card_scanner', 'Sys', 'Usr', []);
        $this->assertTrue($res->data['ok']);

        // Document analyzer blocked independently
        try {
            $manager->extractStructuredJson($this->companyA->id, $this->adminA, 'document_analyzer', 'Sys', 'Usr', []);
            $this->fail('Expected AI_DISABLED for document_analyzer.');
        } catch (AiProviderException $e) {
            $this->assertSame('AI_DISABLED', $e->errorCode);
            $this->assertSame(403, $e->httpStatus);
        }
    }

    private function configureTenantGemini(string $token, bool $enabled, string $apiKey, int $maxRetries = 0): void
    {
        $this->putJson('/api/v1/ai/settings', [
            'enabled' => $enabled,
            'active_provider' => 'gemini',
            'max_retries' => $maxRetries,
            'providers' => [
                'gemini' => ['api_key' => $apiKey],
            ],
        ], ['Authorization' => "Bearer {$token}"])->assertOk();
    }

    private function loginAndToken(string $email, string $password): string
    {
        return $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => $password,
        ])->assertOk()->json('data.access_token');
    }
}
