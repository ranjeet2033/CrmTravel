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

    public function test_itinerary_builder_multi_option_pricing_and_library_db_flow(): void
    {
        $this->seed(\Database\Seeders\QueryDemoSeeder::class);

        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        // Library returns real DB items (ItineraryLibraryItem + Hotel + Vehicle masters)
        $lib = $this->getJson('/api/v1/itinerary-library', $headers)
            ->assertStatus(200)
            ->json('data');
        $this->assertNotEmpty($lib);

        $agent = \App\Models\Agent::firstOrFail();

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2B',
            'agent_id' => $agent->id,
            'contact_name' => 'Builder Gate Agent',
            'mobile' => '+919822334455',
            'destination_name' => 'Jammu and Kashmir',
            'travel_start' => '2026-12-08',
            'travel_end' => '2026-12-10',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => '2026-12-01',
            'valid_until' => '2026-12-30',
        ], $headers)->assertStatus(201)->json('data');

        // Auto-generates 3 day rows on show
        $this->getJson("/api/v1/quotations/{$q['id']}", $headers)
            ->assertStatus(200)
            ->assertJsonCount(3, 'data.days');

        // Update builder title & day itinerary
        $this->patchJson("/api/v1/quotations/{$q['id']}/builder", [
            'title' => 'Kashmir 2N/3D Custom',
            'destinations_route' => 'Srinagar, Pahalgam',
            'days' => [
                ['day_no' => 1, 'destination_name' => 'Pahalgam', 'title' => 'Airport to Pahalgam'],
                ['day_no' => 2, 'destination_name' => 'Srinagar', 'title' => 'Back to Srinagar'],
            ],
        ], $headers)->assertStatus(200)->assertJsonPath('data.title', 'Kashmir 2N/3D Custom');

        // Add shared transport + Option 1 hotel + Option 2 hotel
        $this->postJson("/api/v1/quotations/{$q['id']}/items", [
            'day_no' => 1,
            'hotel_option' => 0,
            'service_type' => 'Transportation - Private',
            'description' => 'Sedan Cab',
            'qty' => 1,
            'net_cost' => 1500,
            'markup_percent' => 0,
        ], $headers)->assertStatus(201);

        $opt1 = $this->postJson("/api/v1/quotations/{$q['id']}/items", [
            'day_no' => 1,
            'hotel_option' => 1,
            'service_type' => 'Accommodation',
            'description' => 'Pahalgam Retreat',
            'qty' => 1,
            'net_cost' => 3200,
            'markup_percent' => 0,
            'star_rating' => 3,
            'room_type' => 'Deluxe',
            'meal_plan' => 'MAP',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/quotations/{$q['id']}/items", [
            'day_no' => 1,
            'hotel_option' => 2,
            'service_type' => 'Accommodation',
            'description' => 'Pineview Heritage',
            'qty' => 1,
            'net_cost' => 6000,
            'markup_percent' => 0,
            'star_rating' => 4,
            'room_type' => 'Suite',
            'meal_plan' => 'MAP',
        ], $headers)->assertStatus(201);

        // Configure GST on Markup mode + extra markup
        $pricing = $this->patchJson("/api/v1/quotations/{$q['id']}/pricing", [
            'gst_mode' => 'on_markup',
            'extra_markup' => 1000,
            'igst_percent' => 5,
            'selected_option' => 1,
        ], $headers)->assertStatus(200)->json('meta.pricing_summary');

        // Option 1: Net=4700, Extra=1000 -> Subtotal=5700, Tax on Markup (1000*5%)=50, Grand=5750
        $this->assertEquals('5750.00', $pricing['options'][1]['grand_total']);
        // Option 2: Net=7500, Extra=1000 -> Subtotal=8500, Tax on Markup (1000*5%)=50, Grand=8550
        $this->assertEquals('8550.00', $pricing['options'][2]['grand_total']);

        // Update item & remove works
        $this->patchJson("/api/v1/quotation-items/{$opt1['id']}", [
            'net_cost' => 4000,
            'markup_percent' => 10,
        ], $headers)->assertStatus(200)->assertJsonPath('data.unit_rate', '4400.00');
    }

    public function test_package_suggestions_and_insert_package_into_draft_quotation(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-KSH-SUG',
            'name' => 'Kashmir Classic 2N/3D',
            'category' => 'domestic',
            'duration_days' => 3,
            'duration_nights' => 2,
            'meal_plan' => 'MAP',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 1,
            'title' => 'Srinagar Arrival',
            'description' => 'Check in and shikara ride.',
        ], $headers)->assertStatus(201);

        $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 2,
            'title' => 'Gulmarg Day Trip',
            'description' => 'Gondola sightseeing.',
        ], $headers)->assertStatus(201);

        $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'hotel',
            'description' => 'Deluxe Room MAP',
            'quantity' => 1,
            'unit' => 'room',
            'nights_days' => 2,
            'unit_cost' => 4000,
        ], $headers)->assertStatus(201);

        // Package listing exposes days_count, services_count, destinations for smart suggestions
        $list = $this->getJson('/api/v1/packages?search=Kashmir', $headers)->assertOk()->json('data');
        $found = collect($list)->firstWhere('id', $pkg['id']);
        $this->assertNotNull($found);
        $this->assertSame(2, $found['days_count']);
        $this->assertSame(1, $found['services_count']);
        $this->assertArrayHasKey('destinations', $found);

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Rohan Kashmir',
            'mobile' => '+919844455566',
            'destination_name' => 'Kashmir',
            'travel_start' => '2026-12-20',
            'travel_end' => '2026-12-22',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => '2026-12-15',
            'valid_until' => '2026-12-30',
        ], $headers)->assertStatus(201)->json('data');

        // Replace mode inserts package days (with day_date populated) + services
        $afterReplace = $this->postJson("/api/v1/quotations/{$q['id']}/insert-package", [
            'package_id' => $pkg['id'],
            'mode' => 'replace',
        ], $headers)->assertOk()->json('data');

        $this->assertSame($pkg['id'], $afterReplace['package_id']);
        $this->assertCount(2, $afterReplace['days']);
        $this->assertSame('2026-12-20', substr((string) $afterReplace['days'][0]['day_date'], 0, 10));
        $this->assertCount(1, $afterReplace['items']);

        // Append mode adds days after existing max day_no
        $afterAppend = $this->postJson("/api/v1/quotations/{$q['id']}/insert-package", [
            'package_id' => $pkg['id'],
            'mode' => 'append',
        ], $headers)->assertOk()->json('data');

        $this->assertCount(4, $afterAppend['days']);
        $this->assertSame(3, $afterAppend['days'][2]['day_no']);
        $this->assertCount(2, $afterAppend['items']);

        // Immutable accepted quotation rejects insert-package with 409
        Quotation::where('id', $q['id'])->update(['status' => 'accepted']);
        $this->postJson("/api/v1/quotations/{$q['id']}/insert-package", [
            'package_id' => $pkg['id'],
            'mode' => 'replace',
        ], $headers)->assertStatus(409);
    }
}
