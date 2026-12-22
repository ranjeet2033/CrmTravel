<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step6PackagesGateTest extends TestCase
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

    public function test_x09_duplicate_day_number_rejected_and_reorder_works(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-GOA-04',
            'name' => 'Goa 4D/3N',
            'category' => 'domestic',
            'duration_days' => 4,
            'duration_nights' => 3,
        ], $headers)->assertStatus(201)->json('data');

        $d1 = $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 1,
            'title' => 'Arrival in Goa',
        ], $headers)->assertStatus(201)->json('data');

        // X-09: duplicate day_no rejected (422)
        $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 1,
            'title' => 'Duplicate Day 1',
        ], $headers)->assertStatus(422);

        $d2 = $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 2,
            'title' => 'North Goa Tour',
        ], $headers)->assertStatus(201)->json('data');

        // Reorder days (swap 2, 1)
        $reorder = $this->postJson("/api/v1/packages/{$pkg['id']}/days/reorder", [
            'day_ids' => [$d2['id'], $d1['id']],
        ], $headers)->assertStatus(200);

        $this->assertEquals($d2['id'], $reorder->json('data.0.id'));
        $this->assertEquals(1, $reorder->json('data.0.day_no'));
    }

    public function test_reorder_days_rejects_partial_duplicate_foreign_and_stale_day_ids_and_preserves_order(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-REORDER-GUARD',
            'name' => 'Reorder Guard Package',
            'category' => 'domestic',
            'duration_days' => 2,
            'duration_nights' => 1,
        ], $headers)->assertStatus(201)->json('data');

        $d1 = $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 1,
            'title' => 'Day One',
        ], $headers)->assertStatus(201)->json('data');

        $d2 = $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 2,
            'title' => 'Day Two',
        ], $headers)->assertStatus(201)->json('data');

        // Another package's day (foreign day ID)
        $otherPkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-REORDER-OTHER',
            'name' => 'Other Package',
            'category' => 'domestic',
            'duration_days' => 1,
            'duration_nights' => 0,
        ], $headers)->assertStatus(201)->json('data');
        $otherDay = $this->postJson("/api/v1/packages/{$otherPkg['id']}/days", [
            'day_no' => 1,
            'title' => 'Foreign Day',
        ], $headers)->assertStatus(201)->json('data');

        // 1. Partial list (only second day ID) -> must return 422, not 500 UNIQUE constraint failed
        $partial = $this->postJson("/api/v1/packages/{$pkg['id']}/days/reorder", [
            'day_ids' => [$d2['id']],
        ], $headers)->assertStatus(422);
        $this->assertNotEmpty($partial->json('field_errors.day_ids'));

        // 2. Duplicate day IDs -> 422
        $this->postJson("/api/v1/packages/{$pkg['id']}/days/reorder", [
            'day_ids' => [$d1['id'], $d1['id']],
        ], $headers)->assertStatus(422)->assertJsonStructure(['field_errors' => ['day_ids']]);

        // 3. Foreign day ID -> 422
        $this->postJson("/api/v1/packages/{$pkg['id']}/days/reorder", [
            'day_ids' => [$d1['id'], $otherDay['id']],
        ], $headers)->assertStatus(422)->assertJsonStructure(['field_errors' => ['day_ids']]);

        // Confirm original order [d1, d2] was preserved after failed requests
        $beforeDelete = $this->getJson("/api/v1/packages/{$pkg['id']}", $headers)->assertOk();
        $this->assertEquals($d1['id'], $beforeDelete->json('data.days.0.id'));
        $this->assertEquals(1, $beforeDelete->json('data.days.0.day_no'));
        $this->assertEquals($d2['id'], $beforeDelete->json('data.days.1.id'));
        $this->assertEquals(2, $beforeDelete->json('data.days.1.day_no'));

        // 4. Stale day ID (tab 1 deletes d2, tab 2 submits [d2, d1]) -> 422
        $this->deleteJson("/api/v1/package-days/{$d2['id']}", [], $headers)->assertOk();
        $this->postJson("/api/v1/packages/{$pkg['id']}/days/reorder", [
            'day_ids' => [$d2['id'], $d1['id']],
        ], $headers)->assertStatus(422)->assertJsonStructure(['field_errors' => ['day_ids']]);

        // Re-add d2 and confirm original d1 order was preserved & valid reorder persists
        $d2New = $this->postJson("/api/v1/packages/{$pkg['id']}/days", [
            'day_no' => 2,
            'title' => 'Day Two Readded',
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/packages/{$pkg['id']}/days/reorder", [
            'day_ids' => [$d2New['id'], $d1['id']],
        ], $headers)->assertOk();

        $reloaded = $this->getJson("/api/v1/packages/{$pkg['id']}", $headers)->assertOk();
        $this->assertEquals($d2New['id'], $reloaded->json('data.days.0.id'));
        $this->assertEquals(1, $reloaded->json('data.days.0.day_no'));
        $this->assertEquals($d1['id'], $reloaded->json('data.days.1.id'));
        $this->assertEquals(2, $reloaded->json('data.days.1.day_no'));
    }

    public function test_decimal_rounding_3_times_1666_67_and_separate_markup_discount_commission(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-DEC-01',
            'name' => 'Decimal Precision Tour',
            'category' => 'domestic',
            'duration_days' => 4,
            'duration_nights' => 3,
            'markup' => '1000.00',
            'discount' => '250.00',
            'commission' => '500.00',
        ], $headers)->assertStatus(201)->json('data');

        // 3 x 1666.67 = 5000.01
        $costRes = $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'hotel',
            'description' => '3 Nights Stay',
            'quantity' => '3',
            'unit' => 'room',
            'nights_days' => 1,
            'unit_cost' => '1666.67',
        ], $headers)->assertStatus(201);

        $this->assertEquals('5000.01', $costRes->json('data.service.total_cost'));
        $this->assertEquals('5000.01', $costRes->json('data.totals.base_cost'));
        // selling_price = 5000.01 + 1000.00 - 250.00 - 500.00 = 5250.01
        $this->assertEquals('5250.01', $costRes->json('data.totals.selling_price'));
        // gross_margin = 5250.01 - 5000.01 = 250.00
        $this->assertEquals('250.00', $costRes->json('data.totals.gross_margin'));
    }

    public function test_margin_and_cost_fields_absent_from_api_for_unauthorised_roles(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $pkg = $this->postJson('/api/v1/packages', [
            'package_code' => 'PKG-SEC-01',
            'name' => 'Kerala Backwaters',
            'category' => 'domestic',
            'duration_days' => 3,
            'duration_nights' => 2,
            'markup' => '2000.00',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'hotel',
            'description' => 'Houseboat',
            'quantity' => '1',
            'unit' => 'unit',
            'nights_days' => 2,
            'unit_cost' => '5000.00',
        ], $adminHeaders)->assertStatus(201);

        // Sales Executive lacks packages.reveal
        $salesRole = Role::where('slug', 'sales_executive')->first();
        $salesUser = User::create([
            'company_id' => Company::active()->id,
            'name' => 'Sales Exec',
            'email' => 'sales.pkg@justtours.in',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $salesUser->roles()->attach($salesRole->id, ['is_primary' => true]);
        $salesTokens = $this->loginAs('sales.pkg@justtours.in', 'Sales@2026!');
        $salesHeaders = ['Authorization' => 'Bearer ' . $salesTokens['access_token']];

        $showRes = $this->getJson("/api/v1/packages/{$pkg['id']}", $salesHeaders)->assertStatus(200);
        $this->assertArrayNotHasKey('markup', $showRes->json('data'));
        $this->assertArrayNotHasKey('commission', $showRes->json('data'));
        $this->assertArrayNotHasKey('services', $showRes->json('data'));
        $this->assertArrayNotHasKey('totals', $showRes->json('data'));
        $this->assertEquals('12000.00', $showRes->json('data.selling_price'));

        // Preview also never includes internal costs
        $previewRes = $this->getJson("/api/v1/packages/{$pkg['id']}/preview", $salesHeaders)->assertStatus(200);
        $this->assertArrayNotHasKey('services', $previewRes->json('data'));
        $this->assertArrayNotHasKey('markup', $previewRes->json('data'));

        // Adding cost as Sales Executive is 403
        $this->postJson("/api/v1/packages/{$pkg['id']}/costs", [
            'service_type' => 'hotel',
            'description' => 'Unauthorized',
            'quantity' => '1',
            'unit' => 'unit',
            'nights_days' => 1,
            'unit_cost' => '100.00',
        ], $salesHeaders)->assertStatus(403);

        // Clone works for authorised user
        $cloned = $this->postJson("/api/v1/packages/{$pkg['id']}/clone", [
            'package_code' => 'PKG-SEC-02',
        ], $adminHeaders)->assertStatus(201)->json('data');

        // Edit & delete day + edit & delete cost line + delete cloned package
        $d1 = $this->postJson("/api/v1/packages/{$cloned['id']}/days", [
            'day_no' => 1,
            'title' => 'Alleppey Houseboat Check-in',
            'meals' => 'All Meals',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $this->patchJson("/api/v1/package-days/{$d1['id']}", [
            'title' => 'Alleppey Backwater Houseboat',
        ], $adminHeaders)->assertStatus(200)->assertJsonPath('data.title', 'Alleppey Backwater Houseboat');

        $cost = $this->postJson("/api/v1/packages/{$cloned['id']}/costs", [
            'service_type' => 'hotel',
            'description' => 'Backwater Houseboat',
            'quantity' => '1',
            'unit' => 'room',
            'nights_days' => 2,
            'unit_cost' => '4000.00',
        ], $adminHeaders)->assertStatus(201)->json('data.service');

        $this->patchJson("/api/v1/package-costs/{$cost['id']}", [
            'unit_cost' => '4500.00',
            'nights_days' => 3,
        ], $adminHeaders)->assertStatus(200)->assertJsonPath('data.service.total_cost', '13500.00');

        $this->deleteJson("/api/v1/package-costs/{$cost['id']}", [], $adminHeaders)->assertStatus(200);
        $this->deleteJson("/api/v1/package-days/{$d1['id']}", [], $adminHeaders)->assertStatus(200);
        $this->deleteJson("/api/v1/packages/{$cloned['id']}", [], $adminHeaders)->assertStatus(200);
    }
}
