<?php

namespace Tests\Feature;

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
    }
}
