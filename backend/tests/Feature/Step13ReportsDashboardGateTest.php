<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Booking;
use App\Models\BookingService;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\Role;
use App\Models\TaxCode;
use App\Models\User;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step13ReportsDashboardGateTest extends TestCase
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

    public function test_tc_027_tc_028_tc_034_x_24_dashboard_reports_gl_reconciliation_and_export_audit(): void
    {
        $companyId = Company::active()->id;
        $customer = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-RPT-01',
            'name' => 'Aarti Rao',
            'mobile' => '9876543255',
            'email' => 'aarti@example.com',
            'status' => 'active',
        ]);

        // Confirmed booking (selling 20000, direct cost 12000 -> margin 8000) + Cancelled booking (excluded!)
        $bkConfirmed = Booking::create([
            'company_id' => $companyId,
            'booking_no' => 'JT/BK/26-27/8001',
            'booking_type' => 'b2c',
            'customer_id' => $customer->id,
            'booking_date' => now('Asia/Kolkata')->toDateString(),
            'travel_start' => now('Asia/Kolkata')->addDays(10)->toDateString(),
            'travel_end' => now('Asia/Kolkata')->addDays(14)->toDateString(),
            'selling_value' => '20000.00',
            'discount' => '0.00',
            'tax' => '1000.00',
            'total' => '21000.00',
            'advance_required' => '5000.00',
            'advance_received' => '5000.00',
            'balance' => '16000.00',
            'financial_status' => 'partially_paid',
            'operations_status' => 'confirmed',
            'version' => 1,
        ]);
        BookingService::create([
            'booking_id' => $bkConfirmed->id,
            'service_type' => 'hotel',
            'description' => 'Resort Stay',
            'cost' => '12000.00',
            'selling_value' => '20000.00',
        ]);

        Booking::create([
            'company_id' => $companyId,
            'booking_no' => 'JT/BK/26-27/8002',
            'booking_type' => 'b2c',
            'customer_id' => $customer->id,
            'booking_date' => now('Asia/Kolkata')->toDateString(),
            'travel_start' => now('Asia/Kolkata')->addDays(15)->toDateString(),
            'travel_end' => now('Asia/Kolkata')->addDays(18)->toDateString(),
            'selling_value' => '50000.00',
            'discount' => '0.00',
            'tax' => '0.00',
            'total' => '50000.00',
            'advance_required' => '0.00',
            'advance_received' => '0.00',
            'balance' => '50000.00',
            'financial_status' => 'awaiting_advance',
            'operations_status' => 'cancelled',
            'version' => 1,
        ]);

        // Post an invoice for 20,000 + 5% GST = 21,000 so P&L shows 20,000 income
        $taxCode = TaxCode::where('code', 'GST-TOUR-5')->firstOrFail();
        $invId = $this->withToken($this->adminToken)->withHeaders(['Idempotency-Key' => 'rpt-inv-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_date' => now('Asia/Kolkata')->toDateString(),
                'customer_id' => $customer->id,
                'booking_id' => $bkConfirmed->id,
                'place_of_supply' => '27',
                'items' => [
                    ['description' => 'Tour Package', 'qty' => 1, 'rate' => 20000.00, 'tax_code_id' => $taxCode->id],
                ],
            ])->json('data.id');
        $this->withToken($this->adminToken)->withHeaders(['Idempotency-Key' => 'rpt-post-1'])
            ->postJson("/api/v1/invoices/{$invId}/post")
            ->assertOk();

        // TC-027: Dashboard summary real KPIs + latency < 2s
        $t0 = microtime(true);
        $dash = $this->withToken($this->adminToken)->getJson('/api/v1/dashboard/summary?range=month');
        $elapsed = microtime(true) - $t0;
        $this->assertLessThan(2.0, $elapsed);
        $dash->assertOk()
            ->assertJsonPath('data.widgets.bookings.count', 1) // cancelled excluded
            ->assertJsonPath('data.widgets.gross_margin.amount_inr', '8000.00')
            ->assertJsonPath('data.revenue_basis', 'invoiced_posted');

        // Booking profitability report
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/booking-profitability')
            ->assertOk()
            ->assertJsonPath('data.summary.total_gross_margin', '8000.00');

        $this->withToken($this->adminToken)->getJson('/api/v1/reports/booking-profitability?export=xlsx&search=unmatched-name')
            ->assertOk()->assertJsonCount(0, 'data.rows');

        // Detailed reports (bookings-detailed, leads-detailed, receivables)
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/bookings-detailed')
            ->assertOk()
            ->assertJsonCount(2, 'data.rows')
            ->assertJsonPath('data.summary.total_bookings', 2);

        $this->withToken($this->adminToken)->getJson('/api/v1/reports/leads-detailed')
            ->assertOk()
            ->assertJsonStructure(['data' => ['report_key', 'rows', 'summary']]);

        $this->withToken($this->adminToken)->getJson('/api/v1/reports/receivables')
            ->assertOk()
            ->assertJsonPath('data.rows.0.party_name', 'Aarti Rao')
            ->assertJsonPath('data.summary.open_invoices_count', 1);

        $this->withToken($this->adminToken)->getJson('/api/v1/reports/collections')
            ->assertOk()
            ->assertJsonStructure(['data' => ['report_key', 'rows', 'summary' => ['receipts_count', 'total_collected', 'total_allocated_inr', 'total_unallocated_inr', 'cash_inr', 'upi_inr', 'bank_transfer_inr', 'card_gateway_inr']]]);

        $this->withToken($this->adminToken)->getJson('/api/v1/reports/employee-performance')
            ->assertOk()
            ->assertJsonStructure(['data' => ['report_key', 'rows', 'summary' => ['staff_count', 'total_leads_owned', 'total_converted', 'overall_conversion_percent', 'total_bookings_closed', 'total_attributed_revenue_inr']]]);

        // TC-028: Profit & Loss reconciles to GL (20,000.00 income)
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/profit-loss')
            ->assertOk()
            ->assertJsonPath('data.summary.total_income', '20000.00');

        $this->withToken($this->adminToken)->getJson('/api/v1/reports/balance-sheet')->assertOk();
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/cash-flow')->assertOk();

        // TC-034: Report definitions & saved reports
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/definitions')->assertOk();
        $this->withToken($this->adminToken)->postJson('/api/v1/reports/saved', [
            'report_key' => 'lead-funnel',
            'name' => 'Monthly Funnel',
            'filters_json' => ['booking_type' => 'b2c'],
        ])->assertStatus(201);
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/saved')->assertOk()->assertJsonCount(1, 'data');

        // X-24: Export is audit-logged
        $this->withToken($this->adminToken)->getJson('/api/v1/reports/bookings-summary?export=xlsx')->assertOk();
        $this->assertTrue(
            AuditLog::where('action', 'report.export')->exists()
        );
    }

    public function test_x_23_sales_executive_cannot_see_margin_or_others_numbers(): void
    {
        $companyId = Company::active()->id;
        $salesRole = Role::where('slug', 'sales_executive')->firstOrFail();

        $se1 = User::create([
            'company_id' => $companyId,
            'name' => 'Sales One',
            'email' => 'se1@justtours.in',
            'mobile' => '9811100001',
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $se1->roles()->attach($salesRole->id);

        $se2 = User::create([
            'company_id' => $companyId,
            'name' => 'Sales Two',
            'email' => 'se2@justtours.in',
            'mobile' => '9811100002',
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $se2->roles()->attach($salesRole->id);

        Lead::create([
            'company_id' => $companyId,
            'lead_no' => 'LD-SE1-01',
            'lead_type' => 'b2c',
            'contact_name' => 'Lead One',
            'mobile' => '9000000001',
            'status' => 'new',
            'owner_user_id' => $se1->id,
        ]);
        Lead::create([
            'company_id' => $companyId,
            'lead_no' => 'LD-SE2-01',
            'lead_type' => 'b2c',
            'contact_name' => 'Lead Two',
            'mobile' => '9000000002',
            'status' => 'new',
            'owner_user_id' => $se2->id,
        ]);

        $se1Token = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'se1@justtours.in',
            'password' => 'Pass@2026!',
        ])->json('data.access_token');

        $dash = $this->withToken($se1Token)->getJson('/api/v1/dashboard/summary?range=month');
        $dash->assertOk()
            ->assertJsonPath('data.widgets.enquiries.count', 1) // only SE1's lead, NOT SE2's!
            ->assertJsonPath('data.has_financial_access', false);
        $this->assertArrayNotHasKey('gross_margin', $dash->json('data.widgets'));

        // Margin / financial report blocked (403)
        $this->withToken($se1Token)->getJson('/api/v1/reports/booking-profitability')->assertStatus(403);
        $this->withToken($se1Token)->getJson('/api/v1/reports/profit-loss')->assertStatus(403);
    }
}
