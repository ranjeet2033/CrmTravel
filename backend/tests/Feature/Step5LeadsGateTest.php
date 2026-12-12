<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\NotificationRecord;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step5LeadsGateTest extends TestCase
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

    public function test_tc001_create_lead_validation_and_duplicate_warning(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        // Invalid end date < start date and adults < 1
        $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Bad Dates',
            'mobile' => '+919811111111',
            'travel_start' => '2026-06-10',
            'travel_end' => '2026-06-05',
            'adults' => 0,
        ], $headers)->assertStatus(422);

        // Valid lead 1
        $l1 = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Neha Kapoor',
            'mobile' => '+919811111111',
            'email' => 'neha@kapoor.in',
            'travel_start' => '2026-06-05',
            'travel_end' => '2026-06-10',
            'adults' => 2,
            'budget' => '150000.00',
        ], $headers)->assertStatus(201);

        $this->assertStringContainsString('JT/LD/', $l1->json('data.lead_no'));
        $this->assertFalse($l1->json('meta.duplicate_warning'));

        // Duplicate check endpoint
        $this->getJson('/api/v1/leads/duplicates?mobile=9811111111', $headers)
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        // Duplicate warns but allows authorised user to proceed
        $l2 = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Neha Kapoor',
            'mobile' => '+919811111111',
            'adults' => 2,
        ], $headers)->assertStatus(201);

        $this->assertTrue($l2->json('meta.duplicate_warning'));
    }

    public function test_tc002_tc003_tc004_tc005_assign_followup_convert_and_mark_lost(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $salesRole = Role::where('slug', 'sales_executive')->first();
        $exec = User::create([
            'company_id' => Company::active()->id,
            'name' => 'Exec One',
            'email' => 'exec1@justtours.in',
            'password_hash' => Hash::make('Exec@2026!'),
            'status' => 'active',
        ]);
        $exec->roles()->attach($salesRole->id, ['is_primary' => true]);

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Arjun Verma',
            'mobile' => '+919822222222',
            'email' => 'arjun@verma.in',
            'adults' => 4,
        ], $headers)->assertStatus(201)->json('data');

        // TC-002 Assign
        $this->postJson("/api/v1/leads/{$lead['id']}/assign", [
            'assigned_user_id' => $exec->id,
            'reason' => 'West India specialist',
        ], $headers)->assertStatus(200)->assertJsonPath('data.owner_user_id', $exec->id);

        $this->assertEquals(1, NotificationRecord::where('recipient_user_id', $exec->id)->count());

        // TC-003 Follow-up schedule & complete
        $fup = $this->postJson("/api/v1/leads/{$lead['id']}/followups", [
            'due_at' => '2026-05-01 11:00:00',
            'channel' => 'whatsapp',
            'notes' => 'Share Bali itinerary',
        ], $headers)->assertStatus(201)->json('data');

        $this->patchJson("/api/v1/followups/{$fup['id']}/complete", [
            'outcome' => 'Client liked itinerary',
        ], $headers)->assertStatus(200);

        // TC-004 Convert preserves lead ID and creates Customer
        $conv = $this->postJson("/api/v1/leads/{$lead['id']}/convert", [], $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'converted');

        $this->assertNotNull($conv->json('data.customer_id'));
        $this->assertNotNull(Customer::find($conv->json('data.customer_id')));

        // TC-005 Mark lost requires lost_reason
        $lead2 = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Lost Prospect',
            'mobile' => '+919833333333',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/leads/{$lead2['id']}/mark-lost", [], $headers)->assertStatus(422);
        $this->postJson("/api/v1/leads/{$lead2['id']}/mark-lost", [
            'lost_reason' => 'Budget mismatch',
        ], $headers)->assertStatus(200)->assertJsonPath('data.status', 'lost');
    }

    public function test_x07_stale_version_returns_conflict_409(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Concurrency Test',
            'mobile' => '+919844444444',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        // First update succeeds (version 1 -> 2)
        $this->patchJson("/api/v1/leads/{$lead['id']}", [
            'version' => 1,
            'priority' => 'high',
        ], $headers)->assertStatus(200)->assertJsonPath('data.version', 2);

        // Stale update with version 1 returns 409 CONFLICT
        $this->patchJson("/api/v1/leads/{$lead['id']}", [
            'version' => 1,
            'priority' => 'urgent',
        ], $headers)->assertStatus(409)->assertJsonPath('code', 'CONFLICT');
    }

    public function test_x08_sales_executive_cannot_see_others_restricted_leads(): void
    {
        $salesRole = Role::where('slug', 'sales_executive')->first();
        $company = Company::active();

        $execA = User::create([
            'company_id' => $company->id,
            'name' => 'Exec A',
            'email' => 'execa@justtours.in',
            'password_hash' => Hash::make('Exec@2026!'),
            'status' => 'active',
        ]);
        $execA->roles()->attach($salesRole->id, ['is_primary' => true]);

        $execB = User::create([
            'company_id' => $company->id,
            'name' => 'Exec B',
            'email' => 'execb@justtours.in',
            'password_hash' => Hash::make('Exec@2026!'),
            'status' => 'active',
        ]);
        $execB->roles()->attach($salesRole->id, ['is_primary' => true]);

        $tokensA = $this->loginAs('execa@justtours.in', 'Exec@2026!');
        $headersA = ['Authorization' => 'Bearer ' . $tokensA['access_token']];
        $tokensB = $this->loginAs('execb@justtours.in', 'Exec@2026!');
        $headersB = ['Authorization' => 'Bearer ' . $tokensB['access_token']];

        $leadA = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Exec A Client',
            'mobile' => '+919855555555',
            'adults' => 2,
        ], $headersA)->assertStatus(201)->json('data');

        // Exec B cannot see Exec A's lead in list or detail
        $this->getJson('/api/v1/leads', $headersB)->assertStatus(200)->assertJsonCount(0, 'data');
        $this->getJson("/api/v1/leads/{$leadA['id']}", $headersB)->assertStatus(403);
    }

    public function test_public_website_enquiry_and_honeypot(): void
    {
        // Honeypot filled -> rejected
        $this->postJson('/api/v1/public/enquiry', [
            'contact_name' => 'Bot',
            'mobile' => '+919866666666',
            'adults' => 2,
            'website_url' => 'http://spam.example.com',
        ])->assertStatus(422);

        // Valid public enquiry -> 201
        $this->postJson('/api/v1/public/enquiry', [
            'contact_name' => 'Website Visitor',
            'mobile' => '+919866666666',
            'email' => 'visitor@example.com',
            'adults' => 2,
        ])->assertStatus(201)->assertJsonStructure(['data' => ['lead_no', 'message']]);
    }
}
