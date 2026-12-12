<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step15HrGateTest extends TestCase
{
    use RefreshDatabase;

    private string $adminToken;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);

        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ]);
        $this->adminToken = $res->json('data.access_token');
    }

    public function test_tc_029_hr_deactivation_revokes_tokens_immediately(): void
    {
        $empRes = $this->withToken($this->adminToken)->postJson('/api/v1/employees', [
            'employee_code' => 'EMP-HR-01',
            'name' => 'Priya Menon',
            'email' => 'priya.emp@justtours.in',
            'mobile' => '9876543001',
            'password' => 'Pass@2026!',
            'department' => 'Sales',
            'crm_role' => 'sales_executive',
            'restricted_personal_notes' => 'CONFIDENTIAL-PAN-1234',
        ]);
        $empRes->assertStatus(201);
        $empId = $empRes->json('data.id');

        // Employee logs in
        $empLogin = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'priya.emp@justtours.in',
            'password' => 'Pass@2026!',
        ])->assertOk();
        $empToken = $empLogin->json('data.access_token');
        $this->withToken($empToken)->getJson('/api/v1/auth/me')->assertOk();

        // Deactivate via HR endpoint
        $this->withToken($this->adminToken)->postJson("/api/v1/employees/{$empId}/deactivate")
            ->assertOk()
            ->assertJsonPath('data.status', 'inactive');

        // Old token immediately revoked (401)
        $this->withToken($empToken)->getJson('/api/v1/auth/me')->assertStatus(401);

        // New login blocked
        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'priya.emp@justtours.in',
            'password' => 'Pass@2026!',
        ])->assertStatus(403);
    }

    public function test_x_28_hr_role_cannot_open_invoices_or_ledgers(): void
    {
        $companyId = Company::active()->id;
        $hrRole = Role::where('slug', 'hr_admin')->firstOrFail();
        $hrUser = User::create([
            'company_id' => $companyId,
            'name' => 'HR Manager',
            'email' => 'hr@justtours.in',
            'mobile' => '9876543002',
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $hrUser->roles()->attach($hrRole->id);

        $hrToken = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'hr@justtours.in',
            'password' => 'Pass@2026!',
        ])->json('data.access_token');

        // HR can access employees
        $this->withToken($hrToken)->getJson('/api/v1/employees')->assertOk();

        // HR CANNOT access invoices, receipts, ledgers, or financial reports (403)
        $this->withToken($hrToken)->getJson('/api/v1/invoices')->assertStatus(403);
        $this->withToken($hrToken)->getJson('/api/v1/receipts')->assertStatus(403);
        $this->withToken($hrToken)->getJson('/api/v1/reports/profit-loss')->assertStatus(403);
        $this->withToken($hrToken)->getJson('/api/v1/reports/receivables-ageing')->assertStatus(403);
    }

    public function test_x_29_attribution_gives_expected_achievement(): void
    {
        $companyId = Company::active()->id;
        $empRes = $this->withToken($this->adminToken)->postJson('/api/v1/employees', [
            'employee_code' => 'EMP-PERF-01',
            'name' => 'Karan Mehta',
            'email' => 'karan.perf@justtours.in',
            'mobile' => '9876543003',
            'crm_role' => 'sales_executive',
        ])->assertStatus(201);

        $empId = $empRes->json('data.id');
        $userId = $empRes->json('data.user_id');

        $customer = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-HR-01',
            'name' => 'Test Guest',
            'mobile' => '9800009999',
            'email' => 'guest@example.com',
            'status' => 'active',
        ]);

        $lead = Lead::create([
            'company_id' => $companyId,
            'lead_no' => 'LD-PERF-01',
            'lead_type' => 'b2c',
            'customer_id' => $customer->id,
            'contact_name' => 'Test Guest',
            'mobile' => '9800009999',
            'status' => 'converted',
            'owner_user_id' => $userId,
        ]);

        Booking::create([
            'company_id' => $companyId,
            'booking_no' => 'JT/BK/26-27/7001',
            'booking_type' => 'b2c',
            'lead_id' => $lead->id,
            'customer_id' => $customer->id,
            'booking_date' => '2026-08-10',
            'travel_start' => '2026-09-01',
            'travel_end' => '2026-09-05',
            'selling_value' => '45000.00',
            'discount' => '0.00',
            'tax' => '2250.00',
            'total' => '47250.00',
            'advance_required' => '10000.00',
            'advance_received' => '10000.00',
            'balance' => '37250.00',
            'financial_status' => 'partially_paid',
            'operations_status' => 'confirmed',
            'version' => 1,
        ]);

        $this->withToken($this->adminToken)->postJson('/api/v1/sales-targets', [
            'employee_id' => $empId,
            'period' => '2026-08',
            'target_type' => 'revenue',
            'target_value' => 100000.00,
        ])->assertStatus(201);

        $perf = $this->withToken($this->adminToken)->getJson("/api/v1/employees/{$empId}/performance?period=2026-08");
        $perf->assertOk()
            ->assertJsonPath('data.attribution_rule', 'lead_owner_at_conversion')
            ->assertJsonPath('data.snapshot.leads_converted', 1)
            ->assertJsonPath('data.snapshot.bookings_count', 1)
            ->assertJsonPath('data.snapshot.attributed_revenue', '45000.00')
            ->assertJsonPath('data.targets.0.achieved_value', '45000.00');
    }
}
