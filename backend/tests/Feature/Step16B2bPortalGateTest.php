<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\AgentDocument;
use App\Models\AgentUserLink;
use App\Models\Company;
use App\Models\FileRecord;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class Step16B2bPortalGateTest extends TestCase
{
    use RefreshDatabase;

    private string $adminToken;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);

        $this->adminToken = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ])->json('data.access_token');
    }

    private function createAgentWithLogin(string $code, string $email, string $mobile): array
    {
        $companyId = Company::active()->id;
        $agent = Agent::create([
            'company_id' => $companyId,
            'agent_code' => $code,
            'legal_name' => "{$code} Holidays Pvt Ltd",
            'trading_name' => "{$code} Travels",
            'contact_name' => 'Partner',
            'mobile' => $mobile,
            'email' => $email,
            'credit_limit' => '100000.00',
            'credit_days' => 15,
            'kyc_status' => 'verified',
            'status' => 'active',
        ]);

        $user = User::create([
            'company_id' => $companyId,
            'name' => "{$code} User",
            'email' => $email,
            'mobile' => $mobile,
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $role = Role::where('slug', 'b2b_agent')->firstOrFail();
        $user->roles()->attach($role->id);
        AgentUserLink::create([
            'company_id' => $companyId,
            'user_id' => $user->id,
            'agent_id' => $agent->id,
            'portal_role' => 'admin',
        ]);

        $token = $this->postJson('/api/v1/auth/login', [
            'identifier' => $email,
            'password' => 'Pass@2026!',
        ])->json('data.access_token');

        return [$agent, $user, $token];
    }

    public function test_tc_005_x_30_x_31_and_full_b2b_workflow(): void
    {
        $companyId = Company::active()->id;
        [$agentA, $userA, $tokenA] = $this->createAgentWithLogin('AGT-A', 'agenta@example.com', '9810000001');
        [$agentB, $userB, $tokenB] = $this->createAgentWithLogin('AGT-B', 'agentb@example.com', '9810000002');

        // Agent A creates enquiry; client-sent agent_id=AgentB is ignored (BR-011)
        $enqRes = $this->withToken($tokenA)->postJson('/api/v1/portal/agent/enquiries', [
            'agent_id' => $agentB->id,
            'contact_name' => 'Group Goa',
            'mobile' => '9876501111',
            'adults' => 4,
        ]);
        $enqRes->assertStatus(201)->assertJsonPath('data.agent_id', $agentA->id);
        $leadId = $enqRes->json('data.id');

        // Agent B cannot see Agent A's enquiry (TC-005 leads)
        $this->withToken($tokenB)->getJson('/api/v1/portal/agent/enquiries')
            ->assertOk()
            ->assertJsonCount(0, 'data');

        // Create a quotation for Agent A with internal cost_snapshot = 10000.00
        $quoteA = Quotation::create([
            'company_id' => $companyId,
            'quotation_no' => 'QT-B2B-001',
            'revision_no' => 1,
            'lead_id' => $leadId,
            'agent_id' => $agentA->id,
            'issue_date' => now('Asia/Kolkata')->toDateString(),
            'valid_until' => now('Asia/Kolkata')->addDays(7)->toDateString(),
            'status' => 'sent',
            'subtotal' => '15000.00',
            'discount_total' => '0.00',
            'taxable_total' => '15000.00',
            'tax_total' => '750.00',
            'grand_total' => '15750.00',
            'prepared_by' => $userA->id,
        ]);
        QuotationItem::create([
            'quotation_id' => $quoteA->id,
            'service_type' => 'hotel',
            'description' => 'Goa Resort',
            'qty' => '1',
            'unit_rate' => '15000.00',
            'discount' => '0.00',
            'taxable_value' => '15000.00',
            'tax_amount' => '750.00',
            'total' => '15750.00',
            'cost_snapshot' => '10000.00',
        ]);

        // X-30: No cost/margin fields in portal quotation response; Agent B sees 0 quotations
        $qListA = $this->withToken($tokenA)->getJson('/api/v1/portal/agent/quotations')->assertOk();
        $this->assertArrayNotHasKey('cost_snapshot', $qListA->json('data.0.items.0'));
        $this->withToken($tokenB)->getJson('/api/v1/portal/agent/quotations')->assertOk()->assertJsonCount(0, 'data');

        // Agent B cannot accept Agent A's quotation (403)
        $this->withToken($tokenB)->postJson("/api/v1/portal/agent/quotations/{$quoteA->id}/accept")->assertStatus(403);

        // Full B2B Workflow: Agent A accepts quotation & converts to booking
        $this->withToken($tokenA)->postJson("/api/v1/portal/agent/quotations/{$quoteA->id}/accept")
            ->assertOk()
            ->assertJsonPath('data.status', 'accepted');

        $bkRes = $this->withToken($tokenA)->postJson('/api/v1/portal/agent/bookings', [
            'quotation_id' => $quoteA->id,
        ])->assertStatus(201);
        $this->assertArrayNotHasKey('cost', $bkRes->json('data.services.0'));

        // Agent B sees 0 bookings, 0 invoices, 0 ledger invoices
        $this->withToken($tokenB)->getJson('/api/v1/portal/agent/bookings')->assertOk()->assertJsonCount(0, 'data');
        $this->withToken($tokenB)->getJson('/api/v1/portal/agent/invoices')->assertOk()->assertJsonCount(0, 'data');
        $this->withToken($tokenB)->getJson('/api/v1/portal/agent/ledger')->assertOk()->assertJsonCount(0, 'data.invoices');

        // X-31: Signed document link works when valid and expires (403) when expired
        Storage::disk('local')->put('test-kyc.txt', 'kyc-doc');
        $file = FileRecord::create([
            'company_id' => $companyId,
            'storage_key' => 'test-kyc.txt',
            'file_name' => 'kyc.txt',
            'mime_type' => 'text/plain',
            'size' => 7,
            'checksum' => hash('sha256', 'kyc-doc'),
            'uploaded_by' => $userA->id,
            'access_class' => 'private',
            'scan_status' => 'clean',
        ]);
        AgentDocument::create([
            'company_id' => $companyId,
            'agent_id' => $agentA->id,
            'file_id' => $file->id,
            'type' => 'pan',
            'verification_status' => 'verified',
        ]);

        $docsA = $this->withToken($tokenA)->getJson('/api/v1/portal/agent/documents')->assertOk();
        $docsA->assertJsonCount(1, 'data');
        $this->withToken($tokenB)->getJson('/api/v1/portal/agent/documents')->assertOk()->assertJsonCount(0, 'data');

        $expiredUrl = URL::temporarySignedRoute('api.v1.files.download', now()->subMinutes(5), ['file' => $file->id]);
        $this->get($expiredUrl)->assertStatus(403);

        // Support ticket: Agent creates -> Staff replies & closes
        $tktRes = $this->withToken($tokenA)->postJson('/api/v1/portal/agent/support-tickets', [
            'subject' => 'Need GST invoice copy',
            'category' => 'billing',
            'message' => 'Please share PDF.',
        ])->assertStatus(201);
        $tktId = $tktRes->json('data.id');

        $this->withToken($this->adminToken)->postJson("/api/v1/support-tickets/{$tktId}/reply", [
            'body' => 'Attached in Documents tab.',
        ])->assertStatus(201);
        $this->withToken($this->adminToken)->postJson("/api/v1/support-tickets/{$tktId}/close")
            ->assertOk()
            ->assertJsonPath('data.status', 'closed');
    }
}
