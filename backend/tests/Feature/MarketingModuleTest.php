<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\MarketingCampaign;
use App\Models\MarketingCampaignRecipient;
use App\Models\MarketingLandingPage;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MarketingModuleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
    }

    private function adminHeaders(): array
    {
        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ]);
        $res->assertStatus(200);
        return ['Authorization' => 'Bearer ' . $res->json('data.access_token')];
    }

    public function test_marketing_dashboard_kpis_and_recent_campaigns(): void
    {
        $headers = $this->adminHeaders();

        $res = $this->getJson('/api/v1/marketing/dashboard', $headers)->assertStatus(200);
        $res->assertJsonStructure([
            'data' => [
                'kpis' => [
                    'month_label',
                    'month_campaigns',
                    'campaigns_growth_pct',
                    'month_leads',
                    'leads_growth_pct',
                    'month_messages_sent',
                    'messages_growth_pct',
                    'month_responses',
                    'responses_growth_pct',
                    'birthday_customers_count',
                    'anniversary_customers_count',
                ],
                'recent_campaigns',
            ],
        ]);
    }

    public function test_client_groups_sync_customers_templates_and_campaign_launch(): void
    {
        $headers = $this->adminHeaders();
        $company = Company::active();

        // Seed 2 customers (one with birthday this month)
        Customer::create([
            'company_id' => $company->id,
            'customer_code' => 'CUST-MKT-01',
            'name' => 'Riya Sen',
            'mobile' => '+919811112222',
            'email' => 'riya@example.com',
            'dob' => now()->format('Y-m-d'),
            'status' => 'active',
        ]);
        Customer::create([
            'company_id' => $company->id,
            'customer_code' => 'CUST-MKT-02',
            'name' => 'Karan Malhotra',
            'mobile' => '+919811113333',
            'email' => 'karan@example.com',
            'dob' => now()->subMonths(3)->format('Y-m-d'),
            'status' => 'active',
        ]);

        // 1. Create Client Group and sync CRM customers
        $grp = $this->postJson('/api/v1/marketing/client-groups', [
            'name' => 'VIP Holiday Clients',
            'description' => 'High-value leisure travellers',
        ], $headers)->assertStatus(201)->json('data');

        $sync = $this->postJson("/api/v1/marketing/client-groups/{$grp['id']}/sync-customers", [], $headers)
            ->assertStatus(200)
            ->json('data');
        $this->assertGreaterThanOrEqual(2, $sync['added']);

        // 2. Create Email Template & WhatsApp Template (5 formats)
        $emailTpl = $this->postJson('/api/v1/marketing/templates', [
            'channel' => 'email',
            'name' => 'Birthday Special Offer',
            'subject' => 'Happy Birthday from JUST Tours!',
            'body' => 'Dear {{name}}, enjoy 10% off your next holiday!',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson('/api/v1/marketing/templates', [
            'channel' => 'whatsapp',
            'name' => 'Goa Winter Deal WA',
            'whatsapp_formats' => [
                'Hi {{name}}, Goa 3N/4D package starting INR 12,999!',
                'Limited seats for December!',
            ],
        ], $headers)->assertStatus(201);

        // 3. Create Birthday Campaign, test send, and launch (only birthday-month customer gets it)
        $camp = $this->postJson('/api/v1/marketing/campaigns', [
            'title' => 'December Birthday Wishes',
            'channel' => 'email',
            'campaign_type' => 'birthday',
            'template_id' => $emailTpl['id'],
            'client_group_id' => $grp['id'],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/marketing/campaigns/{$camp['id']}/test", [
            'recipient' => 'preview@example.com',
        ], $headers)->assertStatus(200);

        $launched = $this->postJson("/api/v1/marketing/campaigns/{$camp['id']}/launch", [], $headers)
            ->assertStatus(200)
            ->json('data');

        $this->assertSame('sent', $launched['status']);
        $this->assertSame(1, $launched['sent_count']);
        $this->assertSame(1, MarketingCampaignRecipient::where('campaign_id', $camp['id'])->count());
    }

    public function test_landing_page_creation_public_view_and_lead_capture(): void
    {
        $headers = $this->adminHeaders();

        $lp = $this->postJson('/api/v1/marketing/landing-pages', [
            'name' => 'Kashmir Winter Escape',
            'slug' => 'kashmir-winter-escape',
            'banner_heading' => 'Magical Kashmir 5N/6D',
            'banner_subheading' => 'Snowfall, Gondola & Houseboat Stay',
            'main_heading' => 'Book Your Dream Kashmir Trip',
            'cta_text' => 'Get Free Quote',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson('/api/v1/marketing/landing-pages', [
            'name' => 'Another page', 'slug' => 'Kashmir Winter Escape', 'banner_heading' => 'New trip',
        ], $headers)->assertUnprocessable();

        // Public view increments views_count
        $this->getJson("/api/v1/public/landing-pages/{$lp['slug']}")
            ->assertStatus(200)
            ->assertJsonPath('data.page.banner_heading', 'Magical Kashmir 5N/6D');

        // Public enquiry creates a Lead and increments leads_count
        $enq = $this->postJson("/api/v1/public/landing-pages/{$lp['slug']}/enquire", [
            'contact_name' => 'Neha Sharma',
            'mobile' => '9876541234',
            'email' => 'neha@example.com',
            'adults' => 2,
        ])->assertStatus(201);

        $leadNo = $enq->json('data.lead_no');
        $lead = Lead::with('source')->where('lead_no', $leadNo)->firstOrFail();
        $this->assertSame('Landing Page', $lead->source?->name);
        $this->assertSame('kashmir-winter-escape', $lead->utm_campaign);

        $freshLp = MarketingLandingPage::findOrFail($lp['id']);
        $this->assertSame(1, $freshLp->views_count);
        $this->assertSame(1, $freshLp->leads_count);
    }
}
