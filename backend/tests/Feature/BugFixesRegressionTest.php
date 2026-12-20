<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Followup;
use App\Models\Lead;
use App\Models\LeadSource;
use App\Models\MarketingLandingPage;
use App\Models\Message;
use App\Models\MessageTemplate;
use App\Models\NotificationRecord;
use App\Models\Package;
use App\Models\Quotation;
use App\Models\QuotationDay;
use App\Models\QuotationItem;
use App\Models\SubscriptionPlan;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BugFixesRegressionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);
    }

    private function loginAs(string $identifier, string $password): array
    {
        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => $identifier,
            'password' => $password,
        ])->assertStatus(200);

        return ['Authorization' => 'Bearer ' . $res->json('data.access_token')];
    }

    public function test_quotation_whatsapp_send_day_revision_and_selected_option_booking_conversion(): void
    {
        $headers = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        $customer = $this->postJson('/api/v1/customers', [
            'customer_code' => 'CUST-WA-01',
            'name' => 'Asha Sharma',
            'mobile' => '9876543210',
            'email' => 'asha@example.com',
            'communication_channel' => 'whatsapp',
        ], $headers)->assertStatus(201)->json('data');

        $sourceId = LeadSource::firstOrFail()->id;
        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'source_id' => $sourceId,
            'contact_name' => 'Asha Sharma',
            'mobile' => '9876543210',
            'email' => 'asha@example.com',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $quoteRes = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'customer_id' => $customer['id'],
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(10)->toDateString(),
            'items' => [
                ['service_type' => 'accommodation', 'description' => '3 Star Hotel Opt 1', 'qty' => '1', 'unit_rate' => '5000.00', 'discount' => '0', 'tax_amount' => '0', 'cost_snapshot' => '4000.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        // Configure multi-day itinerary + multi-option hotels (selecting Option 2)
        $this->patchJson("/api/v1/quotations/{$quoteRes['id']}/builder", [
            'title' => 'Kerala Custom',
            'days' => [
                ['day_no' => 1, 'destination_name' => 'Munnar', 'title' => 'Arrival Munnar', 'description' => 'Hills & tea gardens'],
                ['day_no' => 2, 'destination_name' => 'Alleppey', 'title' => 'Houseboat Stay', 'description' => 'Backwaters'],
            ],
        ], $headers)->assertStatus(200);

        $item1 = QuotationItem::where('quotation_id', $quoteRes['id'])->firstOrFail();
        $item1->update(['hotel_option' => 1]);

        $this->postJson("/api/v1/quotations/{$quoteRes['id']}/items", [
            'day_no' => 1,
            'hotel_option' => 2,
            'service_type' => 'accommodation',
            'description' => '5 Star Luxury Opt 2',
            'qty' => 1,
            'net_cost' => 12000,
            'markup_percent' => 10,
        ], $headers)->assertStatus(201);

        $this->postJson("/api/v1/quotations/{$quoteRes['id']}/items", [
            'day_no' => 1,
            'hotel_option' => 0,
            'service_type' => 'transport',
            'description' => 'Innova Crysta Transfer',
            'qty' => 1,
            'net_cost' => 3000,
            'markup_percent' => 10,
        ], $headers)->assertStatus(201);

        $this->patchJson("/api/v1/quotations/{$quoteRes['id']}/pricing", [
            'selected_option' => 2,
            'cgst_percent' => 2.5,
            'sgst_percent' => 2.5,
        ], $headers)->assertStatus(200);

        // Revise quotation must replicate days as well as items
        $rev = $this->postJson("/api/v1/quotations/{$quoteRes['id']}/revise", [], $headers)
            ->assertStatus(201)
            ->json('data');
        $this->assertCount(2, $rev['days']);
        $this->assertSame('Arrival Munnar', $rev['days'][0]['title']);

        // WhatsApp send must pick customer's mobile instead of failing with email address
        $this->postJson("/api/v1/quotations/{$rev['id']}/send", ['channel' => 'whatsapp'], $headers)
            ->assertStatus(200);
        $this->assertDatabaseHas('messages', [
            'channel' => 'whatsapp',
            'recipient' => '+919876543210',
            'related_id' => $customer['id'],
        ]);

        // Accept and convert to booking -> only selected option (2) + shared services (0) copied
        $this->postJson("/api/v1/quotations/{$rev['id']}/accept", [], $headers)->assertStatus(200);
        $bk = $this->postJson('/api/v1/bookings', [
            'quotation_id' => $rev['id'],
            'advance_required' => '0.00',
            'advance_received' => '0.00',
        ], $headers)->assertStatus(201)->json('data');

        $serviceDescriptions = collect($bk['services'])->pluck('description')->all();
        $this->assertContains('5 Star Luxury Opt 2', $serviceDescriptions);
        $this->assertContains('Innova Crysta Transfer', $serviceDescriptions);
        $this->assertNotContains('3 Star Hotel Opt 1', $serviceDescriptions);

        // Booking send-confirmation via WhatsApp also picks mobile
        $this->postJson("/api/v1/bookings/{$bk['id']}/send-confirmation", ['channel' => 'whatsapp'], $headers)
            ->assertStatus(200);
        $this->assertDatabaseHas('messages', [
            'channel' => 'whatsapp',
            'recipient' => '+919876543210',
            'related_id' => $customer['id'],
        ]);

        // Customer history endpoint now returns real linked records
        $history = $this->getJson("/api/v1/customers/{$customer['id']}/history", $headers)
            ->assertStatus(200)
            ->json('data');
        $this->assertNotEmpty($history['enquiries']);
        $this->assertNotEmpty($history['quotations']);
        $this->assertNotEmpty($history['bookings']);
    }

    public function test_unassigned_transport_no_false_conflict_and_scheduled_reminders_and_hr_routes(): void
    {
        $headers = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        $sourceId = LeadSource::firstOrFail()->id;
        $lead = Lead::create([
            'company_id' => \App\Models\Company::active()->id,
            'lead_no' => 'LD-TRN-1',
            'lead_type' => 'B2C',
            'source_id' => $sourceId,
            'contact_name' => 'Transport Test',
            'mobile' => '919800001111',
            'adults' => 2,
            'status' => 'new',
            'version' => 1,
        ]);

        $customer = Customer::create([
            'company_id' => $lead->company_id,
            'customer_code' => 'CUST-TRN-1',
            'name' => 'Transport Test',
            'mobile' => '+919800001111',
            'status' => 'active',
        ]);

        $bk = $this->postJson('/api/v1/bookings', [
            'approved_exception' => true,
            'booking_type' => 'B2C',
            'lead_id' => $lead->id,
            'customer_id' => $customer->id,
            'booking_date' => now()->toDateString(),
        ], $headers)->assertStatus(201)->json('data');

        // Two unassigned transport slots should NOT conflict with each other
        $start = now()->addDays(2)->setTime(9, 0)->toIso8601String();
        $end = now()->addDays(2)->setTime(18, 0)->toIso8601String();

        $this->postJson("/api/v1/bookings/{$bk['id']}/transport", [
            'vehicle_category' => 'sedan',
            'pickup' => 'Airport',
            'drop' => 'Hotel',
            'start_at' => $start,
            'end_at' => $end,
        ], $headers)->assertStatus(201)->assertJsonPath('meta.has_conflict', false);

        $this->postJson("/api/v1/bookings/{$bk['id']}/transport", [
            'vehicle_category' => 'sedan',
            'pickup' => 'Hotel',
            'drop' => 'Sightseeing',
            'start_at' => $start,
            'end_at' => $end,
        ], $headers)->assertStatus(201)->assertJsonPath('meta.has_conflict', false);

        // HR accepts +91 mobile and PUT/PATCH employee & message template
        $emp = $this->postJson('/api/v1/employees', [
            'employee_code' => 'EMP-901',
            'name' => 'Riya Sen',
            'email' => 'riya@justtours.in',
            'mobile' => '+919811122233',
            'crm_role' => 'sales_executive',
        ], $headers)->assertStatus(201)->json('data');

        $this->putJson("/api/v1/employees/{$emp['id']}", ['designation' => 'Senior Exec'], $headers)
            ->assertStatus(200);

        $tpl = MessageTemplate::firstOrFail();
        $this->putJson("/api/v1/message-templates/{$tpl->id}", ['body' => 'Updated body {{name}}'], $headers)
            ->assertStatus(200);

        // Scheduled reminder command uses NotificationRecord without fatal error
        $user = \App\Models\User::where('email', 'admin@justtours.in')->firstOrFail();
        Followup::create([
            'company_id' => $lead->company_id,
            'lead_id' => $lead->id,
            'owner_id' => $user->id,
            'channel' => 'call',
            'due_at' => now()->subHour(),
            'notes' => 'Follow up urgent',
        ]);

        $this->artisan('crm:run-reminders')->assertExitCode(0);
        $this->assertGreaterThan(0, NotificationRecord::where('title', 'Follow-up Due')->count());
    }

    public function test_saas_tenant_full_isolation_and_landing_page_packages(): void
    {
        $adminHeaders = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        // Company 1 creates a lead
        $c1Source = LeadSource::firstOrFail()->id;
        $c1Lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'source_id' => $c1Source,
            'contact_name' => 'Company One Lead',
            'mobile' => '9899887766',
            'adults' => 2,
        ], $adminHeaders)->assertStatus(201)->json('data');

        // Tenant 2 registers via SaaS
        $plan = SubscriptionPlan::where('slug', 'premium')->firstOrFail();
        $reg = $this->postJson('/api/v1/saas/register', [
            'company_name' => 'Alpine Escapes Pvt Ltd',
            'owner_name' => 'Kabir Mehta',
            'email' => 'kabir@alpineescapes.in',
            'mobile' => '9822334455',
            'password' => 'Owner@2026!',
            'plan_id' => $plan->id,
        ])->assertStatus(201);

        $t2CompanyId = $reg->json('data.company_id');
        $t2Headers = $this->loginAs('kabir@alpineescapes.in', 'Owner@2026!');

        // Tenant 2 cannot see Company 1's leads, dashboard counts, or access Company 1's lead ID
        $this->getJson('/api/v1/leads', $t2Headers)->assertStatus(200)->assertJsonCount(0, 'data');
        $this->getJson("/api/v1/leads/{$c1Lead['id']}", $t2Headers)->assertStatus(403);
        $this->getJson('/api/v1/accounts', $t2Headers)->assertStatus(200);

        // Tenant 2 gets its own COA, Tax Codes, FY and can create a package & landing page
        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'ALP-001',
            'name' => 'Manali Snow Escape',
            'category' => 'domestic',
            'duration_days' => 5,
            'duration_nights' => 4,
            'hotel_category' => '4_star',
            'meal_plan' => 'MAP',
        ], $t2Headers)->assertStatus(201)->json('data');

        Package::where('id', $pkg['id'])->update(['selling_price' => '18500.00']);

        $lp = MarketingLandingPage::create([
            'company_id' => $t2CompanyId,
            'name' => 'Manali Winter Special',
            'slug' => 'manali-winter-special',
            'banner_heading' => 'Visit Manali',
            'package_ids' => [$pkg['id']],
            'status' => 'active',
        ]);

        // Public landing page returns valid Package columns without SQL crash
        $this->getJson("/api/v1/public/landing-pages/{$lp->slug}")
            ->assertStatus(200)
            ->assertJsonPath('data.packages.0.duration_nights', 4)
            ->assertJsonPath('data.packages.0.duration_days', 5)
            ->assertJsonPath('data.packages.0.selling_price', '18500.00');

        // Enquiry captured via Tenant 2's landing page belongs to Tenant 2 (not Company 1)
        $enq = $this->postJson("/api/v1/public/landing-pages/{$lp->slug}/enquire", [
            'contact_name' => 'Meera Nair',
            'mobile' => '9810010022',
            'adults' => 2,
        ])->assertStatus(201)->json('data');

        $this->assertDatabaseHas('leads', [
            'company_id' => $t2CompanyId,
            'lead_no' => $enq['lead_no'],
        ]);

        // Cross-tenant package / vendor / agent isolation & vendor mobile normalization
        $c1Vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-ISO-01',
            'name' => 'Company 1 Vendor',
            'category' => 'hotel',
            'contact' => 'Rajesh',
            'mobile' => '9876509988',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $this->patchJson("/api/v1/vendors/{$c1Vendor['id']}", [
            'mobile' => '9876509977',
            'email' => 'RAJESH@HOTEL.IN',
        ], $adminHeaders)->assertStatus(200)
            ->assertJsonPath('data.mobile', '+919876509977')
            ->assertJsonPath('data.email', 'rajesh@hotel.in');

        $this->getJson("/api/v1/vendors/{$c1Vendor['id']}", $t2Headers)->assertStatus(403);
        $this->postJson("/api/v1/vendors/{$c1Vendor['id']}/verify", [], $t2Headers)->assertStatus(403);

        // Tenant 1 admin cannot access Tenant 2's package
        $this->getJson("/api/v1/packages/{$pkg['id']}", $adminHeaders)->assertStatus(403);
        $this->deleteJson("/api/v1/packages/{$pkg['id']}", [], $adminHeaders)->assertStatus(403);

        // Creating a proposal/quotation without issue_date defaults issue_date to today and creates under tenant
        $t2Lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'No Issue Date Client',
            'mobile' => '9810010099',
            'adults' => 2,
        ], $t2Headers)->assertStatus(201)->json('data');

        $t2Quote = $this->postJson('/api/v1/quotations', [
            'lead_id' => $t2Lead['id'],
            'package_id' => $pkg['id'],
            'valid_until' => now()->addDays(7)->toDateString(),
            'travel_end' => now()->addDays(15)->toDateString(),
            'items' => [
                [
                    'service_type' => 'Full Package',
                    'description' => 'Kashmir (3A/1C)',
                    'qty' => 1,
                    'unit_rate' => 25000,
                ],
            ],
        ], $t2Headers)->assertStatus(201)->json('data');

        $this->assertEquals($t2CompanyId, $t2Quote['company_id']);
        $this->assertNotEmpty($t2Quote['issue_date']);

        $companyId = Lead::findOrFail($c1Lead['id'])->company_id;
        $customer = Customer::create([
            'company_id' => $companyId, 'customer_code' => 'ISO-C1',
            'name' => 'Company One Customer', 'mobile' => '+919800001113',
        ]);
        $agent = Agent::create([
            'company_id' => $companyId, 'agent_code' => 'ISO-A1',
            'legal_name' => 'Company One Agency', 'trading_name' => 'Agency',
            'contact_name' => 'Agent', 'mobile' => '+919800001114', 'email' => 'agent@example.test',
        ]);
        foreach (['customer_id' => $customer->id, 'agent_id' => $agent->id] as $field => $id) {
            $this->postJson('/api/v1/quotations', [
                $field => $id, 'valid_until' => now()->addWeek()->toDateString(),
            ], $t2Headers)->assertUnprocessable()->assertJsonValidationErrors($field, 'field_errors');
        }

        $otherQuote = Quotation::findOrFail($t2Quote['id'])->replicate();
        $otherQuote->company_id = $companyId;
        $otherQuote->lead_id = $c1Lead['id'];
        $otherQuote->package_id = null;
        $otherQuote->save();
        $this->getJson("/api/v1/quotations/{$t2Quote['id']}", $t2Headers)
            ->assertOk()->assertJsonCount(1, 'meta.revisions')
            ->assertJsonPath('meta.revisions.0.id', $t2Quote['id']);

        // Reject valid_until earlier than default issue_date
        $this->postJson('/api/v1/quotations', [
            'lead_id' => $t2Lead['id'],
            'valid_until' => now()->subDays(2)->toDateString(),
        ], $t2Headers)->assertStatus(422);
    }

    public function test_hotel_room_wise_vendor_rates_and_package_quotation_costing(): void
    {
        $headers = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-HTL-RW-01',
            'name' => 'Snow Valley Resort',
            'category' => 'hotel',
            'contact' => 'Imran',
            'mobile' => '9876501122',
        ], $headers)->assertStatus(201)->json('data');

        $hotel = $this->postJson('/api/v1/hotels', [
            'vendor_id' => $vendor['id'],
            'name' => 'Snow Valley Pahalgam',
            'category' => '4_star',
        ], $headers)->assertStatus(201)->json('data');

        // Record all 4 room-wise & meal-plan rates for overlapping dates (CP & MAP for Deluxe & Super Deluxe)
        $deluxeCp = $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'hotel_id' => $hotel['id'],
            'room_category' => 'Deluxe Room',
            'meal_plan' => 'CP',
            'rate' => 3000,
            'extra_person_rate' => 1000,
            'child_without_bed_rate' => 700,
            'effective_from' => '2026-12-01',
            'effective_to' => '2027-03-31',
        ], $headers)->assertStatus(201)->json('data');

        $superDeluxeCp = $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'hotel_id' => $hotel['id'],
            'room_category' => 'Super Deluxe Room',
            'meal_plan' => 'CP',
            'rate' => 4000,
            'extra_person_rate' => 1000,
            'child_without_bed_rate' => 700,
            'effective_from' => '2026-12-01',
            'effective_to' => '2027-03-31',
        ], $headers)->assertStatus(201)->json('data');

        $deluxeMap = $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'hotel_id' => $hotel['id'],
            'room_category' => 'Deluxe Room',
            'meal_plan' => 'MAP',
            'rate' => 3500,
            'extra_person_rate' => 1200,
            'child_without_bed_rate' => 800,
            'effective_from' => '2026-12-01',
            'effective_to' => '2027-03-31',
        ], $headers)->assertStatus(201)->json('data');

        $superDeluxeMap = $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'hotel_id' => $hotel['id'],
            'room_category' => 'Super Deluxe Room',
            'meal_plan' => 'MAP',
            'rate' => 4500,
            'extra_person_rate' => 1200,
            'child_without_bed_rate' => 800,
            'effective_from' => '2026-12-01',
            'effective_to' => '2027-03-31',
        ], $headers)->assertStatus(201)->json('data');

        $this->assertEquals('3000.00', $deluxeCp['rate']);
        $this->assertEquals('1000.00', $deluxeCp['extra_person_rate']);
        $this->assertEquals('700.00', $deluxeCp['child_without_bed_rate']);
        $this->assertEquals('4500.00', $superDeluxeMap['rate']);

        // Overlapping duplicate (same hotel + room_category + meal_plan) -> 422
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'hotel_id' => $hotel['id'],
            'room_category' => 'Deluxe Room',
            'meal_plan' => 'CP',
            'rate' => 3200,
            'extra_person_rate' => 1000,
            'child_without_bed_rate' => 700,
            'effective_from' => '2027-01-01',
            'effective_to' => '2027-02-28',
        ], $headers)->assertStatus(422);

        // Lookup endpoint returns all 4 room-wise hotel rates
        $this->getJson("/api/v1/vendor-rates/hotels?vendor_id={$vendor['id']}", $headers)
            ->assertStatus(200)
            ->assertJsonCount(4, 'data');

        // Package costing: Deluxe MAP 1 room (3500) + 1 extra person (1200) + 1 CNB (800) * 3 nights = 16500.00
        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-RW-01',
            'name' => 'Kashmir Room Costing Tour',
            'category' => 'domestic',
            'duration_days' => 4,
            'duration_nights' => 3,
        ], $headers)->assertStatus(201)->json('data');

        $pkgCost = $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'hotel',
            'vendor_id' => $vendor['id'],
            'hotel_id' => $hotel['id'],
            'vendor_rate_id' => $deluxeMap['id'],
            'room_category' => 'Deluxe Room',
            'meal_plan' => 'MAP',
            'description' => 'Snow Valley Pahalgam · Deluxe Room (MAP)',
            'quantity' => 1,
            'unit' => 'room',
            'nights_days' => 3,
            'unit_cost' => 3500,
            'extra_persons' => 1,
            'extra_person_rate' => 1200,
            'children_no_bed' => 1,
            'child_without_bed_rate' => 800,
        ], $headers)->assertStatus(201);

        $this->assertEquals('16500.00', $pkgCost->json('data.service.total_cost'));
        $this->assertEquals('16500.00', $pkgCost->json('data.totals.base_cost'));

        // Creating quotation from package snapshots full room-wise cost (16500.00)
        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Room Cost Guest',
            'mobile' => '9876502233',
            'adults' => 3,
            'children' => 1,
        ], $headers)->assertStatus(201)->json('data');

        $quote = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'package_id' => $pkg['id'],
            'valid_until' => now()->addDays(10)->toDateString(),
        ], $headers)->assertStatus(201)->json('data');

        $this->assertEquals('16500.00', $quote['grand_total']);

        // Add Super Deluxe MAP Option 2 directly in Quotation Builder:
        // 2 rooms * 4500 + 1 extra * 1200 + 1 CNB * 800 = 11000/night * 2 nights = 22000 net; 10% markup => 24200 gross
        $opt2Item = $this->postJson("/api/v1/quotations/{$quote['id']}/items", [
            'day_no' => 1,
            'hotel_option' => 2,
            'vendor_id' => $vendor['id'],
            'hotel_id' => $hotel['id'],
            'vendor_rate_id' => $superDeluxeMap['id'],
            'service_type' => 'Accommodation',
            'description' => 'Snow Valley Pahalgam',
            'room_type' => 'Super Deluxe Room',
            'meal_plan' => 'MAP',
            'rooms' => 2,
            'nights' => 2,
            'room_rate' => 4500,
            'extra_persons' => 1,
            'extra_person_rate' => 1200,
            'children_no_bed' => 1,
            'child_without_bed_rate' => 800,
            'markup_percent' => 10,
        ], $headers)->assertStatus(201);

        $this->assertEquals('11000.00', $opt2Item->json('data.net_cost'));
        $this->assertEquals('12100.00', $opt2Item->json('data.unit_rate'));
        $this->assertEquals('22000.00', $opt2Item->json('data.cost_snapshot'));
        $this->assertEquals('24200.00', $opt2Item->json('data.total'));

        // Update & delete rate cleanup works cleanly
        $this->patchJson("/api/v1/vendors/{$vendor['id']}/rates/{$superDeluxeCp['id']}", [
            'rate' => 4200,
        ], $headers)->assertStatus(200)->assertJsonPath('data.rate', '4200.00');

        $this->deleteJson("/api/v1/vendors/{$vendor['id']}/rates/{$superDeluxeCp['id']}", [], $headers)
            ->assertStatus(200);
    }

    public function test_hotel_plan_matrix_and_transport_activity_rates_costing(): void
    {
        $headers = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        // 1. Hotel 4-Plan Tariff Matrix (EP / CP / MAP / AP) via /rates/batch
        $hotelVendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-NAQASH-01',
            'name' => 'Hotel Naqash Residency',
            'category' => 'hotel',
            'contact' => 'Tariq',
            'mobile' => '9876511100',
        ], $headers)->assertStatus(201)->json('data');

        $hotel = $this->postJson('/api/v1/hotels', [
            'vendor_id' => $hotelVendor['id'],
            'name' => 'Hotel Naqash Residency Shalimar',
            'category' => '4_star',
        ], $headers)->assertStatus(201)->json('data');

        $hotelBatch = $this->postJson("/api/v1/vendors/{$hotelVendor['id']}/rates/batch", [
            'rates' => [
                [
                    'rate_type' => 'hotel',
                    'hotel_id' => $hotel['id'],
                    'room_category' => 'Deluxe Room',
                    'meal_plan' => 'EP',
                    'pricing_unit' => 'per_night',
                    'rate' => 3000,
                    'extra_person_rate' => 800,
                    'child_without_bed_rate' => 0,
                    'effective_from' => '2026-04-01',
                    'effective_to' => '2027-03-31',
                ],
                [
                    'rate_type' => 'hotel',
                    'hotel_id' => $hotel['id'],
                    'room_category' => 'Deluxe Room',
                    'meal_plan' => 'CP',
                    'pricing_unit' => 'per_night',
                    'rate' => 3500,
                    'extra_person_rate' => 1000,
                    'child_without_bed_rate' => 350,
                    'effective_from' => '2026-04-01',
                    'effective_to' => '2027-03-31',
                ],
                [
                    'rate_type' => 'hotel',
                    'hotel_id' => $hotel['id'],
                    'room_category' => 'Deluxe Room',
                    'meal_plan' => 'MAP',
                    'pricing_unit' => 'per_night',
                    'rate' => 4000,
                    'extra_person_rate' => 1500,
                    'child_without_bed_rate' => 700,
                    'effective_from' => '2026-04-01',
                    'effective_to' => '2027-03-31',
                ],
                [
                    'rate_type' => 'hotel',
                    'hotel_id' => $hotel['id'],
                    'room_category' => 'Deluxe Room',
                    'meal_plan' => 'AP',
                    'pricing_unit' => 'per_night',
                    'rate' => 4500,
                    'extra_person_rate' => 1800,
                    'child_without_bed_rate' => 900,
                    'effective_from' => '2026-04-01',
                    'effective_to' => '2027-03-31',
                ],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->assertCount(4, $hotelBatch);

        // 2. Transport Seasonal Matrix (Off / Mid / Peak Season) + GET /vendor-rates/transport?date=...
        $transportVendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-TRP-01',
            'name' => 'Kashmir Cab Fleet',
            'category' => 'transport',
            'contact' => 'Bilal',
            'mobile' => '9876522200',
        ], $headers)->assertStatus(201)->json('data');

        $transportBatch = $this->postJson("/api/v1/vendors/{$transportVendor['id']}/rates/batch", [
            'rates' => [
                [
                    'rate_type' => 'transport',
                    'vehicle_category' => 'Innova Crysta',
                    'season_name' => 'Off Season',
                    'pricing_unit' => 'per_day',
                    'rate' => 4500,
                    'effective_from' => '2026-10-15',
                    'effective_to' => '2027-03-14',
                ],
                [
                    'rate_type' => 'transport',
                    'vehicle_category' => 'Innova Crysta',
                    'season_name' => 'Mid Season',
                    'pricing_unit' => 'per_day',
                    'rate' => 4725,
                    'effective_from' => '2026-06-15',
                    'effective_to' => '2026-10-14',
                ],
                [
                    'rate_type' => 'transport',
                    'vehicle_category' => 'Innova Crysta',
                    'season_name' => 'Peak Season',
                    'pricing_unit' => 'per_day',
                    'rate' => 4950,
                    'effective_from' => '2026-03-15',
                    'effective_to' => '2026-06-14',
                ],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->assertCount(3, $transportBatch);
        $peakRate = collect($transportBatch)->firstWhere('season_name', 'Peak Season');
        $this->assertNotNull($peakRate);

        $filteredTransport = $this->getJson('/api/v1/vendor-rates/transport?date=2026-05-01', $headers)
            ->assertStatus(200)
            ->json('data');
        $this->assertCount(1, array_values(array_filter($filteredTransport, fn ($r) => $r['id'] === $peakRate['id'])));

        // 3. Activity Supplier Rate (Adult + Child) + GET /vendor-rates/activities
        $activityVendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-ACT-01',
            'name' => 'Gulmarg Adventures',
            'category' => 'activity',
            'contact' => 'Suhail',
            'mobile' => '9876533300',
        ], $headers)->assertStatus(201)->json('data');

        $activityRate = $this->postJson("/api/v1/vendors/{$activityVendor['id']}/rates", [
            'rate_type' => 'activity',
            'activity_name' => 'Gondola Phase 1 + 2',
            'season_name' => 'Peak Season',
            'pricing_unit' => 'per_person',
            'rate' => 1800,
            'child_rate' => 1200,
            'effective_from' => '2026-03-15',
            'effective_to' => '2026-09-30',
        ], $headers)->assertStatus(201)->json('data');

        $this->assertEquals('1200.00', $activityRate['child_rate']);

        $activitiesList = $this->getJson('/api/v1/vendor-rates/activities?date=2026-05-01', $headers)
            ->assertStatus(200)
            ->json('data');
        $this->assertCount(1, array_values(array_filter($activitiesList, fn ($r) => $r['id'] === $activityRate['id'])));

        // 4. Package Costing: Transport (2 vehicles * 4950 * 4 days = 39600) + Activity ((2*1800 + 1*1200)*1 = 4800) => 44400
        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-KASH-TRP-01',
            'name' => 'Kashmir Peak Transport & Activity Package',
            'category' => 'domestic',
            'duration_days' => 5,
            'duration_nights' => 4,
        ], $headers)->assertStatus(201)->json('data');

        $pkgTrp = $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'transport',
            'vendor_id' => $transportVendor['id'],
            'vendor_rate_id' => $peakRate['id'],
            'description' => 'Innova Crysta Peak Season Transfer',
            'vehicle_category' => 'Innova Crysta',
            'season_name' => 'Peak Season',
            'quantity' => 2,
            'unit' => 'vehicle',
            'nights_days' => 4,
            'unit_cost' => 4950,
        ], $headers)->assertStatus(201);
        $this->assertEquals('39600.00', $pkgTrp->json('data.service.total_cost'));

        $pkgAct = $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'activity',
            'vendor_id' => $activityVendor['id'],
            'vendor_rate_id' => $activityRate['id'],
            'description' => 'Gondola Phase 1 + 2 Tickets',
            'season_name' => 'Peak Season',
            'quantity' => 2,
            'unit' => 'pax',
            'nights_days' => 1,
            'unit_cost' => 1800,
            'child_count' => 1,
            'child_rate' => 1200,
        ], $headers)->assertStatus(201);
        $this->assertEquals('4800.00', $pkgAct->json('data.service.total_cost'));
        $this->assertEquals('44400.00', $pkgAct->json('data.totals.base_cost'));

        // 5. Quotation Snapshot from Package (44400.00) + direct Builder items with 10% markup
        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Crysta Fleet Guest',
            'mobile' => '9876544400',
            'adults' => 2,
            'children' => 1,
        ], $headers)->assertStatus(201)->json('data');

        $quote = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'package_id' => $pkg['id'],
            'valid_until' => now()->addDays(15)->toDateString(),
        ], $headers)->assertStatus(201)->json('data');
        $this->assertEquals('44400.00', $quote['grand_total']);

        // Direct Transport item in Quotation Builder: 1 vehicle * 4500 * 3 days = 13500 net; 10% markup => 14850 gross
        $qTrp = $this->postJson("/api/v1/quotations/{$quote['id']}/items", [
            'day_no' => 1,
            'vendor_id' => $transportVendor['id'],
            'vendor_rate_id' => $peakRate['id'],
            'service_type' => 'Transportation - Private',
            'description' => 'Off Season Sedan Add-on',
            'vehicle_category' => 'Innova Crysta',
            'season_name' => 'Off Season',
            'rooms' => 1,
            'nights' => 3,
            'room_rate' => 4500,
            'markup_percent' => 10,
        ], $headers)->assertStatus(201);

        $this->assertEquals('4500.00', $qTrp->json('data.net_cost'));
        $this->assertEquals('4950.00', $qTrp->json('data.unit_rate'));
        $this->assertEquals('13500.00', $qTrp->json('data.cost_snapshot'));
        $this->assertEquals('14850.00', $qTrp->json('data.total'));

        // Direct Activity item in Quotation Builder: (2*1800 + 1*1200) = 4800/session * 2 sessions = 9600 net; 10% markup => 10560 gross
        $qAct = $this->postJson("/api/v1/quotations/{$quote['id']}/items", [
            'day_no' => 2,
            'vendor_id' => $activityVendor['id'],
            'vendor_rate_id' => $activityRate['id'],
            'service_type' => 'Activity',
            'description' => 'Gondola Excursion',
            'season_name' => 'Peak Season',
            'adult_count' => 2,
            'child_count' => 1,
            'nights' => 2,
            'room_rate' => 1800,
            'child_rate' => 1200,
            'markup_percent' => 10,
        ], $headers)->assertStatus(201);

        $this->assertEquals('4800.00', $qAct->json('data.net_cost'));
        $this->assertEquals('5280.00', $qAct->json('data.unit_rate'));
        $this->assertEquals('9600.00', $qAct->json('data.cost_snapshot'));
        $this->assertEquals('10560.00', $qAct->json('data.total'));
    }

    public function test_lead_type_normalization_on_b2c_portal_and_lead_update(): void
    {
        $headers = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $companyId = \App\Models\Company::active()->id;

        // Simulate legacy pre-patch DB row stored with lowercase 'b2c' (bypassing Eloquent mutator)
        $legacyId = (string) \Illuminate\Support\Str::uuid();
        \Illuminate\Support\Facades\DB::table('leads')->insert([
            'id' => $legacyId,
            'company_id' => $companyId,
            'lead_no' => 'JT/LD/26-27/0099',
            'lead_type' => 'b2c',
            'contact_name' => 'Sidrat',
            'mobile' => '9888664664',
            'email' => 'just.query@gmail.com',
            'adults' => 2,
            'children' => 0,
            'infants' => 0,
            'priority' => 'medium',
            'status' => 'new',
            'version' => 1,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $loaded = Lead::findOrFail($legacyId);
        $this->assertEquals('B2C', $loaded->lead_type);

        // PATCH with lowercase 'b2c', label alias, and canonical 'B2C' all succeed
        $upd = $this->patchJson("/api/v1/leads/{$legacyId}", [
            'version' => 1,
            'lead_type' => 'b2c',
            'destination_name' => 'Jammu and Kashmir',
            'adults' => 2,
        ], $headers)->assertStatus(200);

        $this->assertEquals('B2C', $upd->json('data.lead_type'));
        $this->assertEquals('Jammu and Kashmir', $upd->json('data.destination_name'));

        $updAlias = $this->patchJson("/api/v1/leads/{$legacyId}", [
            'version' => 2,
            'lead_type' => 'Client (B2C Direct)',
            'travel_month' => 'January',
        ], $headers)->assertStatus(200);

        $this->assertEquals('B2C', $updAlias->json('data.lead_type'));

        // Truly unrecognized lead_type still rejected cleanly with 422
        $this->patchJson("/api/v1/leads/{$legacyId}", [
            'version' => 3,
            'lead_type' => 'UNKNOWN_TYPE',
        ], $headers)->assertStatus(422);

        // B2C customer portal creates enquiries with canonical uppercase 'B2C'
        $this->seed(\Database\Seeders\DemoLoginsSeeder::class);
        $b2cHeaders = $this->loginAs('customer@justtours.in', 'Customer@2026!');
        $enq = $this->postJson('/api/v1/portal/customer/enquiries', [
            'adults' => 2,
            'special_requirements' => 'Kashmir',
        ], $b2cHeaders)->assertStatus(201);

        $this->assertEquals('B2C', $enq->json('data.lead_type'));
        $this->assertEquals('B2C', \Illuminate\Support\Facades\DB::table('leads')->where('id', $enq->json('data.id'))->value('lead_type'));
    }
}
