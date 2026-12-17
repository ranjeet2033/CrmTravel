<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class WebsiteModuleTest extends TestCase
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
        return ['Authorization' => 'Bearer ' . $res->json('data.access_token')];
    }

    public function test_rbac_blocks_sales_executive_from_website_settings_and_cms(): void
    {
        $company = Company::active();
        $salesRole = Role::where('name', 'Sales Executive')->firstOrFail();

        $salesUser = User::create([
            'company_id' => $company->id,
            'name' => 'Sales Exec Website Test',
            'email' => 'sales.web@justtours.in',
            'mobile' => '+919899990001',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $salesUser->roles()->attach($salesRole->id, ['is_primary' => true]);

        $salesHeaders = $this->loginAs('sales.web@justtours.in', 'Sales@2026!');

        $this->getJson('/api/v1/website/settings', $salesHeaders)->assertStatus(403);
        $this->putJson('/api/v1/website/settings', ['company_name' => 'Hacked'], $salesHeaders)->assertStatus(403);
        $this->postJson('/api/v1/website/cms-pages', ['name' => 'Test'], $salesHeaders)->assertStatus(403);
    }

    public function test_admin_can_manage_all_website_submodules_and_public_payload(): void
    {
        $headers = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        // 1. Website Settings
        $this->putJson('/api/v1/website/settings', [
            'company_name' => 'JUST Tours & Travels',
            'contact_phone' => '+91-9876543210',
            'contact_email' => 'info@justtours.in',
            'whatsapp_number' => '+91-9876543210',
            'query_email' => 'leads@justtours.in',
            'contact_address' => 'Connaught Place, New Delhi',
            'meta_title' => 'Best India & International Holiday Packages',
            'meta_keywords' => 'kashmir, goa, bali, dubai tours',
            'meta_description' => 'Book curated holiday packages with JUST Tours.',
            'header_script' => '<!-- GA4 -->',
            'footer_script' => '<!-- Chat -->',
        ], $headers)->assertStatus(200)
            ->assertJsonPath('data.company_name', 'JUST Tours & Travels');

        // 2. CMS Page
        $cms = $this->postJson('/api/v1/website/cms-pages', [
            'name' => 'About Us',
            'slug' => 'about-us',
            'page_type' => 'header',
            'content' => 'Welcome to JUST Tours.',
        ], $headers)->assertStatus(201)->json('data');

        // 3. Home Banner
        $banner = $this->postJson('/api/v1/website/banners', [
            'name' => 'Winter Kashmir Sale',
            'subtitle' => 'Flat 15% Off',
            'photo_url' => 'https://example.com/kashmir.jpg',
        ], $headers)->assertStatus(201)->json('data');

        // 4. Destination
        $dest = $this->postJson('/api/v1/website/destinations', [
            'name' => 'Kashmir',
            'tagline' => 'Paradise on Earth',
        ], $headers)->assertStatus(201)->json('data');

        // 5. Blog
        $blog = $this->postJson('/api/v1/website/blogs', [
            'name' => 'Top 5 Places in Gulmarg',
            'excerpt' => 'Gondola, Apharwat Peak and more.',
        ], $headers)->assertStatus(201)->json('data');

        // 6. Gallery
        $photo = $this->postJson('/api/v1/website/gallery', [
            'title' => 'Dal Lake Sunset',
            'category' => 'Kashmir',
            'photo_url' => 'https://example.com/dal.jpg',
        ], $headers)->assertStatus(201)->json('data');

        // 7. Testimonial
        $testi = $this->postJson('/api/v1/website/testimonials', [
            'name' => 'Ananya Verma',
            'destination' => 'Bali',
            'rating' => 5,
            'quote' => 'Seamless honeymoon trip!',
        ], $headers)->assertStatus(201)->json('data');

        // 8. Package Theme
        $theme = $this->postJson('/api/v1/website/themes', [
            'name' => 'Honeymoon Specials',
            'description' => 'Romantic getaways',
        ], $headers)->assertStatus(201)->json('data');

        // Public Website Payload
        $pub = $this->getJson('/api/v1/public/website')->assertStatus(200);
        $pub->assertJsonPath('data.settings.company_name', 'JUST Tours & Travels');
        $this->assertCount(1, $pub->json('data.banners'));
        $this->assertCount(1, $pub->json('data.cms_pages'));
        $this->assertCount(1, $pub->json('data.destinations'));
        $this->assertCount(1, $pub->json('data.blogs'));
        $this->assertCount(1, $pub->json('data.gallery'));
        $this->assertCount(1, $pub->json('data.testimonials'));
        $this->assertCount(1, $pub->json('data.themes'));

        // Delete checks
        $this->deleteJson("/api/v1/website/cms-pages/{$cms['id']}", [], $headers)->assertStatus(200);
        $this->deleteJson("/api/v1/website/banners/{$banner['id']}", [], $headers)->assertStatus(200);
        $this->deleteJson("/api/v1/website/destinations/{$dest['id']}", [], $headers)->assertStatus(200);
        $this->deleteJson("/api/v1/website/blogs/{$blog['id']}", [], $headers)->assertStatus(200);
        $this->deleteJson("/api/v1/website/gallery/{$photo['id']}", [], $headers)->assertStatus(200);
        $this->deleteJson("/api/v1/website/testimonials/{$testi['id']}", [], $headers)->assertStatus(200);
        $this->deleteJson("/api/v1/website/themes/{$theme['id']}", [], $headers)->assertStatus(200);
    }
}
