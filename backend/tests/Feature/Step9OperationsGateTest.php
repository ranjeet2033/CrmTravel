<?php

namespace Tests\Feature;

use App\Models\Booking;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Step9OperationsGateTest extends TestCase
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

    private function createConfirmedBooking(array $headers): array
    {
        $lead = $this->postJson('/api/v1/leads', [
            'lead_type' => 'B2C',
            'contact_name' => 'Ops Client',
            'mobile' => '+919888881111',
            'adults' => 2,
        ], $headers)->assertStatus(201)->json('data');

        $q = $this->postJson('/api/v1/quotations', [
            'lead_id' => $lead['id'],
            'issue_date' => now()->toDateString(),
            'valid_until' => now()->addDays(10)->toDateString(),
            'items' => [
                ['service_type' => 'hotel', 'description' => 'Resort 2N', 'qty' => '1', 'unit_rate' => '20000.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/quotations/{$q['id']}/accept", [], $headers)->assertStatus(200);

        $bk = $this->postJson('/api/v1/bookings', [
            'quotation_id' => $q['id'],
            'advance_required' => '5000.00',
            'advance_received' => '5000.00',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/bookings/{$bk['id']}/confirm", [], $headers)->assertStatus(200);
        return $bk;
    }

    public function test_x15_checkout_before_checkin_rejected_and_confirm_updates_booking_ops_status(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];
        $bk = $this->createConfirmedBooking($headers);

        // X-15: check_out <= check_in rejected
        $this->postJson("/api/v1/bookings/{$bk['id']}/reservations", [
            'check_in' => '2026-07-10',
            'check_out' => '2026-07-08',
            'rooms' => 1,
        ], $headers)->assertStatus(422);

        $resv = $this->postJson("/api/v1/bookings/{$bk['id']}/reservations", [
            'check_in' => '2026-07-10',
            'check_out' => '2026-07-12',
            'rooms' => 1,
        ], $headers)->assertStatus(201)->json('data');

        // Confirm reservation -> booking operations_status moves to in_operations
        $this->postJson("/api/v1/reservations/{$resv['id']}/confirm", [
            'confirmation_no' => 'HTL-CONF-998',
        ], $headers)->assertStatus(200)->assertJsonPath('data.status', 'confirmed');

        $this->assertEquals('in_operations', Booking::find($bk['id'])->operations_status);
    }

    public function test_x14_driver_conflict_flagged(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];
        $bk1 = $this->createConfirmedBooking($headers);
        $bk2 = $this->createConfirmedBooking($headers);

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-TR-1',
            'name' => 'Fleet Ops',
            'category' => 'transport',
            'contact' => 'Suresh',
            'mobile' => '+919899990000',
        ], $headers)->assertStatus(201)->json('data');

        $driver = $this->postJson('/api/v1/drivers', [
            'vendor_id' => $vendor['id'],
            'name' => 'Driver One',
            'mobile' => '+919899990001',
            'licence_ref' => 'DL0120220001',
            'licence_expiry' => '2029-01-01',
        ], $headers)->assertStatus(201)->json('data');

        $t1 = $this->postJson("/api/v1/bookings/{$bk1['id']}/transport", [
            'vehicle_category' => 'suv',
            'driver_id' => $driver['id'],
            'pickup' => 'Airport',
            'drop' => 'Hotel',
            'start_at' => '2026-08-01 10:00:00',
            'end_at' => '2026-08-01 14:00:00',
        ], $headers)->assertStatus(201);
        $this->assertFalse($t1->json('meta.has_conflict'));

        // Overlapping driver assignment -> flagged
        $t2 = $this->postJson("/api/v1/bookings/{$bk2['id']}/transport", [
            'vehicle_category' => 'suv',
            'driver_id' => $driver['id'],
            'pickup' => 'Hotel',
            'drop' => 'Station',
            'start_at' => '2026-08-01 12:00:00',
            'end_at' => '2026-08-01 16:00:00',
        ], $headers)->assertStatus(201);
        $this->assertTrue($t2->json('meta.has_conflict'));
        $this->assertCount(1, $t2->json('meta.conflicts'));
    }

    public function test_x16_tc033_expenses_vouchers_and_tour_completion(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];
        $bk = $this->createConfirmedBooking($headers);

        // X-16: expense without booking_id or overhead_account rejected
        $this->postJson('/api/v1/booking-expenses', [
            'expense_type' => 'misc',
            'amount' => '500.00',
        ], $headers)->assertStatus(422);

        // Valid booking expense
        $this->postJson("/api/v1/bookings/{$bk['id']}/expenses", [
            'expense_type' => 'toll',
            'amount' => '450.00',
        ], $headers)->assertStatus(201);

        // Voucher generation & PDF data
        $v = $this->postJson("/api/v1/bookings/{$bk['id']}/vouchers", [
            'voucher_type' => 'hotel',
        ], $headers)->assertStatus(201)->json('data');

        $this->getJson("/api/v1/vouchers/{$v['id']}/pdf", $headers)->assertStatus(200);

        // TC-033: Operation task blocks completion while pending
        $task = $this->postJson('/api/v1/operation-tasks', [
            'booking_id' => $bk['id'],
            'task' => 'Airport meet & greet',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/bookings/{$bk['id']}/complete", [], $headers)->assertStatus(422);

        $this->patchJson("/api/v1/operation-tasks/{$task['id']}", ['status' => 'completed'], $headers)->assertStatus(200);

        $this->postJson("/api/v1/bookings/{$bk['id']}/complete", ['remarks' => 'Smooth tour'], $headers)
            ->assertStatus(200);

        $this->assertEquals('completed', Booking::find($bk['id'])->operations_status);
    }
}
