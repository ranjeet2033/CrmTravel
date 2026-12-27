<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Company;
use App\Models\LeadSource;
use App\Models\Role;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step4VendorsMastersGateTest extends TestCase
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

    public function test_overlapping_vendor_rates_are_rejected(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-001',
            'name' => 'Grand Goa Resort',
            'category' => 'hotel',
            'contact' => 'Vikram',
            'mobile' => '+919844444444',
            'gstin' => '30AABCG1234K1Z5',
            'pan' => 'AABCG1234K',
            'bank_ref' => '50100099887766',
            'ifsc' => 'HDFC0000123',
        ], $headers)->assertStatus(201)->json('data');

        // First rate
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'service' => 'Deluxe Room CP',
            'rate' => '6500.00',
            'effective_from' => '2026-04-01',
            'effective_to' => '2026-06-30',
        ], $headers)->assertStatus(201);

        // Overlapping rate for same service -> 422
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'service' => 'Deluxe Room CP',
            'rate' => '7000.00',
            'effective_from' => '2026-05-15',
            'effective_to' => '2026-07-31',
        ], $headers)->assertStatus(422);

        // Non-overlapping rate -> 201
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'service' => 'Deluxe Room CP',
            'rate' => '7200.00',
            'effective_from' => '2026-07-01',
            'effective_to' => '2026-09-30',
        ], $headers)->assertStatus(201);
    }

    public function test_bank_change_creates_pending_verification_and_requires_second_person(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-002',
            'name' => 'Royal Cabs',
            'category' => 'transport',
            'contact' => 'Manoj',
            'mobile' => '+919855555555',
            'bank_ref' => '112233445566',
            'ifsc' => 'ICIC0000111',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $change = $this->postJson("/api/v1/vendors/{$vendor['id']}/bank-change", [
            'new_bank_ref' => '998877665544',
            'new_ifsc' => 'SBIN0000222',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $this->assertEquals('pending', $change['status']);
        $this->assertTrue(AuditLog::where('action', 'vendor.bank_change_requested')->exists());

        // Self-verification must fail (403)
        $this->postJson("/api/v1/vendors/{$vendor['id']}/bank-change/{$change['id']}/verify", [], $adminHeaders)
            ->assertStatus(403);

        // Second person (Accounts Manager) verifies -> 200
        $accRole = Role::where('slug', 'accounts_manager')->first();
        $accUser = User::create([
            'company_id' => Company::active()->id,
            'name' => 'Accounts Head',
            'email' => 'acc.head@justtours.in',
            'password_hash' => Hash::make('AccHead@2026!'),
            'status' => 'active',
        ]);
        $accUser->roles()->attach($accRole->id, ['is_primary' => true]);
        $accTokens = $this->loginAs('acc.head@justtours.in', 'AccHead@2026!');
        $accHeaders = ['Authorization' => 'Bearer ' . $accTokens['access_token']];

        $this->postJson("/api/v1/vendors/{$vendor['id']}/bank-change/{$change['id']}/verify", [], $accHeaders)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'approved');

        $this->assertEquals('998877665544', Vendor::find($vendor['id'])->bank_ref);
    }

    public function test_x06_vehicle_registration_unique_and_driver_bank_hidden_from_unauthorised(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $this->assertEquals(13, LeadSource::count());

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-003',
            'name' => 'Metro Fleet',
            'category' => 'transport',
            'contact' => 'Raju',
            'mobile' => '+919866666666',
            'bank_ref' => '445566778899',
            'ifsc' => 'HDFC0000999',
        ], $adminHeaders)->assertStatus(201)->json('data');

        // Vehicle unique registration_no
        $this->postJson('/api/v1/vehicles', [
            'vendor_id' => $vendor['id'],
            'category' => 'suv',
            'registration_no' => 'MH01AB1234',
            'capacity' => 6,
        ], $adminHeaders)->assertStatus(201);

        $this->postJson('/api/v1/vehicles', [
            'vendor_id' => $vendor['id'],
            'category' => 'suv',
            'registration_no' => 'mh 01 ab 1234',
            'capacity' => 6,
        ], $adminHeaders)->assertStatus(422);

        // Driver encrypted licence_ref
        $driver = $this->postJson('/api/v1/drivers', [
            'vendor_id' => $vendor['id'],
            'name' => 'Ramesh Kumar',
            'mobile' => '+919877777777',
            'licence_ref' => 'MH0120200012345',
            'licence_expiry' => '2028-05-01',
        ], $adminHeaders)->assertStatus(201)->json('data');

        $this->assertEquals('•••••••••••2345', $driver['licence_ref_masked']);
        $rawLic = DB::table('drivers')->where('id', $driver['id'])->value('licence_ref');
        $this->assertNotEquals('MH0120200012345', $rawLic);

        // Sales Executive cannot access drivers or vendor bank reveal
        $salesRole = Role::where('slug', 'sales_executive')->first();
        $salesUser = User::create([
            'company_id' => Company::active()->id,
            'name' => 'Sales Exec',
            'email' => 'sales.v@justtours.in',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $salesUser->roles()->attach($salesRole->id, ['is_primary' => true]);
        $salesTokens = $this->loginAs('sales.v@justtours.in', 'Sales@2026!');
        $salesHeaders = ['Authorization' => 'Bearer ' . $salesTokens['access_token']];

        $this->getJson('/api/v1/drivers', $salesHeaders)->assertStatus(403);
        $this->getJson("/api/v1/drivers/{$driver['id']}/reveal", $salesHeaders)->assertStatus(403);
        $this->getJson("/api/v1/vendors/{$vendor['id']}/reveal-bank", $salesHeaders)->assertStatus(403);
    }

    public function test_hotel_specific_service_rates_isolated_per_hotel_and_excluded_from_room_rates(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-HSVC',
            'name' => 'Pahalgam Retreat Group',
            'category' => 'hotel',
            'contact' => 'Tariq',
            'mobile' => '+919866666666',
        ], $headers)->assertStatus(201)->json('data');

        $hotelA = $this->postJson('/api/v1/hotels', [
            'vendor_id' => $vendor['id'],
            'name' => 'Elaf Residency',
            'category' => '3_star',
        ], $headers)->assertStatus(201)->json('data');

        $hotelB = $this->postJson('/api/v1/hotels', [
            'vendor_id' => $vendor['id'],
            'name' => 'Pineview Heritage',
            'category' => '4_star',
        ], $headers)->assertStatus(201)->json('data');

        // Room rate on Hotel A
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'rate_type' => 'hotel',
            'hotel_id' => $hotelA['id'],
            'room_category' => 'Deluxe Room',
            'meal_plan' => 'CP',
            'pricing_unit' => 'per_night',
            'rate' => '3000.00',
            'effective_from' => '2026-12-01',
        ], $headers)->assertStatus(201);

        // Service/event rates on Hotel A
        foreach ([
            ['Candle Light Dinner', 'per_couple', '2500.00'],
            ['Room Decoration', 'per_unit', '1800.00'],
            ['Conference Arrangements', 'per_event', '15000.00'],
            ['Musical Concert', 'per_event', '25000.00'],
        ] as [$name, $unit, $amt]) {
            $res = $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
                'rate_type' => 'activity',
                'hotel_id' => $hotelA['id'],
                'activity_name' => $name,
                'pricing_unit' => $unit,
                'rate' => $amt,
                'effective_from' => '2026-12-01',
            ], $headers)->assertStatus(201);
            $this->assertStringContainsString('Elaf Residency', $res->json('data.service'));
            $this->assertSame($unit, $res->json('data.pricing_unit'));
        }

        // Same service name on Hotel B under SAME vendor succeeds (no false overlap)
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'rate_type' => 'activity',
            'hotel_id' => $hotelB['id'],
            'activity_name' => 'Candle Light Dinner',
            'pricing_unit' => 'per_couple',
            'rate' => '3200.00',
            'effective_from' => '2026-12-01',
        ], $headers)->assertStatus(201);

        // Overlapping duplicate on Hotel A is rejected
        $this->postJson("/api/v1/vendors/{$vendor['id']}/rates", [
            'rate_type' => 'activity',
            'hotel_id' => $hotelA['id'],
            'activity_name' => 'Candle Light Dinner',
            'pricing_unit' => 'per_couple',
            'rate' => '2700.00',
            'effective_from' => '2026-12-15',
        ], $headers)->assertStatus(422);

        // /vendor-rates/hotels returns room rate ONLY; /vendor-rates/activities returns the 5 service rates
        $this->getJson("/api/v1/vendor-rates/hotels?vendor_id={$vendor['id']}", $headers)
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson("/api/v1/vendor-rates/activities?vendor_id={$vendor['id']}", $headers)
            ->assertOk()
            ->assertJsonCount(5, 'data');
    }

    public function test_all_hotel_categories_supported_on_create_and_update(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $vendor = $this->postJson('/api/v1/vendors', [
            'vendor_code' => 'VND-HCAT',
            'name' => 'Category Test Hotels',
            'category' => 'hotel',
            'contact' => 'Admin',
            'mobile' => '+919877777777',
        ], $headers)->assertStatus(201)->json('data');

        $categories = [
            'standard',
            'deluxe',
            'super_deluxe',
            'premium',
            'luxury',
            'resort',
            'boutique',
            '2_star',
            '3_star',
            '4_star',
            '5_star',
        ];

        $firstHotelId = null;
        foreach ($categories as $cat) {
            $res = $this->postJson('/api/v1/hotels', [
                'vendor_id' => $vendor['id'],
                'name' => "Hotel {$cat}",
                'category' => $cat,
            ], $headers);
            $res->assertStatus(201)->assertJsonPath('data.category', $cat);
            $firstHotelId ??= $res->json('data.id');
        }

        // Update existing hotel to super_deluxe and 2_star
        $this->patchJson("/api/v1/hotels/{$firstHotelId}", ['category' => 'super_deluxe'], $headers)
            ->assertOk()
            ->assertJsonPath('data.category', 'super_deluxe');
        $this->patchJson("/api/v1/hotels/{$firstHotelId}", ['category' => '2_star'], $headers)
            ->assertOk()
            ->assertJsonPath('data.category', '2_star');

        // Invalid category is rejected
        $this->postJson('/api/v1/hotels', [
            'vendor_id' => $vendor['id'],
            'name' => 'Invalid Cat Hotel',
            'category' => '1_star',
        ], $headers)->assertStatus(422);
    }
}
