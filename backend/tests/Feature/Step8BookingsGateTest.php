<?php

namespace Tests\Feature;

use App\Models\Booking;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Step8BookingsGateTest extends TestCase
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

    private function createAcceptedQuotation(array $headers): array
    {
        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Booking Client',
            'mobile' => '+919877771111',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(10)->toDateString(),
            'items' => [
                ['service_type' => 'hotel', 'description' => 'Goa Resort 3N', 'qty' => '1', 'unit_rate' => '30000.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/quotations/{$q['id']}/accept", [], $headers)->assertStatus(200);
        return $q;
    }

    public function test_tc011_tc012_x12_booking_creation_snapshot_unique_revision_and_confirm_rules(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];
        $q = $this->createAcceptedQuotation($headers);

        // TC-011: Create booking with advance_required = 10000, advance_received = 0
        $bk = $this->postJson('/api/v1/bookings', [
            'quotation_id' => $q['id'],
            'advance_required' => '10000.00',
            'advance_received' => '0.00',
        ], $headers)->assertStatus(201)->json('data');

        $this->assertStringContainsString('JT/BK/', $bk['booking_no']);
        $this->assertEquals('awaiting_advance', $bk['financial_status']);
        $this->assertEquals('pending', $bk['operations_status']);
        $this->assertCount(1, $bk['services']);

        // X-12: Same accepted revision cannot create a second booking -> 409
        $this->postJson('/api/v1/bookings', [
            'quotation_id' => $q['id'],
        ], $headers)->assertStatus(409);

        // TC-012: Confirm fails without advance or credit approval
        $this->postJson("/api/v1/bookings/{$bk['id']}/confirm", [], $headers)->assertStatus(422);

        // Approve credit -> Confirm succeeds
        $this->postJson("/api/v1/bookings/{$bk['id']}/approve-credit", [], $headers)->assertStatus(200);
        $this->postJson("/api/v1/bookings/{$bk['id']}/confirm", [], $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.operations_status', 'confirmed');
    }

    public function test_tc013_tc014_tc015_x13_schedule_amendment_cancellation_and_readonly(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];
        $q = $this->createAcceptedQuotation($headers);

        $bk = $this->postJson('/api/v1/bookings', [
            'quotation_id' => $q['id'],
            'advance_required' => '10000.00',
            'advance_received' => '15000.00',
        ], $headers)->assertStatus(201)->json('data');

        // TC-013: Payment schedule supports replace (legacy default), append (keeps existing), and delete single installment
        $this->postJson("/api/v1/bookings/{$bk['id']}/payment-schedule", [
            'items' => [
                ['due_date' => now()->addDays(5)->toDateString(), 'amount' => '15000.00'],
            ],
        ], $headers)->assertStatus(200)->assertJsonCount(1, 'data');

        $appended = $this->postJson("/api/v1/bookings/{$bk['id']}/payment-schedule", [
            'mode' => 'append',
            'items' => [
                ['due_date' => now()->addDays(12)->toDateString(), 'amount' => '10000.00'],
            ],
        ], $headers)->assertStatus(200)->assertJsonCount(2, 'data')->json('data');

        $secondId = $appended[1]['id'];
        $this->deleteJson("/api/v1/bookings/{$bk['id']}/payment-schedule/{$secondId}", [], $headers)
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        // TC-014: Amendment preserves old values and recalculates only on approval
        $amend = $this->postJson("/api/v1/bookings/{$bk['id']}/amendments", [
            'reason' => 'Add airport transfer',
            'new_values' => ['special_instructions' => 'VIP airport pickup'],
            'amount_delta' => '2500.00',
        ], $headers)->assertStatus(201)->json('data');

        // Before approval, total is still 30000.00
        $this->assertEquals('30000.00', Booking::find($bk['id'])->total);

        // Approve amendment -> total becomes 32500.00
        $this->postJson("/api/v1/booking-amendments/{$amend['id']}/approve", [], $headers)->assertStatus(200);
        $this->assertEquals('32500.00', Booking::find($bk['id'])->total);

        // TC-015: Cancel preserves booking & calculates refund_due = 15000 - 3000 = 12000
        $cancel = $this->postJson("/api/v1/bookings/{$bk['id']}/cancel", [
            'reason' => 'Guest medical emergency',
            'charges' => '3000.00',
        ], $headers)->assertStatus(200);

        $cancel->assertJsonPath('data.operations_status', 'cancelled')
            ->assertJsonPath('data.financial_status', 'refund_due')
            ->assertJsonPath('data.cancellation.refund_due', '12000.00');

        // X-13: Cancelled booking keeps history and is read-only
        $this->postJson("/api/v1/bookings/{$bk['id']}/amendments", [
            'reason' => 'Post-cancel edit',
            'new_values' => [],
            'amount_delta' => '0.00',
        ], $headers)->assertStatus(400);

        $this->postJson("/api/v1/bookings/{$bk['id']}/confirm", [], $headers)->assertStatus(400);

        $this->getJson("/api/v1/bookings/{$bk['id']}", $headers)
            ->assertStatus(200)
            ->assertJsonCount(2, 'data.status_history');
    }

    public function test_b2c_lead_booking_links_customer_and_generate_invoice_preserves_gst(): void
    {
        $this->seed(AccountingSeeder::class);
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Invoice GST Guest',
            'mobile' => '+919877772233',
            'email' => 'invoice.gst@example.com',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(10)->toDateString(),
            'items' => [
                [
                    'service_type' => 'transport',
                    'description' => 'Innova Charter',
                    'qty' => '1',
                    'unit_rate' => '20000.00',
                    'tax_amount' => '1000.00',
                ],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/quotations/{$q['id']}/accept", [], $headers)->assertStatus(200);

        $bk = $this->postJson('/api/v1/bookings', [
            'quotation_id' => $q['id'],
        ], $headers)->assertStatus(201)->json('data');

        // B2C customer should be automatically linked onto booking and quotation
        $this->assertNotEmpty($bk['customer_id']);
        $this->assertEquals('Invoice GST Guest', $bk['customer']['name']);

        $inv = $this->postJson("/api/v1/bookings/{$bk['id']}/generate-invoice", [], $headers)
            ->assertStatus(201)
            ->json('data');

        $this->assertEquals($bk['customer_id'], $inv['customer_id']);
        $this->assertEquals('20000.00', $inv['taxable_total']);
        $this->assertEquals('1000.00', $inv['tax_total']);
        $this->assertEquals('21000.00', $inv['grand_total']);
    }
}
