<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\AccountingPeriod;
use App\Models\Company;
use App\Models\JournalEntry;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use LogicException;
use Tests\TestCase;

class Step10AccountingGateTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);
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

    public function test_tc016_tc017_maker_checker_and_no_partial_entry_on_unbalanced_failure(): void
    {
        $accRole = Role::where('slug', 'accountant')->first();
        $maker = User::create([
            'company_id' => Company::active()->id,
            'name' => 'Accountant Maker',
            'email' => 'maker@justtours.in',
            'password_hash' => Hash::make('Maker@2026!'),
            'status' => 'active',
        ]);
        $maker->roles()->attach($accRole->id, ['is_primary' => true]);

        $makerTokens = $this->loginAs('maker@justtours.in', 'Maker@2026!');
        $makerHeaders = ['Authorization' => 'Bearer ' . $makerTokens['access_token']];

        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $adminHeaders = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $cash = Account::where('account_code', '1100')->first();
        $bank = Account::where('account_code', '1200')->first();

        // TC-017: Unbalanced draft fails on post and rolls back cleanly (no voucher_no, stays draft)
        $unbal = $this->postJson('/api/v1/journal-entries', [
            'voucher_type' => 'journal',
            'voucher_date' => now('Asia/Kolkata')->toDateString(),
            'narration' => 'Unbalanced test',
            'lines' => [
                ['account_id' => $cash->id, 'debit' => '5000.00', 'credit' => '0.00'],
                ['account_id' => $bank->id, 'debit' => '0.00', 'credit' => '4000.00'],
            ],
        ], $makerHeaders)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/journal-entries/{$unbal['id']}/post", [], $adminHeaders)
            ->assertStatus(422);

        $this->assertEquals('draft', JournalEntry::find($unbal['id'])->status);
        $this->assertNull(JournalEntry::find($unbal['id'])->voucher_no);

        // TC-016: Balanced manual journal requires maker-checker
        $bal = $this->postJson('/api/v1/journal-entries', [
            'voucher_type' => 'journal',
            'voucher_date' => now('Asia/Kolkata')->toDateString(),
            'narration' => 'Cash deposit to HDFC',
            'lines' => [
                ['account_id' => $bank->id, 'debit' => '10000.00', 'credit' => '0.00'],
                ['account_id' => $cash->id, 'debit' => '0.00', 'credit' => '10000.00'],
            ],
        ], $makerHeaders)->assertStatus(201)->json('data');

        // Maker cannot post own manual journal -> 403
        $this->postJson("/api/v1/journal-entries/{$bal['id']}/post", [], $makerHeaders)
            ->assertStatus(403);

        // Checker (Super Admin) posts -> 200
        $posted = $this->postJson("/api/v1/journal-entries/{$bal['id']}/post", [], array_merge($adminHeaders, ['Idempotency-Key' => 'post-bal-1']))
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'posted');

        $this->assertNotNull($posted->json('data.voucher_no'));
    }

    public function test_tc018_tc026_reversal_locked_period_and_reports(): void
    {
        $adminTokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $adminTokens['access_token']];

        $cash = Account::where('account_code', '1100')->first();
        $bank = Account::where('account_code', '1200')->first();
        $today = now('Asia/Kolkata')->toDateString();

        $je = $this->postJson('/api/v1/journal-entries', [
            'voucher_type' => 'contra',
            'voucher_date' => $today,
            'narration' => 'Contra transfer',
            'lines' => [
                ['account_id' => $bank->id, 'debit' => '25000.00', 'credit' => '0.00'],
                ['account_id' => $cash->id, 'debit' => '0.00', 'credit' => '25000.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/journal-entries/{$je['id']}/post", [], $headers)->assertStatus(200);

        // Trial Balance balanced
        $this->getJson('/api/v1/reports/trial-balance', $headers)
            ->assertStatus(200)
            ->assertJsonPath('data.is_balanced', true)
            ->assertJsonPath('data.total_debit', '25000.00');

        // Cash Book & Bank Book & Day Book & Ledger
        $this->getJson('/api/v1/reports/cash-book', $headers)->assertStatus(200)->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/reports/bank-book', $headers)->assertStatus(200)->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/reports/day-book', $headers)->assertStatus(200)->assertJsonCount(1, 'data');

        // TC-018: Reversal creates new posted entry with reversal_of
        $rev = $this->postJson("/api/v1/journal-entries/{$je['id']}/reverse", [
            'reason' => 'Wrong amount entered',
        ], $headers)->assertStatus(201);

        $this->assertEquals($je['id'], $rev->json('data.reversal_of'));

        // TC-026: Lock period blocks posting
        $period = AccountingPeriod::where('period_start', '<=', $today)
            ->where('period_end', '>=', $today)
            ->first();
        $this->postJson("/api/v1/accounting-periods/{$period->id}/lock", [], $headers)->assertStatus(200);

        $blockedJe = $this->postJson('/api/v1/journal-entries', [
            'voucher_type' => 'contra',
            'voucher_date' => $today,
            'narration' => 'Locked period test',
            'lines' => [
                ['account_id' => $bank->id, 'debit' => '100.00', 'credit' => '0.00'],
                ['account_id' => $cash->id, 'debit' => '0.00', 'credit' => '100.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/journal-entries/{$blockedJe['id']}/post", [], $headers)->assertStatus(422);
    }

    public function test_x17_posted_journal_immutable_at_model_and_sql_level(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $cash = Account::where('account_code', '1100')->first();
        $bank = Account::where('account_code', '1200')->first();

        $je = $this->postJson('/api/v1/journal-entries', [
            'voucher_type' => 'contra',
            'voucher_date' => now('Asia/Kolkata')->toDateString(),
            'narration' => 'Immutable test',
            'lines' => [
                ['account_id' => $bank->id, 'debit' => '1000.00', 'credit' => '0.00'],
                ['account_id' => $cash->id, 'debit' => '0.00', 'credit' => '1000.00'],
            ],
        ], $headers)->assertStatus(201)->json('data');

        $this->postJson("/api/v1/journal-entries/{$je['id']}/post", [], $headers)->assertStatus(200);

        // Raw SQL UPDATE & DELETE blocked by DB trigger
        $sqlUpdateBlocked = false;
        try {
            DB::table('journal_entries')->where('id', $je['id'])->update(['narration' => 'hacked']);
        } catch (\Throwable) {
            $sqlUpdateBlocked = true;
        }
        $this->assertTrue($sqlUpdateBlocked, 'SQL UPDATE on posted journal must fail.');

        $sqlDeleteBlocked = false;
        try {
            DB::table('journal_entries')->where('id', $je['id'])->delete();
        } catch (\Throwable) {
            $sqlDeleteBlocked = true;
        }
        $this->assertTrue($sqlDeleteBlocked, 'SQL DELETE on posted journal must fail.');

        // Model-level guard blocks update
        $this->expectException(LogicException::class);
        JournalEntry::find($je['id'])->update(['narration' => 'tampered']);
    }

    public function test_x18_sequential_postings_never_duplicate_voucher_numbers(): void
    {
        $tokens = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $headers = ['Authorization' => 'Bearer ' . $tokens['access_token']];

        $cash = Account::where('account_code', '1100')->first();
        $bank = Account::where('account_code', '1200')->first();
        $today = now('Asia/Kolkata')->toDateString();

        $vouchers = [];
        for ($i = 0; $i < 3; $i++) {
            $je = $this->postJson('/api/v1/journal-entries', [
                'voucher_type' => 'contra',
                'voucher_date' => $today,
                'narration' => "Batch {$i}",
                'lines' => [
                    ['account_id' => $bank->id, 'debit' => '500.00', 'credit' => '0.00'],
                    ['account_id' => $cash->id, 'debit' => '0.00', 'credit' => '500.00'],
                ],
            ], $headers)->assertStatus(201)->json('data');

            $p = $this->postJson("/api/v1/journal-entries/{$je['id']}/post", [], $headers)->assertStatus(200);
            $vouchers[] = $p->json('data.voucher_no');
        }

        $this->assertCount(3, array_unique($vouchers));
    }
}
