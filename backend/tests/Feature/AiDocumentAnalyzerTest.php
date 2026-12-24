<?php

namespace Tests\Feature;

use App\Jobs\ProcessAiDocumentJob;
use App\Models\AiDocumentJob;
use App\Models\Company;
use App\Models\Destination;
use App\Models\Hotel;
use App\Models\Lead;
use App\Models\Package;
use App\Models\Quotation;
use App\Models\Role;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AiDocumentAnalyzerTest extends TestCase
{
    use RefreshDatabase;

    private User $adminA;
    private string $tokenA;
    private Company $companyA;
    private Destination $destSrinagar;
    private Hotel $hotelNaqash;
    private Lead $leadA;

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

        $this->destSrinagar = Destination::create([
            'company_id' => $this->companyA->id,
            'name' => 'Srinagar',
            'state_country_label' => 'J&K, India',
            'is_active' => true,
        ]);
        $vendor = Vendor::create([
            'company_id' => $this->companyA->id,
            'vendor_code' => 'VND-AI-001',
            'name' => 'Naqash Hospitality',
            'category' => 'hotel',
            'contact' => 'Tariq',
            'mobile' => '+919876543288',
            'status' => 'active',
        ]);
        $this->hotelNaqash = Hotel::create([
            'company_id' => $this->companyA->id,
            'vendor_id' => $vendor->id,
            'destination_id' => $this->destSrinagar->id,
            'name' => 'Hotel Naqash Residency',
            'category' => '3_star',
            'is_active' => true,
        ]);
        $this->leadA = Lead::create([
            'company_id' => $this->companyA->id,
            'lead_no' => 'JT/LD/26-27/9001',
            'lead_type' => 'B2C',
            'contact_name' => 'Aarav Sharma',
            'mobile' => '+919876543299',
            'email' => 'aarav@example.com',
            'adults' => 2,
            'children' => 1,
            'infants' => 0,
            'priority' => 'medium',
            'status' => 'new',
            'owner_user_id' => $this->adminA->id,
        ]);

        // Isolated Tenant B
        $this->companyB = Company::create([
            'legal_name' => 'Tenant B Holidays',
            'trade_name' => 'Tenant B Holidays',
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
            'email' => 'admin.docb@example.com',
            'password_hash' => Hash::make('TenantB@2026!'),
            'status' => 'active',
        ]);
        $adminB->roles()->attach($roleB->id, ['is_primary' => true]);
        $this->tokenB = $this->login('admin.docb@example.com', 'TenantB@2026!');
    }

    public function test_valid_pdf_upload_analyze_grounding_edit_preview_and_draft_quotation_commit(): void
    {
        $this->enableGemini($this->tokenA, 'AIzaSyDocAnalyzerValidKey123');
        Http::fake([
            'https://generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => ['parts' => [['text' => json_encode($this->sampleExtraction())]]],
                ]],
                'usageMetadata' => ['promptTokenCount' => 500, 'candidatesTokenCount' => 300, 'totalTokenCount' => 800],
            ], 200),
        ]);

        $pdf = $this->fakePdf('kashmir-itinerary.pdf');

        // Step 1: Analyze (upload + extract)
        $res = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/analyze', [
            'file' => $pdf,
            'doc_type' => 'travel_itinerary',
        ], ['Accept' => 'application/json'])
            ->assertStatus(201)
            ->assertJsonPath('data.status', 'extracted')
            ->assertJsonPath('data.doc_type', 'travel_itinerary')
            ->assertJsonPath('data.extracted_json.grounding.destinations.0.match_status', 'matched')
            ->assertJsonPath('data.extracted_json.grounding.destinations.0.matched_id', $this->destSrinagar->id)
            ->assertJsonPath('data.extracted_json.grounding.destinations.1.match_status', 'unmatched')
            ->assertJsonPath('data.extracted_json.grounding.hotels.0.match_status', 'matched')
            ->assertJsonPath('data.extracted_json.grounding.hotels.1.match_status', 'uncertain');

        $jobId = $res->json('data.id');
        // No auto-created masters!
        $this->assertSame(1, Destination::where('company_id', $this->companyA->id)->count());
        $this->assertSame(1, Hotel::where('company_id', $this->companyA->id)->count());

        // Step 2: Manual correction via PATCH
        $this->withToken($this->tokenA)->patchJson("/api/v1/ai/documents/{$jobId}", [
            'package_name' => 'Kashmir Family Escape (Reviewed)',
        ])->assertOk()->assertJsonPath('data.extracted_json.package_name', 'Kashmir Family Escape (Reviewed)');

        // Step 3: Itinerary preview
        $this->withToken($this->tokenA)->getJson("/api/v1/ai/documents/{$jobId}/itinerary-preview")
            ->assertOk()
            ->assertJsonPath('data.package_name', 'Kashmir Family Escape (Reviewed)')
            ->assertJsonPath('data.provenance.missing.0', 'tcs_percent')
            ->assertJsonPath('data.needs_human_review_count', 3);

        // Step 4: Commit as NEW DRAFT quotation
        $quoteRes = $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobId}/commit-quotation", [
            'mode' => 'new_draft',
            'lead_id' => $this->leadA->id,
        ])->assertStatus(201)
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.title', 'Kashmir Family Escape (Reviewed)');

        $quoteId = $quoteRes->json('data.id');
        $quotation = Quotation::with(['days', 'items'])->findOrFail($quoteId);
        $this->assertCount(2, $quotation->days);
        $this->assertCount(3, $quotation->items); // 2 hotels + 1 transport
        $this->assertSame($this->hotelNaqash->id, $quotation->items->first()->hotel_id);
        $this->assertGreaterThan(0, (float) $quotation->grand_total);

        // Duplicate commit prevention (409 Conflict)
        $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobId}/commit-quotation", [
            'mode' => 'new_draft',
            'lead_id' => $this->leadA->id,
        ])->assertStatus(409);

        $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobId}/commit-package", [
            'category' => 'domestic',
        ])->assertStatus(409);

        // History endpoint includes committed job
        $this->withToken($this->tokenA)->getJson('/api/v1/ai/documents')
            ->assertOk()
            ->assertJsonPath('meta.total', 1);
    }

    public function test_invalid_and_oversized_files_are_rejected(): void
    {
        $docx = UploadedFile::fake()->create('itinerary.docx', 100, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        $this->withToken($this->tokenA)->post('/api/v1/ai/documents/upload', [
            'file' => $docx,
        ], ['Accept' => 'application/json'])->assertStatus(422);

        $bigPdf = UploadedFile::fake()->create('huge.pdf', 11000, 'application/pdf');
        $this->withToken($this->tokenA)->post('/api/v1/ai/documents/upload', [
            'file' => $bigPdf,
        ], ['Accept' => 'application/json'])->assertStatus(422);
    }

    public function test_malformed_ai_output_and_missing_key_mark_job_failed(): void
    {
        // Upload first (two-step flow)
        $jobId1 = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/upload', [
            'file' => $this->fakePdf('doc1.pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        // Missing API key
        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
        ], ['Authorization' => "Bearer {$this->tokenA}"])->assertOk();

        $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobId1}/analyze")
            ->assertStatus(422)
            ->assertJsonPath('code', 'AI_KEY_MISSING')
            ->assertJsonPath('job_status', 'failed');

        // Malformed AI output
        $this->enableGemini($this->tokenA, 'AIzaSyMalformedTestKey1234');
        Http::fake([
            '*' => Http::response(['candidates' => [['content' => ['parts' => [['text' => 'NOT JSON AT ALL']]]]]], 200),
        ]);

        $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobId1}/analyze")
            ->assertStatus(502)
            ->assertJsonPath('code', 'AI_INVALID_JSON')
            ->assertJsonPath('job_status', 'failed');
    }

    public function test_package_creation_and_existing_quotation_protection(): void
    {
        $this->enableGemini($this->tokenA, 'AIzaSyPackageCommitKey1234');
        Http::fake([
            '*' => Http::response([
                'candidates' => [['content' => ['parts' => [['text' => json_encode($this->sampleExtraction())]]]]],
                'usageMetadata' => ['promptTokenCount' => 100, 'candidatesTokenCount' => 100, 'totalTokenCount' => 200],
            ], 200),
        ]);

        // Job 1 -> Save as reusable Package
        $jobPkg = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/analyze', [
            'file' => $this->fakePdf('pkg.pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        $pkgRes = $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobPkg}/commit-package", [
            'category' => 'domestic',
        ])->assertStatus(201)
            ->assertJsonPath('data.status', 'draft');

        $pkg = Package::with(['days', 'services', 'destinations'])->findOrFail($pkgRes->json('data.id'));
        $this->assertCount(2, $pkg->days);
        $this->assertCount(3, $pkg->services);
        $this->assertCount(1, $pkg->destinations);

        // Job 2 -> Protected accepted / withdrawn quotations CANNOT be modified
        $accepted = Quotation::create([
            'company_id' => $this->companyA->id,
            'quotation_no' => 'JT/QT/26-27/ACC1',
            'revision_no' => 1,
            'lead_id' => $this->leadA->id,
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(5)->toDateString(),
            'status' => 'accepted',
            'grand_total' => 50000,
            'prepared_by' => $this->adminA->id,
        ]);
        $withdrawn = Quotation::create([
            'company_id' => $this->companyA->id,
            'quotation_no' => 'JT/QT/26-27/WTH1',
            'revision_no' => 1,
            'lead_id' => $this->leadA->id,
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(5)->toDateString(),
            'status' => 'withdrawn',
            'grand_total' => 30000,
            'prepared_by' => $this->adminA->id,
        ]);

        $jobAppend = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/analyze', [
            'file' => $this->fakePdf('append.pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobAppend}/commit-quotation", [
            'mode' => 'append_draft',
            'quotation_id' => $accepted->id,
        ])->assertStatus(409);

        $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobAppend}/commit-quotation", [
            'mode' => 'append_draft',
            'quotation_id' => $withdrawn->id,
        ])->assertStatus(409);

        // Accepted & withdrawn remain untouched and job stays extracted (not committed!)
        $this->assertSame(0, $accepted->days()->count());
        $this->assertSame(0, $withdrawn->days()->count());
        $this->assertSame('extracted', AiDocumentJob::findOrFail($jobAppend)->status);
    }

    public function test_package_commit_handles_array_valued_day_fields_safely(): void
    {
        $this->enableGemini($this->tokenA, 'AIzaSyPackageArrayKey1234');
        $arraySample = $this->sampleExtraction();
        $arraySample['days'][0]['meals'] = ['Breakfast', 'Dinner'];
        $arraySample['days'][0]['sightseeing'] = ['Dal Lake', 'Mughal Gardens'];
        $arraySample['days'][0]['activities'] = ['Shikara Ride'];
        $arraySample['days'][0]['transport'] = ['Private AC Innova'];

        Http::fake([
            '*' => Http::response([
                'candidates' => [['content' => ['parts' => [['text' => json_encode($arraySample)]]]]],
                'usageMetadata' => ['promptTokenCount' => 100, 'candidatesTokenCount' => 100, 'totalTokenCount' => 200],
            ], 200),
        ]);

        $jobArrayPkg = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/analyze', [
            'file' => $this->fakePdf('pkg-array-fields.pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        $pkgArrRes = $this->withToken($this->tokenA)->postJson("/api/v1/ai/documents/{$jobArrayPkg}/commit-package", [
            'category' => 'domestic',
        ])->assertStatus(201);

        $pkgArr = Package::with('days')->findOrFail($pkgArrRes->json('data.id'));
        $day1 = $pkgArr->days->firstWhere('day_no', 1);
        $this->assertNotNull($day1);
        $this->assertSame('Breakfast, Dinner', $day1->meals);
        $this->assertSame('Dal Lake, Mughal Gardens', $day1->sightseeing);
    }

    public function test_cross_company_access_denied(): void
    {
        $jobId = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/upload', [
            'file' => $this->fakePdf('tenant-a.pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        $this->withToken($this->tokenB)->getJson("/api/v1/ai/documents/{$jobId}")->assertStatus(403);
        $this->withToken($this->tokenB)->patchJson("/api/v1/ai/documents/{$jobId}", ['package_name' => 'Hack'])->assertStatus(403);
        $this->withToken($this->tokenB)->getJson("/api/v1/ai/documents/{$jobId}/itinerary-preview")->assertStatus(403);
        $this->withToken($this->tokenB)->postJson("/api/v1/ai/documents/{$jobId}/analyze")->assertStatus(403);
        $this->withToken($this->tokenB)->postJson("/api/v1/ai/documents/{$jobId}/commit-package", ['category' => 'domestic'])->assertStatus(403);
        $this->withToken($this->tokenB)->getJson('/api/v1/ai/documents')->assertOk()->assertJsonPath('meta.total', 0);
    }

    public function test_portal_only_users_cannot_access_ai_tools(): void
    {
        $jobId = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/upload', [
            'file' => $this->fakePdf('staff-only.pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('data.id');

        foreach (['b2b_agent', 'b2c_customer'] as $slug) {
            $role = Role::where('company_id', $this->companyA->id)->where('slug', $slug)->firstOrFail();
            $portalUser = User::create([
                'company_id' => $this->companyA->id,
                'name' => "Portal {$slug}",
                'email' => "{$slug}.qa@example.com",
                'mobile' => $slug === 'b2b_agent' ? '+919876500011' : '+919876500012',
                'password_hash' => Hash::make('Portal@2026!'),
                'status' => 'active',
                'is_platform_admin' => false,
            ]);
            $portalUser->roles()->attach($role->id, ['is_primary' => true]);
            $tok = $this->login($portalUser->email, 'Portal@2026!');

            $this->withToken($tok)->getJson('/api/v1/ai/documents')->assertStatus(403);
            $this->withToken($tok)->getJson("/api/v1/ai/documents/{$jobId}")->assertStatus(403);
            $this->withToken($tok)->getJson('/api/v1/ai/business-cards')->assertStatus(403);
            $this->withToken($tok)->getJson('/api/v1/ai/settings')->assertStatus(403);
            $this->withToken($tok)->getJson('/api/v1/ai/usage')->assertStatus(403);
        }
    }

    public function test_queue_mode_dispatches_job_and_returns_202_when_async_queue_configured(): void
    {
        Queue::fake();
        config(['queue.default' => 'database']);

        $this->putJson('/api/v1/ai/settings', [
            'enabled' => true,
            'active_provider' => 'gemini',
            'execution_mode' => 'queue',
            'providers' => ['gemini' => ['api_key' => 'AIzaSyQueueModeTestKey9999']],
        ], ['Authorization' => "Bearer {$this->tokenA}"])->assertOk();

        $res = $this->withToken($this->tokenA)->post('/api/v1/ai/documents/analyze', [
            'file' => $this->fakePdf('queued.pdf'),
        ], ['Accept' => 'application/json'])
            ->assertStatus(202)
            ->assertJsonPath('data.status', 'queued')
            ->assertJsonPath('meta.queued', true);

        $jobId = $res->json('data.id');
        Queue::assertPushed(ProcessAiDocumentJob::class, fn (ProcessAiDocumentJob $q) => $q->jobId === $jobId);
    }

    private function sampleExtraction(): array
    {
        return [
            'doc_type' => 'travel_itinerary',
            'package_name' => 'Kashmir Family Escape',
            'customer' => ['name' => 'Aarav Sharma', 'mobile' => '9876543299', 'email' => 'aarav@example.com', 'city' => 'Mumbai'],
            'travel_start' => '2027-01-10',
            'travel_end' => '2027-01-12',
            'duration_days' => 2,
            'duration_nights' => 1,
            'travellers' => ['adults' => 2, 'children' => 1, 'infants' => 0],
            'destinations' => ['Srinagar', 'Unknown Valley'],
            'days' => [
                ['day_no' => 1, 'day_date' => '2027-01-10', 'destination' => 'Srinagar', 'title' => 'Arrival & Dal Lake', 'description' => 'Shikara ride.', 'meals' => 'Dinner', 'transport' => 'Innova'],
                ['day_no' => 2, 'day_date' => '2027-01-11', 'destination' => 'Unknown Valley', 'title' => 'Day Excursion', 'description' => 'Sightseeing.', 'meals' => 'Breakfast', 'transport' => 'Innova'],
            ],
            'hotels' => [
                ['name' => 'Hotel Naqash Residency', 'destination' => 'Srinagar', 'room_category' => 'Deluxe Room', 'meal_plan' => 'MAP', 'nights' => 1, 'rooms' => 1, 'unit_rate' => 4000],
                ['name' => 'Hotel Naqash Residen', 'destination' => 'Srinagar', 'room_category' => 'Deluxe', 'meal_plan' => 'CP', 'nights' => 1, 'rooms' => 1, 'unit_rate' => 3500],
            ],
            'transportation' => [
                ['mode' => 'road', 'vehicle_type' => 'Toyota Innova', 'description' => 'Private AC Innova', 'unit_rate' => 3500],
            ],
            'activities' => [],
            'inclusions' => ['Hotel stay', 'Airport transfers'],
            'exclusions' => ['Airfare'],
            'pricing' => ['package_cost' => 11000, 'currency' => 'INR', 'gst_percent' => 5, 'gst_amount' => null, 'tcs_percent' => null, 'tcs_amount' => null, 'grand_total' => null],
            'terms_and_conditions' => '50% advance required.',
            'provenance' => [
                'found' => ['package_name', 'travel_start', 'hotels'],
                'inferred' => ['duration_nights'],
                'missing' => ['tcs_percent'],
            ],
        ];
    }

    private function fakePdf(string $name): UploadedFile
    {
        return UploadedFile::fake()->createWithContent(
            $name,
            "%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF"
        );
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
