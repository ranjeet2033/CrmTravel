<?php

namespace Tests\Feature;

use App\Enums\BookingFinancialStatus;
use App\Enums\BookingOperationsStatus;
use App\Enums\InvoiceStatus;
use App\Enums\LeadStatus;
use App\Enums\PaymentStatus;
use App\Enums\QuotationStatus;
use App\Enums\ReservationStatus;
use App\Models\Company;
use App\Models\NotificationRecord;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step2ShellGateTest extends TestCase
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

    public function test_notifications_list_and_mark_read_enforces_owner_scope(): void
    {
        $admin = User::where('email', 'admin@justtours.in')->first();
        $company = Company::active();

        $other = User::create([
            'company_id' => $company->id,
            'name' => 'Other User',
            'email' => 'other@justtours.in',
            'password_hash' => Hash::make('Other@2026!'),
            'status' => 'active',
        ]);

        $nAdmin = NotificationRecord::create([
            'company_id' => $company->id,
            'recipient_user_id' => $admin->id,
            'channel' => 'in_app',
            'title' => 'System Ready',
            'message' => 'JUST Tours CRM initialized.',
            'status' => 'unread',
        ]);

        $nOther = NotificationRecord::create([
            'company_id' => $company->id,
            'recipient_user_id' => $other->id,
            'channel' => 'in_app',
            'title' => 'Private Alert',
            'status' => 'unread',
        ]);

        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        // Only sees own notifications
        $list = $this->getJson('/api/v1/notifications', $headers);
        $list->assertStatus(200)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.unread_count', 1);

        // Cannot mark another user's notification read (BR-011)
        $this->patchJson("/api/v1/notifications/{$nOther->id}/read", [], $headers)
            ->assertStatus(403);

        // Can mark own notification read
        $this->patchJson("/api/v1/notifications/{$nAdmin->id}/read", [], $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'read');
    }

    public function test_global_search_is_empty_safe_and_permission_aware(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $this->getJson('/api/v1/search?q=dubai', $headers)
            ->assertStatus(200)
            ->assertJsonStructure([
                'data' => ['query', 'leads', 'agents', 'customers', 'bookings'],
            ])
            ->assertJsonPath('data.leads', []);
    }

    public function test_dashboard_summary_hides_financial_widgets_without_financial_permission(): void
    {
        $company = Company::active();
        $salesRole = Role::where('slug', 'sales_executive')->first();

        $salesUser = User::create([
            'company_id' => $company->id,
            'name' => 'Sales Exec',
            'email' => 'sales.dash@justtours.in',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $salesUser->roles()->attach($salesRole->id, ['is_primary' => true]);

        $salesTokens = $this->loginAs('sales.dash@justtours.in', 'Sales@2026!');
        $salesHeaders = ['Authorization' => 'Bearer ' . $salesTokens['access_token']];

        $salesDash = $this->getJson('/api/v1/dashboard/summary?range=fy', $salesHeaders);
        $salesDash->assertStatus(200)
            ->assertJsonPath('data.has_financial_access', false)
            ->assertJsonMissingPath('data.widgets.collections')
            ->assertJsonMissingPath('data.widgets.gross_margin')
            ->assertJsonStructure(['data' => ['widgets' => ['enquiries', 'pending_quotations', 'bookings', 'upcoming_tours']]]);

        // Super Admin sees all 9 widgets including financial widgets
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $adminDash = $this->getJson('/api/v1/dashboard/summary?range=today', $adminHeaders);
        $adminDash->assertStatus(200)
            ->assertJsonPath('data.has_financial_access', true)
            ->assertJsonStructure([
                'data' => [
                    'widgets' => [
                        'enquiries',
                        'pending_quotations',
                        'bookings',
                        'upcoming_tours',
                        'collections',
                        'receivables',
                        'payables',
                        'gst_summary',
                        'gross_margin',
                    ],
                ],
            ]);
    }

    public function test_unauthenticated_shell_routes_return_401(): void
    {
        $this->getJson('/api/v1/notifications')->assertStatus(401);
        $this->getJson('/api/v1/search?q=test')->assertStatus(401);
        $this->getJson('/api/v1/dashboard/summary')->assertStatus(401);
    }

    public function test_laravel_status_enums_cover_all_srs_domains(): void
    {
        $this->assertNotEmpty(LeadStatus::cases());
        $this->assertNotEmpty(QuotationStatus::cases());
        $this->assertNotEmpty(BookingFinancialStatus::cases());
        $this->assertNotEmpty(BookingOperationsStatus::cases());
        $this->assertNotEmpty(ReservationStatus::cases());
        $this->assertNotEmpty(InvoiceStatus::cases());
        $this->assertNotEmpty(PaymentStatus::cases());
    }
}
