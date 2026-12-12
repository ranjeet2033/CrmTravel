<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Consent;
use App\Models\Customer;
use App\Models\IntegrationEvent;
use App\Models\Message;
use App\Models\MessageTemplate;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Step14CommunicationsGateTest extends TestCase
{
    use RefreshDatabase;

    private string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);

        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ]);
        $this->token = $res->json('data.access_token');
    }

    public function test_tc_032_templates_dispatch_failed_retry_and_integration_health(): void
    {
        $tpl = MessageTemplate::where('template_name', 'quotation_send_whatsapp')->firstOrFail();

        // Dispatch with template variables
        $sendRes = $this->withToken($this->token)->postJson('/api/v1/messages', [
            'recipient' => '9876543210',
            'channel' => 'whatsapp',
            'template_id' => $tpl->id,
            'variables' => ['name' => 'Aarav', 'quotation_no' => 'QT-001', 'amount' => '15000.00'],
        ]);
        $sendRes->assertStatus(201)->assertJsonPath('data.status', 'sent');
        $this->assertStringContainsString('Aarav', $sendRes->json('data.body'));

        // Simulated failure -> appears in failed queue -> manual retry
        $failRes = $this->withToken($this->token)->postJson('/api/v1/messages', [
            'recipient' => 'fail@example.com',
            'channel' => 'email',
            'body' => 'Invoice attached [SIMULATE_FAIL]',
        ]);
        $failRes->assertStatus(201)->assertJsonPath('data.status', 'failed');
        $msgId = $failRes->json('data.id');

        $this->withToken($this->token)->getJson('/api/v1/messages?status=failed')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Clear simulated fail trigger and retry
        Message::where('id', $msgId)->update(['recipient' => 'ok@example.com', 'body' => 'Invoice attached']);
        $this->withToken($this->token)->postJson("/api/v1/messages/{$msgId}/retry")
            ->assertOk()
            ->assertJsonPath('data.status', 'sent');

        $this->withToken($this->token)->getJson('/api/v1/integrations/health')
            ->assertOk()
            ->assertJsonPath('data.failed_messages_count', 0);
    }

    public function test_x_25_opted_out_contact_is_blocked(): void
    {
        $companyId = Company::active()->id;
        $customer = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-OPT-01',
            'name' => 'Opt Out Guest',
            'mobile' => '9876540000',
            'email' => 'optout@example.com',
            'status' => 'active',
        ]);

        Consent::create([
            'company_id' => $companyId,
            'subject_type' => 'customer',
            'subject_id' => $customer->id,
            'channel' => 'whatsapp',
            'purpose' => 'transactional',
            'status' => 'revoked',
            'opt_in' => false,
            'source' => 'crm_agent',
            'captured_at' => now(),
        ]);

        // Blocked on WhatsApp
        $this->withToken($this->token)->postJson("/api/v1/customers/{$customer->id}/send-message", [
            'channel' => 'whatsapp',
            'message' => 'Hello!',
        ])->assertStatus(422);

        // Allowed on Email (not opted out)
        $this->withToken($this->token)->postJson("/api/v1/customers/{$customer->id}/send-message", [
            'channel' => 'email',
            'message' => 'Hello via Email!',
        ])->assertOk()->assertJsonPath('data.status', 'sent');
    }

    public function test_x_26_x_27_webhook_authentication_and_idempotent_duplicate_handling(): void
    {
        // X-26: Unauthenticated webhook rejected (401)
        $this->postJson('/api/v1/webhooks/whatsapp', [
            'provider_ref' => 'WA-EVT-100',
            'event_type' => 'delivery_receipt',
        ])->assertStatus(401);

        $this->withHeaders(['X-Webhook-Secret' => 'wrong-secret'])
            ->postJson('/api/v1/webhooks/whatsapp', [
                'provider_ref' => 'WA-EVT-100',
                'event_type' => 'delivery_receipt',
            ])->assertStatus(401);

        // X-27: Valid webhook processed once; duplicate ignored
        $secret = (string) env('WEBHOOK_SECRET', 'justtours-webhook-secret');
        $payload = [
            'provider_ref' => 'WA-EVT-100',
            'event_type' => 'delivery_receipt',
            'delivery_status' => 'delivered',
        ];

        $this->withHeaders(['X-Webhook-Secret' => $secret])
            ->postJson('/api/v1/webhooks/whatsapp', $payload)
            ->assertOk()
            ->assertJsonPath('data.duplicate', false)
            ->assertJsonPath('data.status', 'processed');

        $this->withHeaders(['X-Webhook-Secret' => $secret])
            ->postJson('/api/v1/webhooks/whatsapp', $payload)
            ->assertOk()
            ->assertJsonPath('data.duplicate', true)
            ->assertJsonPath('data.status', 'duplicate_ignored');

        $this->assertEquals(1, IntegrationEvent::where('provider_ref', 'WA-EVT-100')->count());
    }
}
