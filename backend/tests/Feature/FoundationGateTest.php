<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Company;
use App\Models\OtpChallenge;
use App\Models\Role;
use App\Models\User;
use App\Services\NumberingService;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use LogicException;
use Tests\TestCase;

class FoundationGateTest extends TestCase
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

    public function test_seed_creates_single_active_company_and_13_roles(): void
    {
        $this->assertEquals(1, Company::where('is_active', true)->count());
        $this->assertEquals('INR', Company::active()->currency_code);
        $this->assertEquals(13, Role::count());
    }

    public function test_x01_login_rate_limit_and_no_account_enumeration(): void
    {
        $missing = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'nobody@justtours.in',
            'password' => 'WrongPass123',
        ]);
        $missing->assertStatus(401)->assertJsonPath('message', 'Invalid credentials.');

        for ($i = 0; $i < 5; $i++) {
            $res = $this->postJson('/api/v1/auth/login', [
                'identifier' => 'admin@justtours.in',
                'password' => 'WrongPass123',
            ]);
            $res->assertStatus(401)->assertJsonPath('message', 'Invalid credentials.');
        }

        // 6th attempt must be rate-limited
        $blocked = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ]);
        $blocked->assertStatus(429)->assertJsonPath('code', 'RATE_LIMITED');
    }

    public function test_login_with_mobile_and_rotating_refresh_token(): void
    {
        $tokens = $this->loginAs('+919876543210', 'Admin@2026!');
        $this->assertNotEmpty($tokens['access_token']);
        $this->assertNotEmpty($tokens['refresh_token']);

        // Refresh rotates token and invalidates old refresh token
        $refresh1 = $this->postJson('/api/v1/auth/refresh', [
            'refresh_token' => $tokens['refresh_token'],
        ]);
        $refresh1->assertStatus(200);
        $newRefresh = $refresh1->json('data.refresh_token');
        $this->assertNotEquals($tokens['refresh_token'], $newRefresh);

        // Reusing old refresh token fails and revokes family
        $reuse = $this->postJson('/api/v1/auth/refresh', [
            'refresh_token' => $tokens['refresh_token'],
        ]);
        $reuse->assertStatus(401);

        $afterReuse = $this->postJson('/api/v1/auth/refresh', [
            'refresh_token' => $newRefresh,
        ]);
        $afterReuse->assertStatus(401);
    }

    public function test_otp_mfa_challenge_attempt_limit_and_verification(): void
    {
        $admin = User::where('email', 'admin@justtours.in')->first();
        $admin->update(['mfa_enabled' => true]);

        $login = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $this->assertTrue($login['requires_otp']);
        $challengeId = $login['challenge_id'];
        $otp = $login['dev_otp'];

        // Wrong OTP increments attempts
        $bad = $this->postJson('/api/v1/auth/verify-otp', [
            'challenge_id' => $challengeId,
            'code' => '000000',
        ]);
        $bad->assertStatus(401);
        $this->assertEquals(1, OtpChallenge::find($challengeId)->attempts);

        // Valid OTP issues tokens
        $ok = $this->postJson('/api/v1/auth/verify-otp', [
            'challenge_id' => $challengeId,
            'code' => $otp,
        ]);
        $ok->assertStatus(200)->assertJsonStructure(['data' => ['access_token', 'refresh_token', 'user']]);
    }

    public function test_forgot_and_single_use_reset_password(): void
    {
        $forgot = $this->postJson('/api/v1/auth/forgot-password', [
            'identifier' => 'admin@justtours.in',
        ]);
        $forgot->assertStatus(200);
        $token = $forgot->json('data.dev_reset_token');
        $this->assertNotEmpty($token);

        $reset = $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token,
            'password' => 'NewAdmin@2026!',
            'password_confirmation' => 'NewAdmin@2026!',
        ]);
        $reset->assertStatus(200);

        // Single-use: second attempt fails
        $reuse = $this->postJson('/api/v1/auth/reset-password', [
            'token' => $token,
            'password' => 'AnotherPass@2026!',
            'password_confirmation' => 'AnotherPass@2026!',
        ]);
        $reuse->assertStatus(422);

        // Can login with new password
        $this->loginAs('admin@justtours.in', 'NewAdmin@2026!');
    }

    public function test_tc029_deny_by_default_rbac_and_immediate_role_permission_change(): void
    {
        $salesRole = Role::where('slug', 'sales_executive')->first();
        $company = Company::active();

        $salesUser = User::create([
            'company_id' => $company->id,
            'name' => 'Rahul Sales',
            'email' => 'rahul@justtours.in',
            'mobile' => '+919988776655',
            'password_hash' => Hash::make('Sales@2026!'),
            'status' => 'active',
        ]);
        $salesUser->roles()->attach($salesRole->id, ['is_primary' => true]);

        $salesTokens = $this->loginAs('rahul@justtours.in', 'Sales@2026!');
        $headers = ['Authorization' => 'Bearer ' . $salesTokens['access_token']];

        // Denied by default for admin modules
        $this->getJson('/api/v1/users', $headers)->assertStatus(403);
        $this->getJson('/api/v1/audit-logs', $headers)->assertStatus(403);
        $this->getJson('/api/v1/company', $headers)->assertStatus(403);

        // Super Admin grants users.view to Sales Executive
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $permId = DB::table('permissions')
            ->where('module', 'users')
            ->where('action', 'view')
            ->where('scope', 'all')
            ->value('id');

        $existingIds = $salesRole->permissions()->pluck('permissions.id')->all();
        $this->putJson("/api/v1/roles/{$salesRole->id}/permissions", [
            'permission_ids' => array_merge($existingIds, [$permId]),
        ], $adminHeaders)->assertStatus(200);

        // Effective immediately without re-login
        $this->getJson('/api/v1/users', $headers)->assertStatus(200);
    }

    public function test_tc031_user_deactivation_revokes_all_tokens_instantly(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $role = Role::where('slug', 'accountant')->first();
        $createRes = $this->postJson('/api/v1/users', [
            'name' => 'Priya Accounts',
            'email' => 'priya@justtours.in',
            'mobile' => '+919123456789',
            'password' => 'Priya@2026!',
            'role_ids' => [$role->id],
            'employee_code' => 'JT-0002',
        ], array_merge($adminHeaders, ['Idempotency-Key' => 'create-priya-1']));
        $createRes->assertStatus(201);
        $userId = $createRes->json('data.id');

        $priyaTokens = $this->loginAs('priya@justtours.in', 'Priya@2026!');
        $priyaHeaders = ['Authorization' => 'Bearer ' . $priyaTokens['access_token']];
        $this->getJson('/api/v1/auth/me', $priyaHeaders)->assertStatus(200);

        // Deactivate user
        $this->postJson("/api/v1/users/{$userId}/deactivate", [], $adminHeaders)->assertStatus(200);

        // Access token is instantly rejected
        $this->getJson('/api/v1/auth/me', $priyaHeaders)->assertStatus(401);
        // Refresh token is also rejected
        $this->postJson('/api/v1/auth/refresh', ['refresh_token' => $priyaTokens['refresh_token']])->assertStatus(401);
    }

    public function test_x02_audit_logs_cannot_be_updated_or_deleted_even_by_super_admin(): void
    {
        $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $log = AuditLog::first();
        $this->assertNotNull($log);

        // Model-level guard blocks update and delete
        $this->expectException(LogicException::class);
        $log->update(['action' => 'tampered']);
    }

    public function test_x02_db_trigger_blocks_raw_sql_update_and_delete_on_audit_logs(): void
    {
        $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $log = AuditLog::first();
        $this->assertNotNull($log);

        $updateBlocked = false;
        try {
            DB::table('audit_logs')->where('id', $log->id)->update(['action' => 'tampered']);
        } catch (\Throwable $e) {
            $updateBlocked = true;
        }
        $this->assertTrue($updateBlocked, 'Raw SQL UPDATE on audit_logs must fail via DB trigger.');

        $deleteBlocked = false;
        try {
            DB::table('audit_logs')->where('id', $log->id)->delete();
        } catch (\Throwable $e) {
            $deleteBlocked = true;
        }
        $this->assertTrue($deleteBlocked, 'Raw SQL DELETE on audit_logs must fail via DB trigger.');
    }

    public function test_tc035_company_numbering_limits_files_health_and_audit_logs(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        // Company Profile
        $this->getJson('/api/v1/company', $headers)->assertStatus(200)->assertJsonPath('data.currency_code', 'INR');
        $this->putJson('/api/v1/company', [
            'legal_name' => 'JUST Tours & Travels Private Limited',
            'trade_name' => 'JUST Tours India',
            'pan' => 'AABCJ1234K',
            'gstin' => '27AABCJ1234K1Z5',
            'state_code' => '27',
        ], $headers)->assertStatus(200)->assertJsonPath('data.trade_name', 'JUST Tours India');

        // Numbering + NumberingService
        $this->getJson('/api/v1/numbering', $headers)->assertStatus(200);
        $numSvc = app(NumberingService::class);
        $leadNo = $numSvc->nextNumber(Company::active()->id, 'lead');
        $this->assertStringEndsWith('0001', $leadNo);

        // Approval Limits
        $role = Role::where('slug', 'sales_manager')->first();
        $this->postJson('/api/v1/approval-limits', [
            'role_id' => $role->id,
            'module' => 'quotations',
            'max_discount_percent' => 10.00,
            'max_discount_amount' => 25000.00,
            'credit_override_limit' => 100000.00,
        ], $headers)->assertStatus(201);

        // File upload + signed download
        Storage::fake('local');
        $uploadRes = $this->post('/api/v1/files', [
            'file' => UploadedFile::fake()->create('kyc.pdf', 100, 'application/pdf'),
        ], $headers);
        $uploadRes->assertStatus(201);
        $downloadUrl = $uploadRes->json('data.download_url');
        $this->get($downloadUrl)->assertStatus(200);

        // System Health
        $this->getJson('/api/v1/system/health', $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'healthy');

        // Audit Logs
        $this->getJson('/api/v1/audit-logs?action=company.update', $headers)
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');
    }
}
