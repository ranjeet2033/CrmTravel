<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\AgentUserLink;
use App\Models\AuditLog;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Role;
use App\Models\Traveller;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step3AgentsCustomersGateTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
    }

    private function loginAs(string $identifier, string $password): array
    {
        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => $identifier,
            'password' => $password,
        ]);
        $res->assertStatus(200);
        return $res->json('data');
    }

    public function test_duplicate_agent_code_and_gstin_and_invalid_pan_gstin_are_rejected(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        // Invalid PAN & GSTIN
        $this->postJson('/api/v1/agents', [
            'agent_code' => 'AGT-001',
            'legal_name' => 'Bad Tax Travels',
            'trading_name' => 'Bad Tax',
            'contact_name' => 'Amit',
            'mobile' => '+919876543211',
            'email' => 'amit@badtax.in',
            'pan' => 'INVALIDPAN',
            'gstin' => 'BADGSTIN123',
        ], $headers)->assertStatus(422);

        // Valid agent
        $this->postJson('/api/v1/agents', [
            'agent_code' => 'AGT-001',
            'legal_name' => 'Sunrise Travels Pvt Ltd',
            'trading_name' => 'Sunrise Holidays',
            'contact_name' => 'Amit Sharma',
            'mobile' => '+919876543211',
            'email' => 'amit@sunrise.in',
            'pan' => 'AABCS1234K',
            'gstin' => '27AABCS1234K1Z5',
        ], $headers)->assertStatus(201);

        // Duplicate agent_code
        $this->postJson('/api/v1/agents', [
            'agent_code' => 'AGT-001',
            'legal_name' => 'Other Travels',
            'trading_name' => 'Other',
            'contact_name' => 'Ravi',
            'mobile' => '+919876543212',
            'email' => 'ravi@other.in',
        ], $headers)->assertStatus(422);

        // Duplicate GSTIN
        $this->postJson('/api/v1/agents', [
            'agent_code' => 'AGT-002',
            'legal_name' => 'Other Travels',
            'trading_name' => 'Other',
            'contact_name' => 'Ravi',
            'mobile' => '+919876543212',
            'email' => 'ravi@other.in',
            'gstin' => '27AABCS1234K1Z5',
        ], $headers)->assertStatus(422);
    }

    public function test_create_login_creates_b2b_agent_user_and_isolates_organisation(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $a1 = $this->postJson('/api/v1/agents', [
            'agent_code' => 'AGT-101',
            'legal_name' => 'Alpha Holidays Pvt Ltd',
            'trading_name' => 'Alpha Holidays',
            'contact_name' => 'Kiran',
            'mobile' => '+919811111111',
            'email' => 'kiran@alpha.in',
        ], $headers)->assertStatus(201)->json('data');

        $a2 = $this->postJson('/api/v1/agents', [
            'agent_code' => 'AGT-102',
            'legal_name' => 'Beta Holidays Pvt Ltd',
            'trading_name' => 'Beta Holidays',
            'contact_name' => 'Suresh',
            'mobile' => '+919822222222',
            'email' => 'suresh@beta.in',
        ], $headers)->assertStatus(201)->json('data');

        // Verify, approve, add rate, create login, check ledger
        $this->postJson("/api/v1/agents/{$a1['id']}/verify", [], $headers)->assertStatus(200);
        $this->postJson("/api/v1/agents/{$a1['id']}/approve", [], $headers)->assertStatus(200);
        $this->postJson("/api/v1/agents/{$a1['id']}/rates", [
            'rule' => ['markup_percent' => 4.5],
            'effective_from' => '2026-04-01',
        ], $headers)->assertStatus(201);

        $loginRes = $this->postJson("/api/v1/agents/{$a1['id']}/create-login", [
            'password' => 'AgentPass@2026!',
        ], $headers)->assertStatus(201);

        $this->assertEquals(1, AgentUserLink::where('agent_id', $a1['id'])->count());
        $agentUser = User::where('email', 'kiran@alpha.in')->first();
        $this->assertTrue($agentUser->hasRole('b2b_agent'));

        $this->getJson("/api/v1/agents/{$a1['id']}/ledger", $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.opening_balance', '0.00');

        // B2B Agent login sees only own agent
        $b2bTokens = $this->loginAs('kiran@alpha.in', 'AgentPass@2026!');
        $b2bHeaders = ['Authorization' => 'Bearer ' . $b2bTokens['access_token']];

        $this->getJson('/api/v1/agents', $b2bHeaders)->assertStatus(200)->assertJsonCount(1, 'data');
        $this->getJson("/api/v1/agents/{$a2['id']}", $b2bHeaders)->assertStatus(403);
    }

    public function test_x05_passport_encrypted_masked_and_permission_gated_reveal_with_consent(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $cust = $this->postJson('/api/v1/customers', [
            'customer_code' => 'CUST-001',
            'name' => 'Rohan Mehta',
            'mobile' => '+919833333333',
            'email' => 'rohan@mehta.in',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $trav = $this->postJson("/api/v1/customers/{$cust['id']}/travellers", [
            'full_name' => 'Rohan Mehta',
            'nationality' => 'Indian',
            'document_ref' => 'Z987654321',
            'document_expiry' => '2030-12-31',
        ], $adminHeaders)->assertStatus(201)->json('data');

        // Masked in API response
        $this->assertEquals('••••••4321', $trav['document_ref_masked']);
        $this->assertArrayNotHasKey('document_ref', $trav);

        // Encrypted at rest in DB
        $rawRef = DB::table('travellers')->where('id', $trav['id'])->value('document_ref');
        $this->assertNotEquals('Z987654321', $rawRef);

        // Sales Executive does NOT have travellers.reveal -> 403
        $salesRole = Role::where('slug', 'sales_executive')->first();
        $salesUser = User::create([
            'company_id' => Company::active()->id,
            'name' => 'Sales Rep',
            'email' => 'sales.rep@justtours.in',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $salesUser->roles()->attach($salesRole->id, ['is_primary' => true]);
        $salesTokens = $this->loginAs('sales.rep@justtours.in', 'Sales@2026!');
        $salesHeaders = ['Authorization' => 'Bearer ' . $salesTokens['access_token']];

        $this->getJson("/api/v1/customers/{$cust['id']}/travellers", $salesHeaders)
            ->assertStatus(200)
            ->assertJsonPath('data.0.document_ref_masked', '••••••4321');

        $this->getJson("/api/v1/customers/{$cust['id']}/travellers/{$trav['id']}/reveal", $salesHeaders)
            ->assertStatus(403);

        // Super Admin has travellers.reveal -> 200 and audit-logged
        $this->getJson("/api/v1/customers/{$cust['id']}/travellers/{$trav['id']}/reveal", $adminHeaders)
            ->assertStatus(200)
            ->assertJsonPath('data.document_ref', 'Z987654321');

        $this->assertTrue(
            AuditLog::where('action', 'traveller.document_reveal')
                ->where('entity_id', $trav['id'])
                ->exists()
        );

        // Consent captured with timestamp and source
        $consentRes = $this->postJson("/api/v1/customers/{$cust['id']}/consents", [
            'channel' => 'whatsapp',
            'purpose' => 'transactional',
            'status' => 'granted',
            'source' => 'crm_agent',
        ], $adminHeaders)->assertStatus(201);

        $this->assertNotEmpty($consentRes->json('data.captured_at'));
        $this->assertEquals('crm_agent', $consentRes->json('data.source'));
    }
}
