<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AiBusinessCardScannerTest extends TestCase
{
    use RefreshDatabase;

    private User $adminA;
    private string $tokenA;
    private Company $companyA;
    private string $tokenB;
    private Company $companyB;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(FoundationSeeder::class);

        $this->adminA = User::where('email', 'admin@justtours.in')->firstOrFail();
        $this->companyA = Company::findOrFail($this->adminA->company_id);
        $this->tokenA = $this->login('admin@justtours.in', 'Admin@2026!');

        $this->companyB = Company::create([
            'legal_name' => 'Tenant B Cards',
            'trade_name' => 'Tenant B Cards',
            'state_code' => '07',
            'currency_code' => 'INR',
            'is_active' => true,
        ]);
        $roleB = Role::create([
            'company_id' => $this->companyB->id,
            'name' => 'Super Admin B',
            'slug' => 'super_admin',
            'is_system' => true,
        ]);
        $roleA = Role::where('company_id', $this->companyA->id)->where('slug', 'super_admin')->firstOrFail();
        $roleB->permissions()->sync($roleA->permissions()->pluck('permissions.id')->all());

        $adminB = User::create([
            'company_id' => $this->companyB->id,
            'name' => 'Admin B',
            'email' => 'admin.cardb@example.com',
            'password_hash' => Hash::make('TenantB@2026!'),
            'status' => 'active',
        ]);
        $adminB->roles()->attach($roleB->id, ['is_primary' => true]);
        $this->tokenB = $this->login('admin.cardb@example.com', 'TenantB@2026!');
    }

    public function test_valid_card_scan_and_commit_as_lead_attaches_file_note_and_prevents_double_commit(): void
    {
        $this->enableGemini($this->tokenA, 'AIzaSyCardScanValidKey1234');
        Http::fake([
            'https://generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => ['parts' => [['text' => json_encode([
                        'company_name' => 'Mehta Textiles',
                        'contact_person' => 'Rohan Mehta',
                        'designation' => 'Director',
                        'mobile' => '9820011223',
                        'alt_mobile' => '022-40001122',
                        'email' => 'Rohan@MehtaTextiles.in',
                        'website' => 'https://mehtatextiles.in',
                        'address' => 'Lower Parel',
                        'city' => 'Mumbai',
                        'state' => 'Maharashtra',
                        'pincode' => '400013',
                        'country' => 'India',
                        'gstin' => '27aaacm1234f1z5',
                        'services' => ['Corporate Travel'],
                        'social_handles' => ['linkedin' => 'in/rohanmehta'],
                        'suggested_lead_type' => 'B2C',
                        'is_blurry_or_unreadable' => false,
                        'confidence' => ['overall' => 'high', 'mobile' => 'high'],
                    ])]]],
                ]],
                'usageMetadata' => ['promptTokenCount' => 250, 'candidatesTokenCount' => 150, 'totalTokenCount' => 400],
            ], 200),
        ]);

        $res = $this->withToken($this->tokenA)->post('/api/v1/ai/business-cards/scan', [
            'file' => UploadedFile::fake()->image('card.jpg', 600, 350),
        ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.status', 'extracted')
            ->assertJsonPath('data.extracted_json.mobile_normalized', '+919820011223')
            ->assertJsonPath('data.extracted_json.email_normalized', 'rohan@mehtatextiles.in')
            ->assertJsonPath('data.extracted_json.mobile_is_indian_valid', true)
            ->assertJsonPath('data.duplicate_matches_json.total_matches', 0);

        $scanId = $res->json('data.id');

        $leadRes = $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$scanId}/commit-lead", [
            'lead_type' => 'B2C',
            'destination_name' => 'Kashmir',
        ])->assertStatus(201)
            ->assertJsonPath('data.contact_name', 'Rohan Mehta')
            ->assertJsonPath('data.mobile', '+919820011223')
            ->assertJsonPath('data.source.name', 'Business Card Scan');

        $lead = Lead::with(['attachments', 'notes'])->findOrFail($leadRes->json('data.id'));
        $this->assertCount(1, $lead->attachments);
        $this->assertSame('business_card', $lead->attachments->first()->category);
        $this->assertCount(1, $lead->notes);
        $this->assertStringContainsString('Mehta Textiles', $lead->notes->first()->body);

        // Duplicate commit prevention (409)
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$scanId}/commit-lead", [
            'lead_type' => 'B2C',
        ])->assertStatus(409);

        // History listing
        $this->withToken($this->tokenA)->getJson('/api/v1/ai/business-cards')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
    }

    public function test_blurry_image_missing_mobile_and_international_phone_warn_without_rejecting_extraction(): void
    {
        $this->enableGemini($this->tokenA, 'AIzaSyCardWarnTestKey12345');
        Http::fakeSequence()
            ->push(['candidates' => [['content' => ['parts' => [['text' => json_encode([
                'company_name' => null, 'contact_person' => null, 'mobile' => null, 'email' => null,
                'is_blurry_or_unreadable' => true, 'confidence' => ['overall' => 'low'],
            ])]]]]]], 200)
            ->push(['candidates' => [['content' => ['parts' => [['text' => json_encode([
                'company_name' => 'Dubai Tours LLC', 'contact_person' => 'Omar Ali',
                'mobile' => '+971501234567', 'email' => 'omar@dubaitours.ae',
                'is_blurry_or_unreadable' => false, 'confidence' => ['overall' => 'high'],
            ])]]]]]], 200);

        // 1. Blurry + missing mobile
        $blurry = $this->withToken($this->tokenA)->post('/api/v1/ai/business-cards/scan', [
            'file' => UploadedFile::fake()->image('blurry.png'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.extracted_json.is_blurry_or_unreadable', true)
            ->assertJsonPath('data.extracted_json.mobile_is_indian_valid', false);

        // Cannot commit as Lead with missing mobile
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$blurry->json('data.id')}/commit-lead", [
            'contact_name' => 'Blurry Contact',
        ])->assertStatus(422);

        // 2. International phone preserved during extraction
        $intl = $this->withToken($this->tokenA)->post('/api/v1/ai/business-cards/scan', [
            'file' => UploadedFile::fake()->image('intl.webp'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.extracted_json.mobile', '+971501234567')
            ->assertJsonPath('data.extracted_json.mobile_is_indian_valid', false);

        // Lead commit enforces existing Indian mobile rule
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$intl->json('data.id')}/commit-lead", [
            'lead_type' => 'B2C',
        ])->assertStatus(422);
    }

    public function test_duplicate_lead_customer_agent_and_b2b_agent_requirement(): void
    {
        $existingLead = Lead::create([
            'company_id' => $this->companyA->id,
            'lead_no' => 'JT/LD/26-27/8801',
            'lead_type' => 'B2C',
            'contact_name' => 'Priya Nair',
            'mobile' => '+919811122233',
            'email' => 'priya@horizon.in',
            'adults' => 2,
            'priority' => 'medium',
            'status' => 'new',
            'owner_user_id' => $this->adminA->id,
        ]);
        $existingCustomer = Customer::create([
            'company_id' => $this->companyA->id,
            'customer_code' => 'CUST-AI-01',
            'name' => 'Priya Nair',
            'mobile' => '+919811122233',
            'email' => 'priya@horizon.in',
            'status' => 'active',
        ]);
        $existingAgent = Agent::create([
            'company_id' => $this->companyA->id,
            'agent_code' => 'AGT-AI-01',
            'trading_name' => 'Horizon Holidays',
            'legal_name' => 'Horizon Holidays Pvt Ltd',
            'contact_name' => 'Priya Nair',
            'mobile' => '+919811122233',
            'email' => 'priya@horizon.in',
            'status' => 'active',
        ]);

        $this->enableGemini($this->tokenA, 'AIzaSyCardDupTestKey123456');
        Http::fake([
            '*' => Http::response(['candidates' => [['content' => ['parts' => [['text' => json_encode([
                'company_name' => 'Horizon Holidays',
                'contact_person' => 'Priya Nair',
                'mobile' => '9811122233',
                'email' => 'priya@horizon.in',
                'city' => 'Kochi',
                'is_blurry_or_unreadable' => false,
            ])]]]]]], 200),
        ]);

        $scanRes = $this->withToken($this->tokenA)->post('/api/v1/ai/business-cards/scan', [
            'file' => UploadedFile::fake()->image('priya.jpg'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.extracted_json.suggested_lead_type', 'B2B')
            ->assertJsonPath('data.duplicate_matches_json.leads.0.id', $existingLead->id)
            ->assertJsonPath('data.duplicate_matches_json.customers.0.id', $existingCustomer->id)
            ->assertJsonPath('data.duplicate_matches_json.agents.0.id', $existingAgent->id);

        $scanId = $scanRes->json('data.id');

        // B2B requires agent_id
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$scanId}/commit-lead", [
            'lead_type' => 'B2B',
        ])->assertStatus(422);

        // Unconfirmed duplicate lead rejected with 409
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$scanId}/commit-lead", [
            'lead_type' => 'B2B',
            'agent_id' => $existingAgent->id,
        ])->assertStatus(409);

        // Link to existing Customer (updates city only when confirm_update=true, no duplicate Customer created)
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$scanId}/link-customer", [
            'customer_id' => $existingCustomer->id,
            'confirm_update' => true,
            'update_fields' => ['city' => 'Kochi'],
        ])->assertOk();
        $this->assertSame('Kochi', $existingCustomer->fresh()->city);
        $this->assertSame(1, Customer::where('company_id', $this->companyA->id)->count());

        // Second scan linked to existing Agent + creates linked B2B lead
        $scanId2 = $this->withToken($this->tokenA)->post('/api/v1/ai/business-cards/scan', [
            'file' => UploadedFile::fake()->image('priya2.jpg'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        $this->withToken($this->tokenA)->postJson("/api/v1/ai/business-cards/{$scanId2}/link-agent", [
            'agent_id' => $existingAgent->id,
            'create_lead' => true,
            'destination_name' => 'Goa',
        ])->assertOk()->assertJsonPath('data.lead.lead_type', 'B2B')
            ->assertJsonPath('data.lead.agent_id', $existingAgent->id);
        $this->assertSame(1, Agent::where('company_id', $this->companyA->id)->count());
    }

    public function test_unauthorized_and_cross_tenant_access_denied(): void
    {
        $this->getJson('/api/v1/ai/business-cards')->assertStatus(401);

        $scanId = $this->withToken($this->tokenA)->post('/api/v1/ai/business-cards/upload', [
            'file' => UploadedFile::fake()->image('tenant-a.jpg'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        $this->withToken($this->tokenB)->getJson("/api/v1/ai/business-cards/{$scanId}")->assertStatus(403);
        $this->withToken($this->tokenB)->patchJson("/api/v1/ai/business-cards/{$scanId}", ['contact_person' => 'Hack'])->assertStatus(403);
        $this->withToken($this->tokenB)->postJson("/api/v1/ai/business-cards/{$scanId}/check-duplicates")->assertStatus(403);
        $this->withToken($this->tokenB)->postJson("/api/v1/ai/business-cards/{$scanId}/commit-lead")->assertStatus(403);
        $this->withToken($this->tokenB)->postJson("/api/v1/ai/business-cards/{$scanId}/discard")->assertStatus(403);
        $this->withToken($this->tokenB)->getJson('/api/v1/ai/business-cards')->assertOk()->assertJsonPath('meta.total', 0);
    }

    private function enableGemini(string $token, string $key): void
    {
        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
            'providers' => ['gemini' => ['api_key' => $key]],
        ], ['Authorization' => "Bearer {$token}"])->assertOk();
    }

    private function login(string $email, string $password): string
    {
        return $this->postJson('/api/v1/auth/login', [
            'email' => $email,
            'password' => $password,
        ])->assertOk()->json('data.access_token');
    }
}
