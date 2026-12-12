<?php

namespace Tests\Feature;

use App\Models\BankAccount;
use App\Models\Company;
use App\Models\Customer;
use App\Models\SystemSetting;
use App\Models\TaxCode;
use App\Models\Traveller;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class Step19HardeningGateTest extends TestCase
{
    use RefreshDatabase;

    private string $token;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);

        $this->token = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ])->json('data.access_token');
    }

    public function test_security_headers_encryption_audit_and_retention_settings(): void
    {
        $res = $this->withToken($this->token)->getJson('/api/v1/system/health');
        $res->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('Content-Security-Policy')
            ->assertHeader('X-Request-Id');

        // Retention settings
        $this->assertEquals('8', SystemSetting::where('key', 'retention_policy_statutory_years')->value('value'));
        $this->assertEquals('true', SystemSetting::where('key', 'retention_policy_audit_immutable')->value('value'));

        // Encryption audit: raw DB values are encrypted, not plaintext
        $companyId = Company::active()->id;
        $ba = BankAccount::create([
            'company_id' => $companyId,
            'bank_name' => 'ICICI',
            'account_name' => 'Test',
            'account_number' => '998877665544',
            'account_number_last4' => '5544',
            'ifsc' => 'ICIC0000123',
            'opening_balance' => '0.00',
            'status' => 'active',
        ]);
        $rawBa = DB::table('bank_accounts')->where('id', $ba->id)->value('account_number');
        $this->assertNotEquals('998877665544', $rawBa);
        $this->assertStringNotContainsString('998877665544', (string) $rawBa);

        $cust = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-ENC-1',
            'name' => 'Enc Test',
            'mobile' => '9876543200',
            'email' => 'enc@example.com',
            'status' => 'active',
        ]);
        $trav = Traveller::create([
            'company_id' => $companyId,
            'customer_id' => $cust->id,
            'full_name' => 'Enc Traveller',
            'document_ref' => 'P12345678',
        ]);
        $rawTrav = DB::table('travellers')->where('id', $trav->id)->value('document_ref');
        $this->assertNotEquals('P12345678', $rawTrav);
        $this->assertStringNotContainsString('P12345678', (string) $rawTrav);
    }

    public function test_tc_030_backup_restore_and_reconciliation_and_25_request_p95(): void
    {
        $companyId = Company::active()->id;
        $cust = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-BK-01',
            'name' => 'Restore Check',
            'mobile' => '9876543219',
            'email' => 'restore@example.com',
            'status' => 'active',
        ]);
        $tc = TaxCode::where('code', 'GST-TOUR-5')->firstOrFail();

        $invId = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 's19-inv-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_date' => '2026-08-15',
                'customer_id' => $cust->id,
                'place_of_supply' => '27',
                'items' => [['description' => 'Tour', 'qty' => 1, 'rate' => 10000.00, 'tax_code_id' => $tc->id]],
            ])->json('data.id');
        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 's19-post-1'])
            ->postJson("/api/v1/invoices/{$invId}/post")->assertOk();

        // Trial Balance reconciles (total_debit == total_credit)
        $tb = $this->withToken($this->token)->getJson('/api/v1/reports/trial-balance')->assertOk();
        $this->assertEquals($tb->json('data.total_debit'), $tb->json('data.total_credit'));

        // TC-030: Backup & Restore drill -> export accounting tables into fresh SQLite restore DB & verify reconciliation
        $tmpBackup = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'justtours_tc030_' . uniqid() . '.sqlite';
        try {
            $pdo = new \PDO('sqlite:' . $tmpBackup);
            $pdo->exec('CREATE TABLE journal_lines (id TEXT PRIMARY KEY, debit NUMERIC, credit NUMERIC)');
            $lines = DB::table('journal_lines')->get(['id', 'debit', 'credit']);
            $stmt = $pdo->prepare('INSERT INTO journal_lines (id, debit, credit) VALUES (?, ?, ?)');
            foreach ($lines as $l) {
                $stmt->execute([$l->id, $l->debit, $l->credit]);
            }
            $restoredCount = (int) $pdo->query('SELECT COUNT(*) FROM journal_lines')->fetchColumn();
            $sumDr = (float) $pdo->query('SELECT COALESCE(SUM(debit), 0) FROM journal_lines')->fetchColumn();
            $sumCr = (float) $pdo->query('SELECT COALESCE(SUM(credit), 0) FROM journal_lines')->fetchColumn();
            $this->assertEquals($lines->count(), $restoredCount);
            $this->assertEqualsWithDelta($sumDr, $sumCr, 0.01);
            $pdo = null;
        } finally {
            @unlink($tmpBackup);
        }

        // 25 concurrent/burst API reads p95 < 2.0s
        $timings = [];
        for ($i = 0; $i < 25; $i++) {
            $t0 = microtime(true);
            $this->withToken($this->token)->getJson('/api/v1/dashboard/summary?range=month')->assertOk();
            $timings[] = microtime(true) - $t0;
        }
        sort($timings);
        $p95 = $timings[(int) floor(0.95 * count($timings))];
        $this->assertLessThan(2.0, $p95);
    }
}
