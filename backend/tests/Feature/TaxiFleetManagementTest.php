<?php

namespace Tests\Feature;

use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TaxiFleetManagementTest extends TestCase
{
    use RefreshDatabase;

    private string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);

        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ]);
        $this->token = $res->json('data.access_token');
    }

    public function test_complete_taxi_fleet_workflow_and_profitability(): void
    {
        // 1. Create Driver
        $drvRes = $this->withToken($this->token)->postJson('/api/v1/fleet/drivers', [
            'name' => 'Rajesh Kumar',
            'mobile' => '9876501111',
            'licence_ref' => 'MH0120260001234',
            'licence_expiry' => now()->addDays(15)->toDateString(),
            'salary_type' => 'monthly',
            'salary_rate' => 20000,
        ])->assertStatus(201);
        $driverId = $drvRes->json('data.id');
        $this->assertEquals('DRV-0001', $drvRes->json('data.driver_code'));

        // 2. Create Vehicle
        $vehRes = $this->withToken($this->token)->postJson('/api/v1/fleet/vehicles', [
            'registration_no' => 'MH01AB9001',
            'make_model' => 'Toyota Innova Crysta',
            'category' => 'suv',
            'capacity' => 7,
            'fuel_type' => 'diesel',
            'ownership_type' => 'company_owned',
            'assigned_driver_id' => $driverId,
            'insurance_expiry' => now()->addDays(10)->toDateString(),
            'current_odometer' => 45000,
            'monthly_fixed_cost' => 5000,
            'monthly_depreciation' => 3000,
        ])->assertStatus(201);
        $vehicleId = $vehRes->json('data.id');
        $this->assertEquals('VEH-0001', $vehRes->json('data.vehicle_code'));

        // 3. Create Trip & verify overlapping conflict check
        $start = now('Asia/Kolkata')->format('Y-m-d\T10:00:00');
        $end = now('Asia/Kolkata')->format('Y-m-d\T16:00:00');

        $tripRes = $this->withToken($this->token)->postJson('/api/v1/fleet/trips', [
            'customer_name' => 'Vikram Mehta',
            'customer_mobile' => '9811112233',
            'trip_type' => 'outstation',
            'pickup_location' => 'Mumbai Airport',
            'drop_location' => 'Lonavala',
            'scheduled_start' => $start,
            'scheduled_end' => $end,
            'vehicle_id' => $vehicleId,
            'driver_id' => $driverId,
            'agreed_amount' => 15000,
            'advance_received' => 5000,
        ])->assertStatus(201)
          ->assertJsonPath('data.status', 'assigned')
          ->assertJsonPath('data.balance_amount', '10000.00');
        $tripId = $tripRes->json('data.id');

        // Overlapping trip for same vehicle/driver must be rejected (422)
        $this->withToken($this->token)->postJson('/api/v1/fleet/trips', [
            'customer_name' => 'Overlap Guest',
            'trip_type' => 'local',
            'pickup_location' => 'Andheri',
            'drop_location' => 'BKC',
            'scheduled_start' => now('Asia/Kolkata')->format('Y-m-d\T12:00:00'),
            'vehicle_id' => $vehicleId,
            'driver_id' => $driverId,
            'agreed_amount' => 2000,
        ])->assertStatus(422);

        // Existing trips without an end time reserve the default four-hour window.
        \App\Models\FleetTrip::whereKey($tripId)->update(['scheduled_end' => null]);
        $availability = $this->withToken($this->token)->getJson('/api/v1/fleet/availability?' . http_build_query([
            'scheduled_start' => now('Asia/Kolkata')->format('Y-m-d\T12:00:00'),
        ]))->assertOk();
        $this->assertContains($vehicleId, $availability->json('data.busy_vehicle_ids'));
        $this->withToken($this->token)->postJson("/api/v1/fleet/driver-panel/trips/{$tripId}/status", [
            'driver_id' => $driverId, 'status' => 'accepted',
        ])->assertOk()->assertJsonPath('data.status', 'accepted');
        $this->withToken($this->token)->postJson("/api/v1/fleet/trips/{$tripId}/collect", [
            'amount' => 10001,
        ])->assertUnprocessable();

        // Complete trip with odometer readings -> auto logs meter & updates vehicle odometer
        $this->withToken($this->token)->patchJson("/api/v1/fleet/trips/{$tripId}", [
            'status' => 'completed',
            'start_odometer' => 45000,
            'end_odometer' => 45250,
            'start_taxi_meter' => 0,
            'end_taxi_meter' => 250,
        ])->assertOk()
          ->assertJsonPath('data.total_km', 250);

        // 4. Meter log anomaly check (lower than 45250 gets flagged)
        $this->withToken($this->token)->postJson('/api/v1/fleet/meter-logs', [
            'vehicle_id' => $vehicleId,
            'log_date' => now()->toDateString(),
            'start_odometer' => 44000,
            'end_odometer' => 44100,
        ])->assertStatus(201)->assertJsonPath('data.anomaly_flag', true);

        // 5. Fuel log & mileage calculation
        $this->withToken($this->token)->postJson('/api/v1/fleet/fuel-logs', [
            'vehicle_id' => $vehicleId,
            'driver_id' => $driverId,
            'fuel_date' => now()->toDateTimeString(),
            'fuel_type' => 'diesel',
            'quantity_litres' => 25,
            'rate_per_unit' => 95,
            'odometer_reading' => 45250,
            'is_full_tank' => true,
        ])->assertStatus(201)->assertJsonPath('data.total_amount', '2375.00');

        $this->withToken($this->token)->postJson('/api/v1/fleet/fuel-logs', [
            'vehicle_id' => $vehicleId,
            'driver_id' => $driverId,
            'fuel_date' => now()->toDateTimeString(),
            'fuel_type' => 'diesel',
            'quantity_litres' => 20,
            'rate_per_unit' => 95,
            'odometer_reading' => 45550,
            'is_full_tank' => true,
        ])->assertStatus(201)->assertJsonPath('data.mileage_kmpl', '15.00');

        // 6. Vehicle expense + approval
        $expRes = $this->withToken($this->token)->postJson('/api/v1/fleet/expenses', [
            'vehicle_id' => $vehicleId,
            'expense_date' => now()->toDateString(),
            'category' => 'toll_tax',
            'amount' => 650,
            'description' => 'Expressway Toll',
        ])->assertStatus(201);
        $this->withToken($this->token)->postJson("/api/v1/fleet/expenses/{$expRes->json('data.id')}/approve", [
            'status' => 'approved',
        ])->assertOk()->assertJsonPath('data.status', 'approved');

        // 7. Maintenance log
        $this->withToken($this->token)->postJson('/api/v1/fleet/maintenance', [
            'vehicle_id' => $vehicleId,
            'service_date' => now()->toDateString(),
            'odometer_reading' => 45550,
            'service_type' => 'regular_service',
            'job_details' => '10k km service & oil filter',
            'parts_cost' => 1500,
            'labour_cost' => 1000,
            'next_service_date' => now()->addDays(15)->toDateString(),
        ])->assertStatus(201)->assertJsonPath('data.total_cost', '2500.00');

        // 8. Driver settlement & pay
        $stlRes = $this->withToken($this->token)->postJson('/api/v1/fleet/driver-settlements', [
            'driver_id' => $driverId,
            'period' => now()->format('Y-m'),
            'settlement_date' => now()->toDateString(),
            'base_salary' => 5000,
            'trip_commission' => 500,
            'advances_deducted' => 1000,
        ])->assertStatus(201)->assertJsonPath('data.net_payable', '4500.00');

        $this->withToken($this->token)->postJson("/api/v1/fleet/driver-settlements/{$stlRes->json('data.id')}/pay")
            ->assertOk()
            ->assertJsonPath('data.status', 'paid');

        // 9. Vehicle Profitability & Dashboard & Driver Panel
        $this->withToken($this->token)->getJson('/api/v1/fleet/profitability')
            ->assertOk()
            ->assertJsonPath('data.rows.0.registration_no', 'MH01AB9001')
            ->assertJsonPath('data.rows.0.trip_income', '15000.00');

        $this->withToken($this->token)->getJson('/api/v1/fleet/dashboard')
            ->assertOk()
            ->assertJsonPath('data.vehicles.total', 1)
            ->assertJsonPath('data.drivers.total', 1);

        $this->withToken($this->token)->getJson("/api/v1/fleet/driver-panel?driver_id={$driverId}")
            ->assertOk()
            ->assertJsonPath('data.driver.name', 'Rajesh Kumar');

        // 10. Availability, Trip Collection, Vehicle & Driver Ledgers, Meter Correction, Duplicate Fuel & 11 Reports
        $this->withToken($this->token)->getJson('/api/v1/fleet/availability')
            ->assertOk()
            ->assertJsonStructure(['data' => ['busy_vehicle_ids', 'busy_driver_ids']]);

        $this->withToken($this->token)->postJson("/api/v1/fleet/trips/{$tripId}/collect", [
            'amount' => 4000,
            'payment_mode' => 'driver_cash',
        ])->assertOk()->assertJsonPath('data.balance_amount', '6000.00');

        $this->withToken($this->token)->getJson("/api/v1/fleet/vehicles/{$vehicleId}/ledger")
            ->assertOk()
            ->assertJsonPath('data.total_credit', '15000.00');

        $this->withToken($this->token)->postJson('/api/v1/fleet/driver-transactions', [
            'driver_id' => $driverId,
            'txn_date' => now()->toDateString(),
            'txn_type' => 'advance_given',
            'amount' => 1200,
            'payment_mode' => 'cash',
        ])->assertStatus(201);

        $this->withToken($this->token)->getJson("/api/v1/fleet/drivers/{$driverId}/ledger")
            ->assertOk()
            ->assertJsonStructure(['data' => ['driver', 'transactions', 'settlements']]);

        // Duplicate fuel bill flagged
        $this->withToken($this->token)->postJson('/api/v1/fleet/fuel-logs', [
            'vehicle_id' => $vehicleId,
            'driver_id' => $driverId,
            'fuel_date' => now()->toDateTimeString(),
            'fuel_type' => 'diesel',
            'quantity_litres' => 20,
            'rate_per_unit' => 95,
            'odometer_reading' => 45550,
        ])->assertStatus(201)->assertJsonPath('data.duplicate_flag', true);

        // Meter correction requires reason and clears anomaly
        $meterId = $this->withToken($this->token)->getJson('/api/v1/fleet/meter-logs')->json('data.0.id');
        $this->withToken($this->token)->patchJson("/api/v1/fleet/meter-logs/{$meterId}", [
            'start_odometer' => 45250,
            'end_odometer' => 45300,
            'correction_reason' => 'Verified odometer photo',
        ])->assertOk()->assertJsonPath('data.distance_km', 50)->assertJsonPath('data.anomaly_flag', false);

        // All 11 SRS Fleet Reports
        foreach ([
            'vehicle-income-expense',
            'driver-performance',
            'km-summary',
            'fuel-efficiency',
            'maintenance-history',
            'vehicle-profitability',
            'trip-register',
            'expiry-alerts',
            'customer-collections',
            'vehicle-ledger',
            'driver-ledger',
        ] as $reportKey) {
            $this->withToken($this->token)->getJson("/api/v1/fleet/reports/{$reportKey}")
                ->assertOk()
                ->assertJsonPath('data.report_key', $reportKey);
        }

        $this->withToken($this->token)->getJson('/api/v1/fleet/audit-logs')
            ->assertOk();
    }
}
