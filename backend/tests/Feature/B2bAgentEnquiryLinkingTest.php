<?php

namespace Tests\Feature;

use App\Http\Controllers\Api\V1\B2bPortalController;
use App\Models\Agent;
use App\Models\AgentUserLink;
use App\Models\Company;
use App\Models\Customer;
use App\Models\CustomerUserLink;
use App\Models\Lead;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class B2bAgentEnquiryLinkingTest extends TestCase
{
    use RefreshDatabase;

    private Company $company;
    private string $adminToken;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);
        $this->company = Company::active();
        $this->adminToken = $this->login('admin@justtours.in', 'Admin@2026!');
    }

    public function test_valid_linked_b2b_agent_login_enquiry_fields_and_listing(): void
    {
        [$agent, $user, $token] = $this->createAgentWithUser('AGT-OK', 'ok@agency.in', '9811100001');

        // Agent login + dashboard + profile succeed
        $this->withToken($token)->getJson('/api/v1/portal/agent/dashboard')->assertOk()->assertJsonPath('data.agent.id', $agent->id);
        $this->withToken($token)->getJson('/api/v1/portal/agent/profile')->assertOk()->assertJsonPath('data.agent.id', $agent->id);

        // Full enquiry submission saves every field accurately
        $res = $this->withToken($token)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'Shazfa Group',
            'mobile' => '9898989890',
            'email' => 'abc@duniyadekh.com',
            'travel_start' => '2026-12-25',
            'travel_end' => '2026-12-28',
            'adults' => 2,
            'children' => 1,
            'infants' => 1,
            'budget' => 100000,
            'special_requirements' => 'Kashmir 4-star MAP with Innova Crysta',
        ])->assertStatus(201);

        $leadId = $res->json('data.id');
        $lead = Lead::findOrFail($leadId);
        $this->assertSame($this->company->id, $lead->company_id);
        $this->assertSame($agent->id, $lead->agent_id);
        $this->assertSame('B2B', $lead->lead_type);
        $this->assertSame('Shazfa Group', $lead->contact_name);
        $this->assertSame('9898989890', $lead->mobile);
        $this->assertSame('abc@duniyadekh.com', $lead->email);
        $this->assertSame('2026-12-25', $lead->travel_start->toDateString());
        $this->assertSame('2026-12-28', $lead->travel_end->toDateString());
        $this->assertSame(2, $lead->adults);
        $this->assertSame(1, $lead->children);
        $this->assertSame(1, $lead->infants);
        $this->assertEquals(100000.00, (float) $lead->budget);
        $this->assertSame('Kashmir 4-star MAP with Innova Crysta', $lead->special_requirements);

        // Listing returns the submitted enquiry
        $this->withToken($token)->getJson('/api/v1/portal/agent/enquiries')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $leadId);
    }

    public function test_unlinked_user_and_super_admin_receive_friendly_403(): void
    {
        $unlinked = $this->createB2bRoleUser('unlinked@agency.in', '9811100002', $this->company->id);
        $unlinkedToken = $this->login($unlinked->email, 'Pass@2026!');

        $this->withToken($unlinkedToken)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'Blocked Lead',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(403)
            ->assertJsonPath('message', B2bPortalController::UNLINKED_AGENT_MESSAGE);

        // Super admin has b2b_portal permission but no linked agency
        $this->withToken($this->adminToken)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'Admin Test',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(403)
            ->assertJsonPath('message', B2bPortalController::UNLINKED_AGENT_MESSAGE);
    }

    public function test_inactive_blocked_and_deleted_agents_cannot_submit_enquiries(): void
    {
        foreach (['inactive', 'blocked'] as $status) {
            [$agent, $user, $token] = $this->createAgentWithUser("AGT-" . strtoupper($status), "{$status}@agency.in", $status === 'inactive' ? '9811100003' : '9811100004');
            $agent->update(['status' => $status]);

            $this->withToken($token)->postJson('/api/v1/portal/agent/enquiries', [
                'contact_name' => 'Should Fail',
                'mobile' => '9898989890',
                'adults' => 2,
            ])->assertStatus(403)
                ->assertJsonPath('message', B2bPortalController::UNLINKED_AGENT_MESSAGE);
        }

        // Soft-deleted agent also rejected cleanly with 403 (not 404)
        [$delAgent, $delUser, $delToken] = $this->createAgentWithUser('AGT-DEL', 'deleted@agency.in', '9811100005');
        $delAgent->delete();

        $this->withToken($delToken)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'Deleted Agency',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(403)
            ->assertJsonPath('message', B2bPortalController::UNLINKED_AGENT_MESSAGE);
    }

    public function test_cross_company_agent_link_is_rejected(): void
    {
        $otherCompany = Company::create([
            'legal_name' => 'Other Travels Pvt Ltd',
            'trade_name' => 'Other Travels',
            'currency_code' => 'INR',
            'timezone' => 'Asia/Kolkata',
            'financial_year_start_month' => 4,
            'is_active' => true,
        ]);

        $otherAgent = Agent::create([
            'company_id' => $otherCompany->id,
            'agent_code' => 'AGT-OTHER',
            'legal_name' => 'Other Agency',
            'trading_name' => 'Other Agency',
            'contact_name' => 'Other',
            'mobile' => '9811100099',
            'email' => 'other@other.in',
            'kyc_status' => 'approved',
            'status' => 'active',
        ]);

        // Mismatched link pointing companyA user to companyB agent
        $userA = $this->createB2bRoleUser('mismatch@agency.in', '9811100006', $this->company->id);
        AgentUserLink::create([
            'company_id' => $this->company->id,
            'user_id' => $userA->id,
            'agent_id' => $otherAgent->id,
            'portal_role' => 'agent_admin',
        ]);

        $tokenA = $this->login($userA->email, 'Pass@2026!');
        $this->withToken($tokenA)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'Cross Tenant',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(403)
            ->assertJsonPath('message', B2bPortalController::UNLINKED_AGENT_MESSAGE);

        // Admin cannot link cross-company user to companyA agent
        $localAgent = Agent::create([
            'company_id' => $this->company->id,
            'agent_code' => 'AGT-LOC',
            'legal_name' => 'Local Agency',
            'trading_name' => 'Local Agency',
            'contact_name' => 'Local',
            'mobile' => '9811100098',
            'email' => 'local@agency.in',
            'kyc_status' => 'approved',
            'status' => 'active',
        ]);
        $otherUser = User::create([
            'company_id' => $otherCompany->id,
            'name' => 'Other Tenant User',
            'email' => 'otheruser@other.in',
            'mobile' => '9811100097',
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);

        $this->withToken($this->adminToken)->postJson("/api/v1/agents/{$localAgent->id}/link-user", [
            'user_id' => $otherUser->id,
        ])->assertStatus(422);
    }

    public function test_agent_cannot_submit_enquiry_as_another_agent(): void
    {
        [$agentA, $userA, $tokenA] = $this->createAgentWithUser('AGT-ONE', 'one@agency.in', '9811100007');
        [$agentB] = $this->createAgentWithUser('AGT-TWO', 'two@agency.in', '9811100008');

        $res = $this->withToken($tokenA)->postJson('/api/v1/portal/agent/enquiries', [
            'agent_id' => $agentB->id,
            'company_id' => '00000000-0000-0000-0000-000000000000',
            'contact_name' => 'Spoof Attempt',
            'mobile' => '9898989890',
            'adults' => 3,
        ])->assertStatus(201);

        $this->assertSame($agentA->id, $res->json('data.agent_id'));
        $this->assertSame($this->company->id, $res->json('data.company_id'));
    }

    public function test_admin_can_safely_link_and_unlink_existing_user(): void
    {
        $agent = Agent::create([
            'company_id' => $this->company->id,
            'agent_code' => 'AGT-LINK',
            'legal_name' => 'Linkable Holidays Pvt Ltd',
            'trading_name' => 'Linkable Holidays',
            'contact_name' => 'Owner',
            'mobile' => '9811100010',
            'email' => 'owner@linkable.in',
            'kyc_status' => 'approved',
            'status' => 'active',
        ]);

        $user = $this->createB2bRoleUser('existing@linkable.in', '9811100011', $this->company->id);
        $token = $this->login($user->email, 'Pass@2026!');

        // Initially unlinked -> 403
        $this->withToken($token)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'Before Link',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(403);

        // Admin links existing user -> 201
        $linkRes = $this->withToken($this->adminToken)->postJson("/api/v1/agents/{$agent->id}/link-user", [
            'user_id' => $user->id,
            'portal_role' => 'agent_admin',
        ])->assertStatus(201);
        $linkId = $linkRes->json('data.id');

        // Duplicate link rejected -> 422
        $this->withToken($this->adminToken)->postJson("/api/v1/agents/{$agent->id}/link-user", [
            'user_id' => $user->id,
        ])->assertStatus(422);

        // Now user submits enquiry -> 201
        $this->withToken($token)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'After Link',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(201)
            ->assertJsonPath('data.agent_id', $agent->id);

        // Admin unlinks user -> subsequent submit returns 403
        $this->withToken($this->adminToken)->deleteJson("/api/v1/agents/{$agent->id}/user-links/{$linkId}")->assertOk();

        $this->withToken($token)->postJson('/api/v1/portal/agent/enquiries', [
            'contact_name' => 'After Unlink',
            'mobile' => '9898989890',
            'adults' => 2,
        ])->assertStatus(403);
    }

    public function test_existing_b2c_enquiry_still_works(): void
    {
        $customer = Customer::create([
            'company_id' => $this->company->id,
            'customer_code' => 'CUST-QA-01',
            'name' => 'QA Guest',
            'mobile' => '9822200001',
            'email' => 'guestqa@example.com',
            'status' => 'active',
        ]);
        $user = User::create([
            'company_id' => $this->company->id,
            'name' => 'QA Guest',
            'email' => 'guestqa@example.com',
            'mobile' => '9822200001',
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $role = Role::where('company_id', $this->company->id)->where('slug', 'b2c_customer')->firstOrFail();
        $user->roles()->attach($role->id, ['is_primary' => true]);
        CustomerUserLink::create([
            'company_id' => $this->company->id,
            'user_id' => $user->id,
            'customer_id' => $customer->id,
        ]);

        $token = $this->login($user->email, 'Pass@2026!');
        $this->withToken($token)->postJson('/api/v1/portal/customer/enquiries', [
            'destination_name' => 'Goa',
            'adults' => 2,
            'children' => 0,
            'budget' => 45000,
        ])->assertStatus(201);
    }

    private function createAgentWithUser(string $code, string $email, string $mobile): array
    {
        $agent = Agent::create([
            'company_id' => $this->company->id,
            'agent_code' => $code,
            'legal_name' => "{$code} Pvt Ltd",
            'trading_name' => "{$code} Travels",
            'contact_name' => 'Partner Contact',
            'mobile' => $mobile,
            'email' => $email,
            'kyc_status' => 'approved',
            'status' => 'active',
        ]);
        $user = $this->createB2bRoleUser($email, $mobile, $this->company->id);
        AgentUserLink::create([
            'company_id' => $this->company->id,
            'user_id' => $user->id,
            'agent_id' => $agent->id,
            'portal_role' => 'agent_admin',
        ]);
        $token = $this->login($email, 'Pass@2026!');
        return [$agent, $user, $token];
    }

    private function createB2bRoleUser(string $email, string $mobile, string $companyId): User
    {
        $user = User::create([
            'company_id' => $companyId,
            'name' => 'Agent User',
            'email' => $email,
            'mobile' => $mobile,
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $role = Role::where('company_id', $companyId)->where('slug', 'b2b_agent')->firstOrFail();
        $user->roles()->attach($role->id, ['is_primary' => true]);
        return $user;
    }

    private function login(string $identifier, string $password): string
    {
        return $this->postJson('/api/v1/auth/login', [
            'identifier' => $identifier,
            'password' => $password,
        ])->assertOk()->json('data.access_token');
    }
}
