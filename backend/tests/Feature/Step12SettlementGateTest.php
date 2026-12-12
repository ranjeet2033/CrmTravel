<?php

namespace Tests\Feature;

use App\Models\Account;
use App\Models\Agent;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\JournalLine;
use App\Models\Receipt;
use App\Models\Refund;
use App\Models\Role;
use App\Models\TaxCode;
use App\Models\User;
use App\Models\Vendor;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class Step12SettlementGateTest extends TestCase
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

    public function test_tc_022_x_20_x_21_receipt_idempotency_allocation_and_subledger_gl_match(): void
    {
        $companyId = \App\Models\Company::active()->id;
        $customer = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-S12-01',
            'name' => 'Vikram Patel',
            'mobile' => '9876543299',
            'email' => 'vikram@example.com',
            'status' => 'active',
        ]);

        $taxCode = TaxCode::where('code', 'GST-TOUR-5')->firstOrFail();

        // Create & post invoice for 10,500.00
        $invRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 's12-inv-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_date' => '2026-08-01',
                'customer_id' => $customer->id,
                'place_of_supply' => '27',
                'items' => [
                    ['description' => 'Goa Holiday', 'qty' => 1, 'rate' => 10000.00, 'tax_code_id' => $taxCode->id],
                ],
            ]);
        $invId = $invRes->json('data.id');
        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 's12-post-1'])
            ->postJson("/api/v1/invoices/{$invId}/post")
            ->assertOk();

        // X-20: Duplicate Idempotency-Key creates only ONE receipt
        $rcPayload = [
            'receipt_date' => '2026-08-02',
            'party_type' => 'customer',
            'party_id' => $customer->id,
            'amount' => 6000.00,
            'mode' => 'upi',
            'is_advance' => false,
            'allocations' => [
                ['invoice_id' => $invId, 'amount' => 6000.00],
            ],
        ];
        $r1 = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'idem-rc-1'])
            ->postJson('/api/v1/receipts', $rcPayload);
        $r1->assertStatus(201);

        $r2 = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'idem-rc-1'])
            ->postJson('/api/v1/receipts', $rcPayload);
        $r2->assertStatus(201);
        $this->assertEquals(1, Receipt::count());

        // Over-allocation blocked (BR-008)
        $r3 = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'idem-rc-over'])
            ->postJson('/api/v1/receipts', [
                'receipt_date' => '2026-08-03',
                'party_type' => 'customer',
                'party_id' => $customer->id,
                'amount' => 5000.00,
                'mode' => 'bank_transfer',
                'allocations' => [
                    ['invoice_id' => $invId, 'amount' => 5000.00], // open balance is 4500.00
                ],
            ]);
        $r3->assertStatus(422);

        // X-21: Customer sub-ledger closing balance == GL AR Control Account (1300) balance
        $custLedger = $this->withToken($this->token)->getJson("/api/v1/customers/{$customer->id}/ledger");
        $custLedger->assertOk()->assertJsonPath('data.closing_balance', '4500.00');

        $arAcc = Account::where('account_code', '1300')->firstOrFail();
        $arDebit = number_format((float) JournalLine::where('account_id', $arAcc->id)->sum('debit'), 2, '.', '');
        $arCredit = number_format((float) JournalLine::where('account_id', $arAcc->id)->sum('credit'), 2, '.', '');
        $glArBalance = bcsub($arDebit, $arCredit, 2);
        $this->assertEquals($custLedger->json('data.closing_balance'), $glArBalance);

        // Vendor payment without payable or approved advance rejected
        $vendor = Vendor::create([
            'company_id' => $companyId,
            'vendor_code' => 'VEND-S12-01',
            'name' => 'SpiceJet Charter',
            'category' => 'transport',
            'contact' => 'Ops',
            'mobile' => '9800001111',
            'email' => 'ops@example.com',
            'status' => 'active',
        ]);
        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'pm-fail-1'])
            ->postJson('/api/v1/payments', [
                'payment_date' => '2026-08-04',
                'vendor_id' => $vendor->id,
                'amount' => 1000.00,
                'mode' => 'bank_transfer',
            ])->assertStatus(422);

        // Receivables ageing shows 4500.00 open
        $this->withToken($this->token)->getJson('/api/v1/reports/receivables-ageing')
            ->assertOk()
            ->assertJsonPath('data.0.open_balance', '4500.00');
    }

    public function test_tc_015_full_cancel_booking_with_posted_invoice_and_refund_maker_checker(): void
    {
        $companyId = \App\Models\Company::active()->id;
        $customer = Customer::create([
            'company_id' => $companyId,
            'customer_code' => 'CUST-S12-02',
            'name' => 'Neha Kapoor',
            'mobile' => '9876543288',
            'email' => 'neha@example.com',
            'status' => 'active',
        ]);

        $booking = Booking::create([
            'company_id' => $companyId,
            'booking_no' => 'JT/BK/26-27/9001',
            'booking_type' => 'b2c',
            'customer_id' => $customer->id,
            'booking_date' => '2026-08-01',
            'travel_start' => '2026-09-10',
            'travel_end' => '2026-09-15',
            'selling_value' => '10000.00',
            'discount' => '0.00',
            'tax' => '500.00',
            'total' => '10500.00',
            'advance_required' => '5000.00',
            'advance_received' => '8000.00',
            'balance' => '2500.00',
            'financial_status' => 'partially_paid',
            'operations_status' => 'confirmed',
            'version' => 1,
        ]);

        $taxCode = TaxCode::where('code', 'GST-TOUR-5')->firstOrFail();
        $invRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 's12-cn-inv'])
            ->postJson('/api/v1/invoices', [
                'invoice_date' => '2026-08-01',
                'customer_id' => $customer->id,
                'booking_id' => $booking->id,
                'place_of_supply' => '27',
                'items' => [
                    ['description' => 'Booking Package', 'qty' => 1, 'rate' => 10000.00, 'tax_code_id' => $taxCode->id],
                ],
            ]);
        $invId = $invRes->json('data.id');
        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 's12-cn-post'])
            ->postJson("/api/v1/invoices/{$invId}/post")
            ->assertOk();

        // Cancel without issue_credit_note fails (422)
        $this->withToken($this->token)->postJson("/api/v1/bookings/{$booking->id}/cancel", [
            'reason' => 'Customer cancelled',
            'charges' => 2000.00,
        ])->assertStatus(422);

        // Cancel with issue_credit_note succeeds, creates Credit Note + Pending Refund (6000.00)
        $this->withToken($this->token)->postJson("/api/v1/bookings/{$booking->id}/cancel", [
            'reason' => 'Customer cancelled',
            'charges' => 2000.00,
            'issue_credit_note' => true,
        ])->assertOk()->assertJsonPath('data.operations_status', 'cancelled');

        $refund = Refund::where('booking_id', $booking->id)->firstOrFail();
        $this->assertEquals('6000.00', $refund->amount);
        $this->assertEquals('pending', $refund->status);

        // Maker cannot approve own refund (403)
        $this->withToken($this->token)->postJson("/api/v1/refunds/{$refund->id}/approve")
            ->assertStatus(403);

        // Second Accounts Manager approves refund
        $acctMgr = User::create([
            'company_id' => $companyId,
            'name' => 'Accounts Checker',
            'email' => 'checker@justtours.in',
            'mobile' => '9999988888',
            'password_hash' => Hash::make('Pass@2026!'),
            'status' => 'active',
        ]);
        $acctRole = Role::where('slug', 'accounts_manager')->firstOrFail();
        $acctMgr->roles()->attach($acctRole->id);
        $checkerToken = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'checker@justtours.in',
            'password' => 'Pass@2026!',
        ])->json('data.access_token');

        $this->withToken($checkerToken)->postJson("/api/v1/refunds/{$refund->id}/approve")
            ->assertOk()
            ->assertJsonPath('data.status', 'approved');
        $this->assertEquals('refunded', $booking->fresh()->financial_status);
    }

    public function test_x_22_agent_credit_limit_breach_blocks_confirmation_without_override(): void
    {
        $companyId = \App\Models\Company::active()->id;
        $agent = Agent::create([
            'company_id' => $companyId,
            'agent_code' => 'AGT-CR-01',
            'legal_name' => 'Skyline Travels LLP',
            'trading_name' => 'Skyline Travels',
            'contact_name' => 'Raj',
            'mobile' => '9876500001',
            'email' => 'skyline@example.com',
            'credit_limit' => '10000.00',
            'credit_days' => 15,
            'kyc_status' => 'verified',
            'status' => 'active',
        ]);

        $booking = Booking::create([
            'company_id' => $companyId,
            'booking_no' => 'JT/BK/26-27/9002',
            'booking_type' => 'b2b',
            'agent_id' => $agent->id,
            'booking_date' => '2026-08-05',
            'travel_start' => '2026-09-20',
            'travel_end' => '2026-09-25',
            'selling_value' => '15000.00',
            'discount' => '0.00',
            'tax' => '0.00',
            'total' => '15000.00',
            'advance_required' => '0.00', // advance_received >= advance_required, but exceeds credit_limit!
            'advance_received' => '0.00',
            'balance' => '15000.00',
            'financial_status' => 'awaiting_advance',
            'operations_status' => 'pending',
            'version' => 1,
        ]);

        // Blocked by credit limit breach (15,000 > 10,000)
        $this->withToken($this->token)->postJson("/api/v1/bookings/{$booking->id}/confirm")
            ->assertStatus(422);

        // Authorised credit override allows confirmation
        $this->withToken($this->token)->postJson("/api/v1/bookings/{$booking->id}/approve-credit")
            ->assertOk();
        $this->withToken($this->token)->postJson("/api/v1/bookings/{$booking->id}/confirm")
            ->assertOk()
            ->assertJsonPath('data.operations_status', 'confirmed');
    }
}
