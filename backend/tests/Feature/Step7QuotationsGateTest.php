<?php

namespace Tests\Feature;

use App\Models\ApprovalLimit;
use App\Models\Company;
use App\Models\Lead;
use App\Models\Package;
use App\Models\Quotation;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step7QuotationsGateTest extends TestCase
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

    public function test_tc007_tc008_x11_create_approval_limits_approver_differs_and_send_updates_lead(): void
    {
        $company = Company::active();
        $salesMgrRole = Role::where('slug', 'sales_manager')->first();
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        // Configure approval limit for Sales Manager: max 5% or ₹1,000
        ApprovalLimit::create([
            'company_id' => $company->id,
            'role_id' => $salesMgrRole->id,
            'module' => 'quotations',
            'max_discount_percent' => '5.00',
            'max_discount_amount' => '1000.00',
            'credit_override_limit' => '0.00',
        ]);

        $mgr = User::create([
            'company_id' => $company->id,
            'name' => 'Sales Manager',
            'email' => 'mgr.q@justtours.in',
            'password_hash' => Hash::make('Mgr@2026!'),
            'status' => 'active',
        ]);
        $mgr->roles()->attach($salesMgrRole->id, ['is_primary' => true]);
        $mgrTokens = $this->loginAs('mgr.q@justtours.in', 'Mgr@2026!');
        $mgrHeaders = ['Authorization' => 'Bearer ' . $mgrTokens['access_token']];

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Quote Client',
            'mobile' => '+919811112222',
            'adults' => 2,
        ], $mgrHeaders)->assertStatus(201)->json('data');

        // TC-007: valid_until < issue_date rejected
        $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => '2026-06-10',
            'valid_until' => '2026-06-01',
        ], $mgrHeaders)->assertStatus(422);

        // Create quotation with ₹3,000 discount (exceeds ₹1,000 limit)
        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => '2026-06-01',
            'valid_until' => '2026-06-30',
            'items' => [
                [
                    'service_type' => 'hotel',
                    'description' => 'Resort 3N',
                    'qty' => '1',
                    'unit_rate' => '20000.00',
                    'discount' => '3000.00',
                ],
            ],
        ], $mgrHeaders)->assertStatus(201)->json('data');

        $this->assertEquals('17000.00', $q['grand_total']);

        // TC-008: cannot send unapproved over-limit quote
        $this->postJson("/api/v1/quotations/{$q['id']}/send", ['channel' => 'email'], $mgrHeaders)
            ->assertStatus(422);

        $this->postJson("/api/v1/quotations/{$q['id']}/submit-approval", ['remarks' => 'VIP client'], $mgrHeaders)
            ->assertStatus(200);

        // X-11: preparer cannot approve own quotation -> 403
        $this->postJson("/api/v1/quotations/{$q['id']}/approve", [], $mgrHeaders)
            ->assertStatus(403);

        // Super Admin (different user) approves -> 200
        $this->postJson("/api/v1/quotations/{$q['id']}/approve", ['remarks' => 'Approved'], $adminHeaders)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'approved');

        // Send moves linked lead to 'quoted'
        $this->postJson("/api/v1/quotations/{$q['id']}/send", ['channel' => 'whatsapp'], $mgrHeaders)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'sent');

        $this->assertEquals('quoted', Lead::find($lead['id'])->status);
    }

    public function test_tc009_tc010_immutable_revisions_and_expired_quote_requires_extension(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Rev Client',
            'mobile' => '+919822223333',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q1 = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => '2025-01-01',
            'valid_until' => '2025-01-10', // Expired
            'items' => [
                ['service_type' => 'hotel', 'description' => 'Stay', 'qty' => '2', 'unit_rate' => '5000.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        // TC-009: Revise creates Rev 2, Rev 1 remains immutable
        $q2 = $this->postJson("/api/v1/quotations/{$q1['id']}/revise", [], $headers)
            ->assertStatus(201)
            ->json('data');

        $this->assertEquals($q1['quotation_no'], $q2['quotation_no']);
        $this->assertEquals(2, $q2['revision_no']);
        $this->assertEquals(1, Quotation::find($q1['id'])->revision_no);

        // TC-010: Expired quote cannot be accepted without extension
        $this->postJson("/api/v1/quotations/{$q2['id']}/accept", [], $headers)->assertStatus(422);

        $this->postJson("/api/v1/quotations/{$q2['id']}/extend-validity", [
            'valid_until' => now()->addDays(10)->toDateString(),
        ], $headers)->assertStatus(200);

        $this->postJson("/api/v1/quotations/{$q2['id']}/accept", [], $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'accepted')
            ->assertJsonPath('data.accepted_revision', 2);
    }

    public function test_x10_package_change_does_not_alter_existing_quotation_snapshot(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-SNAP-01',
            'name' => 'Snapshot Tour',
            'category' => 'domestic',
            'duration_days' => 3,
            'duration_nights' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'hotel',
            'description' => 'Original Hotel',
            'quantity' => '1',
            'unit' => 'room',
            'nights_days' => 2,
            'unit_cost' => '5000.00',
        ], $headers)->assertStatus(201);

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Snapshot Client',
            'mobile' => '+919833334444',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'package_id' => $pkg['id'],
            'issue_date' => '2026-06-01',
            'valid_until' => '2026-06-30',
        ], $headers)->assertStatus(201)->json('data');

        $this->assertEquals('10000.00', $q['grand_total']);

        // Modify package after quotation was created
        $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'flight',
            'description' => 'Extra Flight',
            'quantity' => '2',
            'unit' => 'ticket',
            'nights_days' => 1,
            'unit_cost' => '8000.00',
        ], $headers)->assertStatus(201);

        // Existing quotation snapshot remains unchanged at 10000.00
        $this->getJson("/api/v1/quotations/{$q['id']}", $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.grand_total', '10000.00')
            ->assertJsonCount(1, 'data.items');
    }
}
