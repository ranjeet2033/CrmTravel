<?php

namespace Tests\Feature;

use App\Models\Agent;
use App\Models\Booking;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Receipt;
use App\Models\TaxCode;
use App\Models\User;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FinancialReconciliationAuditTest extends TestCase
{
    use RefreshDatabase;

    private string $adminToken;
    private string $companyId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);
        $this->companyId = Company::active()->id;
        $this->adminToken = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ])->assertOk()->json('data.access_token');
    }

    public function test_step1_booking_invoice_prefill_resolves_gst_mixed_rates_zero_tax_and_inclusive(): void
    {
        $admin = User::where('email', 'admin@justtours.in')->firstOrFail();
        $tcZero = TaxCode::create([
            'company_id' => $this->companyId,
            'code' => 'GST-EXEMPT-0',
            'sac' => '998551',
            'rate' => '0.00',
            'supply_category' => 'exempt',
            'effective_from' => '2020-01-01',
            'ca_approved' => true,
            'is_active' => true,
        ]);
        $tc5 = TaxCode::where('code', 'GST-TOUR-5')->firstOrFail();
        $tc18 = TaxCode::where('code', 'GST-SVC-18')->firstOrFail();

        $agent = Agent::create([
            'company_id' => $this->companyId,
            'agent_code' => 'AGT-AUDIT-01',
            'legal_name' => 'Horizon Travels LLP',
            'trading_name' => 'Horizon Travels',
            'contact_name' => 'Rohan',
            'mobile' => '9876500111',
            'email' => 'horizon.audit@example.com',
            'status' => 'active',
        ]);

        $lead = Lead::create([
            'company_id' => $this->companyId,
            'lead_no' => 'JT/LD/B2B/AUDIT1',
            'lead_type' => 'B2B',
            'agent_id' => $agent->id,
            'contact_name' => 'Horizon Group',
            'mobile' => '9876500111',
            'status' => 'qualified',
        ]);

        $quote = Quotation::create([
            'company_id' => $this->companyId,
            'quotation_no' => 'JT/QT/B2B/AUDIT1',
            'revision_no' => 1,
            'lead_id' => $lead->id,
            'agent_id' => $agent->id,
            'issue_date' => now('Asia/Kolkata')->toDateString(),
            'valid_until' => now('Asia/Kolkata')->addDays(10)->toDateString(),
            'status' => 'accepted',
            'accepted_revision' => 1,
            'subtotal' => '80000.00',
            'taxable_total' => '80000.00',
            'tax_total' => '4000.00',
            'igst_percent' => '5.00',
            'grand_total' => '84000.00',
            'prepared_by' => $admin->id,
        ]);

        QuotationItem::create([
            'quotation_id' => $quote->id,
            'service_type' => 'hotel',
            'description' => 'Munnar Resorts',
            'qty' => '1.00',
            'unit_rate' => '62000.00',
            'taxable_value' => '62000.00',
            'tax_amount' => '3100.00',
            'total' => '65100.00',
        ]);
        QuotationItem::create([
            'quotation_id' => $quote->id,
            'service_type' => 'transport',
            'description' => 'AC Innova Crysta',
            'qty' => '1.00',
            'unit_rate' => '18000.00',
            'taxable_value' => '18000.00',
            'tax_amount' => '900.00',
            'total' => '18900.00',
        ]);

        $booking = Booking::create([
            'company_id' => $this->companyId,
            'booking_no' => 'JT/BK/AUDIT/0001',
            'booking_type' => 'B2B',
            'lead_id' => $lead->id,
            'quotation_id' => $quote->id,
            'accepted_revision' => 1,
            'agent_id' => $agent->id,
            'booking_date' => now('Asia/Kolkata')->toDateString(),
            'selling_value' => '80000.00',
            'discount' => '0.00',
            'tax' => '4000.00',
            'total' => '84000.00',
            'balance' => '84000.00',
            'financial_status' => 'awaiting_advance',
            'operations_status' => 'confirmed',
        ]);

        // 1. Prefill resolves BOTH lines to 5% (GST-TOUR-5), NOT alphabetical GST-SVC-18
        $prefill = $this->withToken($this->adminToken)
            ->getJson("/api/v1/bookings/{$booking->id}/invoice-prefill")
            ->assertOk()
            ->json('data');

        $this->assertEquals('84000.00', $prefill['booking_total']);
        $this->assertEquals(0, $prefill['unresolved_line_count']);
        $this->assertEquals($tc5->id, $prefill['items'][0]['tax_code_id']);
        $this->assertEquals($tc5->id, $prefill['items'][1]['tax_code_id']);

        // Also verify builder-style tax-exclusive item where item.total === item.taxable_value
        // and tax_amount lives alongside header-level GST (must NOT be misread as tax_inclusive 5.26%)
        $builderQuote = Quotation::create([
            'company_id' => $this->companyId,
            'quotation_no' => 'JT/QT/BLD/AUDIT1',
            'revision_no' => 1,
            'agent_id' => $agent->id,
            'issue_date' => now('Asia/Kolkata')->toDateString(),
            'valid_until' => now('Asia/Kolkata')->addDays(10)->toDateString(),
            'status' => 'accepted',
            'accepted_revision' => 1,
            'subtotal' => '80000.00',
            'taxable_total' => '80000.00',
            'tax_total' => '4000.00',
            'igst_percent' => '5.00',
            'grand_total' => '84000.00',
            'prepared_by' => $admin->id,
        ]);
        QuotationItem::create([
            'quotation_id' => $builderQuote->id,
            'service_type' => 'package',
            'description' => 'Kerala (2A/0C)',
            'qty' => '1.00',
            'unit_rate' => '80000.00',
            'taxable_value' => '80000.00',
            'tax_amount' => '4000.00',
            'total' => '80000.00',
        ]);
        $builderBooking = Booking::create([
            'company_id' => $this->companyId,
            'booking_no' => 'JT/BK/BLD/0001',
            'booking_type' => 'B2B',
            'quotation_id' => $builderQuote->id,
            'accepted_revision' => 1,
            'agent_id' => $agent->id,
            'booking_date' => now('Asia/Kolkata')->toDateString(),
            'selling_value' => '80000.00',
            'discount' => '0.00',
            'tax' => '4000.00',
            'total' => '84000.00',
            'balance' => '84000.00',
            'financial_status' => 'awaiting_advance',
            'operations_status' => 'confirmed',
        ]);
        $bldPrefill = $this->withToken($this->adminToken)
            ->getJson("/api/v1/bookings/{$builderBooking->id}/invoice-prefill")
            ->assertOk()
            ->json('data');
        $this->assertFalse($bldPrefill['items'][0]['tax_inclusive']);
        $this->assertEquals('5.00', $bldPrefill['items'][0]['implied_rate']);
        $this->assertEquals($tc5->id, $bldPrefill['items'][0]['tax_code_id']);
        $this->assertEquals(0, $bldPrefill['unresolved_line_count']);

        // 2. Unacknowledged 18% invoice (94,400 vs 84,000) is BLOCKED with 422
        $this->withToken($this->adminToken)
            ->postJson('/api/v1/invoices', [
                'invoice_type' => 'tax_invoice',
                'invoice_date' => now('Asia/Kolkata')->toDateString(),
                'agent_id' => $agent->id,
                'booking_id' => $booking->id,
                'place_of_supply' => '27',
                'items' => [
                    ['description' => 'Tour', 'qty' => '1', 'rate' => '80000.00', 'tax_code_id' => $tc18->id],
                ],
            ])->assertStatus(422)->assertJsonStructure(['field_errors' => ['booking_id']]);

        // 3. Correct 5% invoice saves and posts cleanly for 80,000 + 4,000 = 84,000
        $inv = $this->withToken($this->adminToken)
            ->postJson('/api/v1/invoices', [
                'invoice_type' => 'tax_invoice',
                'invoice_date' => now('Asia/Kolkata')->toDateString(),
                'agent_id' => $agent->id,
                'booking_id' => $booking->id,
                'place_of_supply' => '27',
                'items' => $prefill['items'],
            ])->assertStatus(201)->json('data');

        $this->assertEquals('80000.00', $inv['taxable_total']);
        $this->assertEquals('4000.00', $inv['tax_total']);
        $this->assertEquals('84000.00', $inv['grand_total']);

        $this->withToken($this->adminToken)->postJson("/api/v1/invoices/{$inv['id']}/post")
            ->assertOk()
            ->assertJsonPath('data.status', 'posted');

        // 4. Step 2: 40,000 + 44,000 receipts settle 84,000 cleanly (paid, 0 open, 0 unapplied, removed from ageing)
        $r1 = $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'agent',
            'party_id' => $agent->id,
            'booking_id' => $booking->id,
            'amount' => '40000.00',
            'mode' => 'bank_transfer',
            'allocations' => [['invoice_id' => $inv['id'], 'amount' => '40000.00']],
        ])->assertStatus(201)->json('data');

        // Step 3: Party name directly present on receipt payload!
        $this->assertEquals('Horizon Travels', $r1['party_name']);
        $this->assertEquals('AGT-AUDIT-01', $r1['party_code']);

        $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'agent',
            'party_id' => $agent->id,
            'booking_id' => $booking->id,
            'amount' => '44000.00',
            'mode' => 'upi',
            'allocations' => [['invoice_id' => $inv['id'], 'amount' => '44000.00']],
        ])->assertStatus(201);

        $bkAfter = $this->withToken($this->adminToken)->getJson("/api/v1/bookings/{$booking->id}")
            ->assertOk()->json('data');
        $this->assertEquals('reconciled', $bkAfter['financial_summary']['reconciliation_status']);
        $this->assertEquals('84000.00', $bkAfter['financial_summary']['allocated_total']);
        $this->assertEquals('0.00', $bkAfter['financial_summary']['unapplied_total']);
        $this->assertEquals('0.00', $bkAfter['financial_summary']['invoice_open_balance']);
        $this->assertEquals('0.00', $bkAfter['financial_summary']['booking_vs_invoice_variance']);

        // Ageing should have 0 rows for this settled invoice
        $ageing = $this->withToken($this->adminToken)->getJson('/api/v1/reports/receivables-ageing')
            ->assertOk()->json('data');
        $this->assertEmpty(collect($ageing)->where('invoice_id', $inv['id'])->all());

        // 5. Mixed rates + tax-inclusive + zero-tax direct invoice check
        $mixedInv = $this->withToken($this->adminToken)->postJson('/api/v1/invoices', [
            'invoice_type' => 'tax_invoice',
            'invoice_date' => now('Asia/Kolkata')->toDateString(),
            'agent_id' => $agent->id,
            'place_of_supply' => '27',
            'items' => [
                ['description' => 'Tour Package (5% excl)', 'qty' => '1', 'rate' => '10000.00', 'tax_code_id' => $tc5->id, 'tax_inclusive' => false],
                ['description' => 'Service Fee (18% incl)', 'qty' => '1', 'rate' => '1180.00', 'tax_code_id' => $tc18->id, 'tax_inclusive' => true],
                ['description' => 'Visa Exempt Fee (0%)', 'qty' => '1', 'rate' => '2000.00', 'tax_code_id' => $tcZero->id, 'tax_inclusive' => false],
            ],
        ])->assertStatus(201)->json('data');
        $this->assertEquals('13000.00', $mixedInv['taxable_total']);
        $this->assertEquals('680.00', $mixedInv['tax_total']);
        $this->assertEquals('13680.00', $mixedInv['grand_total']);
    }

    public function test_step2_over_invoiced_variance_traceable_without_double_counting_credit(): void
    {
        $tc18 = TaxCode::where('code', 'GST-SVC-18')->firstOrFail();
        $agent = Agent::create([
            'company_id' => $this->companyId,
            'agent_code' => 'AGT-VAR-01',
            'legal_name' => 'Variance Travels Pvt Ltd',
            'trading_name' => 'Variance Travels',
            'contact_name' => 'Raj',
            'mobile' => '9876500222',
            'email' => 'variance@example.com',
            'status' => 'active',
        ]);
        $booking = Booking::create([
            'company_id' => $this->companyId,
            'booking_no' => 'JT/BK/VAR/0001',
            'booking_type' => 'B2B',
            'agent_id' => $agent->id,
            'booking_date' => now('Asia/Kolkata')->toDateString(),
            'selling_value' => '80000.00',
            'tax' => '4000.00',
            'total' => '84000.00',
            'balance' => '84000.00',
            'financial_status' => 'awaiting_advance',
            'operations_status' => 'confirmed',
        ]);

        // Intentional override allowed ONLY with explicit flag + reason
        $inv = $this->withToken($this->adminToken)->postJson('/api/v1/invoices', [
            'invoice_type' => 'tax_invoice',
            'invoice_date' => now('Asia/Kolkata')->toDateString(),
            'agent_id' => $agent->id,
            'booking_id' => $booking->id,
            'place_of_supply' => '27',
            'allow_booking_variance' => true,
            'variance_reason' => 'Revised scope billed at 18% GST with agent approval',
            'items' => [
                ['description' => 'Revised B2B Scope', 'qty' => '1', 'rate' => '80000.00', 'tax_code_id' => $tc18->id],
            ],
        ])->assertStatus(201)->json('data');

        $this->withToken($this->adminToken)->postJson("/api/v1/invoices/{$inv['id']}/post")->assertOk();

        $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'agent',
            'party_id' => $agent->id,
            'booking_id' => $booking->id,
            'amount' => '84000.00',
            'mode' => 'bank_transfer',
            'allocations' => [['invoice_id' => $inv['id'], 'amount' => '84000.00']],
        ])->assertStatus(201);

        $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'agent',
            'party_id' => $agent->id,
            'booking_id' => $booking->id,
            'amount' => '10400.00',
            'mode' => 'upi',
            'allocations' => [['invoice_id' => $inv['id'], 'amount' => '10400.00']],
        ])->assertStatus(201);

        $bk = $this->withToken($this->adminToken)->getJson("/api/v1/bookings/{$booking->id}")->assertOk()->json('data');
        $fs = $bk['financial_summary'];
        $this->assertEquals('over_invoiced', $fs['reconciliation_status']);
        $this->assertEquals('84000.00', $fs['booking_total']);
        $this->assertEquals('94400.00', $fs['invoiced_total']);
        $this->assertEquals('94400.00', $fs['received_total']);
        $this->assertEquals('94400.00', $fs['allocated_total']);
        $this->assertEquals('10400.00', $fs['booking_vs_invoice_variance']);
        // Already-allocated 10,400 is NOT double-counted as unapplied customer credit!
        $this->assertEquals('0.00', $fs['unapplied_total']);
        $this->assertEquals('0.00', $fs['excess_credit_beyond_target']);
        $this->assertStringContainsString('10400.00', $fs['explanation']);
    }

    public function test_step3_receipt_party_names_work_for_archived_and_accountant_without_agent_view(): void
    {
        $agent = Agent::create([
            'company_id' => $this->companyId,
            'agent_code' => 'AGT-ARCH-01',
            'legal_name' => 'Archived Sky Travels',
            'trading_name' => 'Archived Sky Travels',
            'contact_name' => 'Amit',
            'mobile' => '9876500333',
            'email' => 'archsky@example.com',
            'status' => 'active',
        ]);
        $cust = Customer::create([
            'company_id' => $this->companyId,
            'customer_code' => 'CUST-ARCH-01',
            'name' => 'Priya Customer',
            'mobile' => '9876500444',
            'email' => 'priya.arch@example.com',
            'status' => 'active',
        ]);

        $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'agent',
            'party_id' => $agent->id,
            'amount' => '5000.00',
            'mode' => 'upi',
        ])->assertStatus(201);
        $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'customer',
            'party_id' => $cust->id,
            'amount' => '2500.00',
            'mode' => 'cash',
        ])->assertStatus(201);

        // Archive (soft delete) the agent
        $agent->delete();

        // Accountant role lacks agents.view & customers.view, yet receipts MUST still include party names!
        $acctRole = \App\Models\Role::where('slug', 'accountant')->firstOrFail();
        $acct = User::create([
            'company_id' => $this->companyId,
            'name' => 'Acct Tester',
            'email' => 'acct.audit@justtours.in',
            'password_hash' => bcrypt('Acct@2026!'),
            'status' => 'active',
        ]);
        $acct->roles()->attach($acctRole->id, ['is_primary' => true]);
        $acctToken = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'acct.audit@justtours.in',
            'password' => 'Acct@2026!',
        ])->assertOk()->json('data.access_token');

        $rows = $this->withToken($acctToken)->getJson('/api/v1/receipts')->assertOk()->json('data');
        $agentRow = collect($rows)->firstWhere('party_type', 'agent');
        $custRow = collect($rows)->firstWhere('party_type', 'customer');

        $this->assertEquals('Archived Sky Travels', $agentRow['party_name']);
        $this->assertTrue($agentRow['party_archived']);
        $this->assertEquals('Priya Customer', $custRow['party_name']);
        $this->assertFalse($custRow['party_archived']);
    }

    public function test_bank_reconciliation_direction_validation_partial_match_and_unmatch(): void
    {
        $ba = \App\Models\BankAccount::create([
            'company_id' => $this->companyId,
            'account_id' => \App\Models\Account::resolveCode($this->companyId, '1200')->id,
            'bank_name' => 'HDFC Bank Ltd',
            'account_name' => 'JUST Tours Current',
            'account_number' => '123456789012',
            'account_number_last4' => '9012',
            'ifsc' => 'HDFC0000123',
            'opening_balance' => '100000.00',
            'status' => 'active',
        ]);
        $cust = Customer::create([
            'company_id' => $this->companyId,
            'customer_code' => 'CUST-BR-01',
            'name' => 'Bank Recon Guest',
            'mobile' => '9876500555',
            'status' => 'active',
        ]);
        $rc = $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'customer',
            'party_id' => $cust->id,
            'amount' => '10000.00',
            'mode' => 'bank_transfer',
            'bank_account_id' => $ba->id,
            'gateway_ref' => 'UTR-BR-10K',
        ])->assertStatus(201)->json('data');

        $je = \App\Models\JournalEntry::with('lines')->findOrFail($rc['journal_entry_id']);
        $debitLine = $je->lines->first(fn ($l) => (float) $l->debit > 0);
        $creditLine = $je->lines->first(fn ($l) => (float) $l->credit > 0);

        $imported = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba->id,
            'csv' => now('Asia/Kolkata')->toDateString() . ',NEFT Bank Recon Guest,10000.00,credit,UTR-BR-10K',
        ])->assertStatus(201)->json('data');
        $txnId = $imported[0]['id'];

        // Matching a bank credit (deposit) to a GL Credit line must be rejected (422)
        $this->withToken($this->adminToken)->postJson('/api/v1/bank-matches', [
            'bank_transaction_id' => $txnId,
            'journal_line_id' => $creditLine->id,
            'matched_amount' => '10000.00',
        ])->assertStatus(422);

        // Partial match 4,000 -> partially_matched, remaining_amount = 6,000
        $m1 = $this->withToken($this->adminToken)->postJson('/api/v1/bank-matches', [
            'bank_transaction_id' => $txnId,
            'journal_line_id' => $debitLine->id,
            'matched_amount' => '4000.00',
        ])->assertStatus(201)->json('data');

        $txns1 = $this->withToken($this->adminToken)->getJson('/api/v1/bank-transactions')->assertOk()->json('data');
        $row1 = collect($txns1)->firstWhere('id', $txnId);
        $this->assertEquals('partially_matched', $row1['match_status']);
        $this->assertEquals('6000.00', $row1['remaining_amount']);

        // Complete remaining 6,000 -> matched, remaining_amount = 0.00
        $this->withToken($this->adminToken)->postJson('/api/v1/bank-matches', [
            'bank_transaction_id' => $txnId,
            'journal_line_id' => $debitLine->id,
            'matched_amount' => '6000.00',
        ])->assertStatus(201);

        $txns2 = $this->withToken($this->adminToken)->getJson('/api/v1/bank-transactions')->assertOk()->json('data');
        $row2 = collect($txns2)->firstWhere('id', $txnId);
        $this->assertEquals('matched', $row2['match_status']);
        $this->assertEquals('0.00', $row2['remaining_amount']);

        // Unmatch one entry -> reverts to partially_matched
        $this->withToken($this->adminToken)->postJson("/api/v1/bank-matches/{$m1['id']}/unmatch")->assertOk();
        $txns3 = $this->withToken($this->adminToken)->getJson('/api/v1/bank-transactions')->assertOk()->json('data');
        $row3 = collect($txns3)->firstWhere('id', $txnId);
        $this->assertEquals('partially_matched', $row3['match_status']);
        $this->assertEquals('4000.00', $row3['remaining_amount']);
    }

    public function test_bank_statement_reimport_dedup_wrong_account_and_overmatch_prevention(): void
    {
        $bankGl1 = \App\Models\Account::resolveCode($this->companyId, '1200');
        $otherGl = \App\Models\Account::where('company_id', $this->companyId)->where('id', '!=', $bankGl1->id)->firstOrFail();

        $ba1 = \App\Models\BankAccount::create([
            'company_id' => $this->companyId,
            'account_id' => $bankGl1->id,
            'bank_name' => 'HDFC Primary QA',
            'account_name' => 'JUST Tours Primary',
            'account_number' => '998877665501',
            'account_number_last4' => '5501',
            'ifsc' => 'HDFC0000101',
            'opening_balance' => '0.00',
            'status' => 'active',
        ]);
        $baWrong = \App\Models\BankAccount::create([
            'company_id' => $this->companyId,
            'account_id' => $otherGl->id,
            'bank_name' => 'Wrong Bank Account QA',
            'account_name' => 'Wrong GL Account',
            'account_number' => '998877665502',
            'account_number_last4' => '5502',
            'ifsc' => 'ICIC0000102',
            'opening_balance' => '0.00',
            'status' => 'active',
        ]);

        $cust = Customer::create([
            'company_id' => $this->companyId,
            'customer_code' => 'CUST-BR-84K',
            'name' => 'Bank Recon 84K Guest',
            'mobile' => '9876500840',
            'status' => 'active',
        ]);
        $rc = $this->withToken($this->adminToken)->postJson('/api/v1/receipts', [
            'receipt_date' => now('Asia/Kolkata')->toDateString(),
            'party_type' => 'customer',
            'party_id' => $cust->id,
            'amount' => '84000.00',
            'mode' => 'bank_transfer',
            'bank_account_id' => $ba1->id,
            'gateway_ref' => 'UTR-84K-DUP',
        ])->assertStatus(201)->json('data');

        $je = \App\Models\JournalEntry::with('lines')->findOrFail($rc['journal_entry_id']);
        $debitLine = $je->lines->first(fn ($l) => (float) $l->debit > 0 && $l->account_id === $bankGl1->id);
        $this->assertNotNull($debitLine);

        $today = now('Asia/Kolkata')->toDateString();
        $csvSame = "{$today},NEFT 84K Receipt,84000.00,credit,UTR-84K-DUP";

        // 1. First import creates 1 row
        $imp1 = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba1->id,
            'csv' => $csvSame,
        ])->assertStatus(201);
        $this->assertCount(1, $imp1->json('data'));
        $txn1Id = $imp1->json('data.0.id');

        // 2. Re-importing same CSV skips duplicate (0 new rows, skipped_duplicates = 1)
        $imp2 = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba1->id,
            'csv' => $csvSame,
        ])->assertStatus(200);
        $this->assertCount(0, $imp2->json('data'));
        $this->assertEquals(1, $imp2->json('meta.skipped_duplicates'));

        // 3. Genuine 2nd transaction on same date & amount with different bank_ref is NOT merged
        $imp3 = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba1->id,
            'csv' => "{$today},NEFT 84K Second Genuine,84000.00,credit,UTR-84K-GENUINE-2",
        ])->assertStatus(201);
        $this->assertCount(1, $imp3->json('data'));
        $txn2Id = $imp3->json('data.0.id');

        // 4. Wrong bank account mismatch is rejected (422)
        $impWrong = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $baWrong->id,
            'csv' => "{$today},Wrong Bank Line,84000.00,credit,UTR-WRONG-BA",
        ])->assertStatus(201)->json('data.0.id');
        $this->withToken($this->adminToken)->postJson('/api/v1/bank-matches', [
            'bank_transaction_id' => $impWrong,
            'journal_line_id' => $debitLine->id,
            'matched_amount' => '84000.00',
        ])->assertStatus(422);

        // 5. Match 84,000 against GL line -> succeeds; matching 2nd 84,000 row against same GL line is rejected (422)
        $this->withToken($this->adminToken)->postJson('/api/v1/bank-matches', [
            'bank_transaction_id' => $txn1Id,
            'journal_line_id' => $debitLine->id,
            'matched_amount' => '84000.00',
        ])->assertStatus(201);

        $this->withToken($this->adminToken)->postJson('/api/v1/bank-matches', [
            'bank_transaction_id' => $txn2Id,
            'journal_line_id' => $debitLine->id,
            'matched_amount' => '84000.00',
        ])->assertStatus(422);

        $totalMatchedOnGl = \App\Models\BankMatch::where('journal_line_id', $debitLine->id)->sum('matched_amount');
        $this->assertEquals('84000.00', number_format((float) $totalMatchedOnGl, 2, '.', ''));
    }

    public function test_bank_statement_import_rejects_bad_amount_and_blank_date_without_inventing_dates_and_retries_cleanly(): void
    {
        $bankGl = \App\Models\Account::resolveCode($this->companyId, '1200');
        $ba = \App\Models\BankAccount::create([
            'company_id' => $this->companyId,
            'account_id' => $bankGl->id,
            'bank_name' => 'HDFC Import Validation QA',
            'account_name' => 'JUST Tours Validation',
            'account_number' => '998877665599',
            'account_number_last4' => '5599',
            'ifsc' => 'HDFC0000199',
            'opening_balance' => '0.00',
            'status' => 'active',
        ]);

        $badCsv = implode("\n", [
            'txn_date,narration,amount,direction,bank_ref',
            '2026-12-20,A,10,credit,QA1',
            '2026-12-20,B,BAD,credit,QA2',
            ',C,22,credit,QA3',
            'invalid,D,1,debit,QA4',
        ]);

        // 1. Invalid CSV must return 422 with row-level errors for both row 2 (BAD amount) and row 3 (blank date), and insert 0 rows
        $res = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba->id,
            'csv' => $badCsv,
        ])->assertStatus(422);

        $csvErrors = $res->json('field_errors.csv') ?? [];
        $joined = implode(' | ', $csvErrors);
        $this->assertStringContainsString('Row 2', $joined);
        $this->assertStringContainsString('Row 3', $joined);
        $this->assertStringContainsString('Row 4', $joined);
        $this->assertEquals(0, \App\Models\BankTransaction::where('bank_account_id', $ba->id)->count());

        // 2. Structured rows payload must also reject blank date and non-numeric amount with 422
        $rowsRes = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba->id,
            'rows' => [
                ['txn_date' => '2026-12-20', 'narration' => 'A', 'amount' => '10', 'direction' => 'credit', 'bank_ref' => 'QA1'],
                ['txn_date' => '2026-12-20', 'narration' => 'B', 'amount' => 'BAD', 'direction' => 'credit', 'bank_ref' => 'QA2'],
                ['txn_date' => '', 'narration' => 'C', 'amount' => '22', 'direction' => 'credit', 'bank_ref' => 'QA3'],
            ],
        ])->assertStatus(422);
        $rowsJoined = implode(' | ', $rowsRes->json('field_errors.rows') ?? []);
        $this->assertStringContainsString('Row 2', $rowsJoined);
        $this->assertStringContainsString('Row 3', $rowsJoined);
        $this->assertEquals(0, \App\Models\BankTransaction::where('bank_account_id', $ba->id)->count());

        // 3. Corrected CSV retry imports all 3 rows cleanly with exact dates and total = 47.00
        $validCsv = "\xEF\xBB\xBF" . implode("\n", [
            'txn_date,narration,amount,direction,bank_ref',
            "2026-12-20,\"First line,\nsecond line\",10,credit,QA1",
            '2026-12-20,B,15,credit,QA2',
            '2026-12-21,C,22,credit,QA3',
        ]);

        $okRes = $this->withToken($this->adminToken)->postJson('/api/v1/bank-transactions/import', [
            'bank_account_id' => $ba->id,
            'csv' => $validCsv,
        ])->assertStatus(201);

        $this->assertEquals(3, $okRes->json('meta.imported_count'));
        $this->assertEquals(0, $okRes->json('meta.skipped_duplicates'));

        $txns = \App\Models\BankTransaction::where('bank_account_id', $ba->id)->orderBy('bank_ref')->get();
        $this->assertCount(3, $txns);
        $this->assertSame("First line,\nsecond line", $txns->firstWhere('bank_ref', 'QA1')->narration);
        $this->assertEquals('47.00', number_format((float) $txns->sum('amount'), 2, '.', ''));
        $this->assertEquals('2026-12-21', $txns->firstWhere('bank_ref', 'QA3')->txn_date->toDateString());
    }
}
