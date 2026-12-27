<?php

namespace Tests\Feature;

use App\Models\Company;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\JournalEntry;
use App\Models\TaxCode;
use App\Models\Vendor;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use LogicException;
use Tests\TestCase;

class Step11GstInvoicingGateTest extends TestCase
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

    public function test_tc_019_sales_invoice_intra_inter_state_post_and_journal_matches_gst_register(): void
    {
        $company = Company::active();
        $companyState = $company->state_code ?? '27';
        $interState = $companyState === '27' ? '07' : '27';

        $customer = Customer::create([
            'company_id' => $company->id,
            'customer_code' => 'CUST-GST-01',
            'name' => 'Aarav Sharma',
            'mobile' => '9876543210',
            'email' => 'aarav@example.com',
            'status' => 'active',
        ]);

        $taxCode = TaxCode::where('code', 'GST-TOUR-5')->firstOrFail();

        // Intra-state invoice -> CGST + SGST
        $intraRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'inv-intra-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_type' => 'tax_invoice',
                'invoice_date' => '2026-06-15',
                'customer_id' => $customer->id,
                'place_of_supply' => $companyState,
                'items' => [
                    [
                        'description' => 'Kerala Package',
                        'qty' => 1,
                        'rate' => 10000.00,
                        'tax_code_id' => $taxCode->id,
                    ],
                ],
            ]);
        $intraRes->assertStatus(201);
        $intraId = $intraRes->json('data.id');
        $this->assertEquals('250.00', $intraRes->json('data.items.0.cgst'));
        $this->assertEquals('250.00', $intraRes->json('data.items.0.sgst'));
        $this->assertEquals('0.00', $intraRes->json('data.items.0.igst'));
        $this->assertEquals('10500.00', $intraRes->json('data.grand_total'));

        // Validate & Post intra-state invoice
        $this->withToken($this->token)->postJson("/api/v1/invoices/{$intraId}/validate")
            ->assertOk()
            ->assertJsonPath('data.valid', true);

        $postIntra = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'post-intra-1'])
            ->postJson("/api/v1/invoices/{$intraId}/post");
        $postIntra->assertOk()
            ->assertJsonPath('data.status', 'posted');
        $this->assertNotNull($postIntra->json('data.invoice_no'));

        // Inter-state invoice -> IGST only
        $interRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'inv-inter-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_type' => 'tax_invoice',
                'invoice_date' => '2026-06-16',
                'customer_id' => $customer->id,
                'place_of_supply' => $interState,
                'items' => [
                    [
                        'description' => 'Ladakh Package',
                        'qty' => 2,
                        'rate' => 10000.00,
                        'tax_code_id' => $taxCode->id,
                    ],
                ],
            ]);
        $interRes->assertStatus(201);
        $interId = $interRes->json('data.id');
        $this->assertEquals('0.00', $interRes->json('data.items.0.cgst'));
        $this->assertEquals('0.00', $interRes->json('data.items.0.sgst'));
        $this->assertEquals('1000.00', $interRes->json('data.items.0.igst'));

        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'post-inter-1'])
            ->postJson("/api/v1/invoices/{$interId}/post")
            ->assertOk();

        // Posted invoice is immutable (cannot be deleted)
        $postedInv = Invoice::findOrFail($intraId);
        $this->expectException(LogicException::class);
        $postedInv->delete();
    }

    public function test_tc_023_expired_tax_code_is_rejected(): void
    {
        $company = Company::active();
        $customer = Customer::create([
            'company_id' => $company->id,
            'customer_code' => 'CUST-GST-02',
            'name' => 'Meera Nair',
            'mobile' => '9876543211',
            'email' => 'meera@example.com',
            'status' => 'active',
        ]);

        $expiredTc = TaxCode::create([
            'company_id' => $company->id,
            'code' => 'OLD-TOUR-5',
            'sac' => '998552',
            'rate' => '5.00',
            'component_rule' => 'split_50_50',
            'supply_category' => 'tour_operator',
            'effective_from' => '2024-04-01',
            'effective_to' => '2025-03-31',
            'ca_approved' => true,
            'is_active' => true,
        ]);

        $res = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'inv-exp-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_date' => '2026-06-15',
                'customer_id' => $customer->id,
                'place_of_supply' => $company->state_code ?? '27',
                'items' => [
                    [
                        'description' => 'Expired Tax Test',
                        'qty' => 1,
                        'rate' => 5000.00,
                        'tax_code_id' => $expiredTc->id,
                    ],
                ],
            ]);

        $res->assertStatus(422);
    }

    public function test_tc_024_tc_025_x_19_purchase_invoice_itc_review_duplicate_reject_and_gst_registers(): void
    {
        $company = Company::active();
        $companyState = $company->state_code ?? '27';

        $customer = Customer::create([
            'company_id' => $company->id,
            'customer_code' => 'CUST-GST-03',
            'name' => 'Rohan Verma',
            'mobile' => '9876543212',
            'email' => 'rohan@example.com',
            'status' => 'active',
        ]);

        $vendor = Vendor::create([
            'company_id' => $company->id,
            'vendor_code' => 'VEND-GST-01',
            'name' => 'Taj Partner Hotel',
            'category' => 'hotel',
            'contact' => 'Manager',
            'mobile' => '9811112222',
            'email' => 'hotel@example.com',
            'gstin' => '27AABCT1234A1Z5',
            'status' => 'active',
        ]);

        $taxSvc18 = TaxCode::where('code', 'GST-SVC-18')->firstOrFail();

        // Create & post sales invoice (Output GST = 1800.00)
        $invRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'inv-reg-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_date' => '2026-07-01',
                'customer_id' => $customer->id,
                'place_of_supply' => $companyState,
                'items' => [
                    ['description' => 'Hotel Booking Service', 'qty' => 1, 'rate' => 10000.00, 'tax_code_id' => $taxSvc18->id],
                ],
            ]);
        $invId = $invRes->json('data.id');
        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'post-reg-1'])
            ->postJson("/api/v1/invoices/{$invId}/post")
            ->assertOk();

        // Create Purchase Invoice -> BR-014 starts as pending even though vendor has GSTIN
        $piRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'pi-1'])
            ->postJson('/api/v1/purchase-invoices', [
                'vendor_id' => $vendor->id,
                'supplier_invoice_no' => 'SUPP-2026-001',
                'invoice_date' => '2026-07-02',
                'place_of_supply' => $companyState,
                'items' => [
                    ['description' => 'Room Nights', 'taxable_value' => 5000.00, 'tax_code_id' => $taxSvc18->id],
                ],
            ]);
        $piRes->assertStatus(201)->assertJsonPath('data.itc_status', 'pending');
        $piId = $piRes->json('data.id');

        // X-19: Duplicate supplier_invoice_no for same vendor rejected (422)
        $dupRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'pi-dup'])
            ->postJson('/api/v1/purchase-invoices', [
                'vendor_id' => $vendor->id,
                'supplier_invoice_no' => 'SUPP-2026-001',
                'invoice_date' => '2026-07-03',
                'place_of_supply' => $companyState,
                'items' => [
                    ['description' => 'Duplicate Bill', 'taxable_value' => 5000.00, 'tax_code_id' => $taxSvc18->id],
                ],
            ]);
        $dupRes->assertStatus(422);

        // Mark ITC Eligible & Post Purchase Invoice (Input ITC = 900.00)
        $this->withToken($this->token)->postJson("/api/v1/purchase-invoices/{$piId}/itc-review", [
            'itc_status' => 'eligible',
        ])->assertOk()->assertJsonPath('data.itc_status', 'eligible');

        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'pi-post-1'])
            ->postJson("/api/v1/purchase-invoices/{$piId}/post")
            ->assertOk()
            ->assertJsonPath('data.status', 'posted');

        // TC-025: GST Register / GSTR-3B / GSTR-1 & Journal alignment
        $regRes = $this->withToken($this->token)->getJson('/api/v1/reports/gst-register');
        $regRes->assertOk()
            ->assertJsonPath('data.output_tax_total', '1800.00')
            ->assertJsonPath('data.eligible_itc_total', '900.00')
            ->assertJsonPath('data.net_gst_payable', '900.00');

        $this->withToken($this->token)->getJson('/api/v1/reports/gstr1-working')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Verify posted invoice journal GST credit lines == GST register output_tax_total
        $je = JournalEntry::where('source_type', 'invoice')->where('source_id', $invId)->with('lines.account')->firstOrFail();
        $jeGstCredits = '0.00';
        foreach ($je->lines as $line) {
            if (in_array($line->account->account_code, ['2300', '2310', '2320'], true)) {
                $jeGstCredits = bcadd($jeGstCredits, (string) $line->credit, 2);
            }
        }
        $this->assertEquals($regRes->json('data.output_tax_total'), $jeGstCredits);
    }

    public function test_non_gst_sales_and_purchase_invoices_post_cleanly_without_gst_register_entries(): void
    {
        $company = Company::active();
        $companyState = $company->state_code ?? '27';

        $customer = Customer::create([
            'company_id' => $company->id,
            'customer_code' => 'CUST-NONGST-01',
            'name' => 'Rohan Verma',
            'mobile' => '9876500001',
            'status' => 'active',
        ]);

        $vendor = Vendor::create([
            'company_id' => $company->id,
            'vendor_code' => 'VND-NONGST-01',
            'name' => 'Local Cab Supplier',
            'category' => 'transport',
            'contact' => 'Owner',
            'mobile' => '9811113333',
            'status' => 'active',
        ]);

        // Non-GST Sales Invoice (no tax_code_id required)
        $invRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'inv-nongst-1'])
            ->postJson('/api/v1/invoices', [
                'invoice_type' => 'non_gst',
                'invoice_date' => '2026-08-01',
                'customer_id' => $customer->id,
                'place_of_supply' => $companyState,
                'items' => [
                    [
                        'description' => 'Manali Local Transfer & Stay',
                        'qty' => 1,
                        'rate' => 15000.00,
                    ],
                ],
            ]);
        $invRes->assertStatus(201)
            ->assertJsonPath('data.invoice_type', 'non_gst')
            ->assertJsonPath('data.taxable_total', '15000.00')
            ->assertJsonPath('data.tax_total', '0.00')
            ->assertJsonPath('data.grand_total', '15000.00');

        $invId = $invRes->json('data.id');

        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'post-nongst-1'])
            ->postJson("/api/v1/invoices/{$invId}/post")
            ->assertOk()
            ->assertJsonPath('data.status', 'posted');

        // Non-GST Purchase Bill
        $piRes = $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'pi-nongst-1'])
            ->postJson('/api/v1/purchase-invoices', [
                'vendor_id' => $vendor->id,
                'supplier_invoice_no' => 'CAB-NONGST-001',
                'invoice_date' => '2026-08-01',
                'place_of_supply' => $companyState,
                'is_non_gst' => true,
                'items' => [
                    [
                        'description' => 'Cab Hire',
                        'taxable_value' => 8000.00,
                    ],
                ],
            ]);
        $piRes->assertStatus(201)
            ->assertJsonPath('data.itc_status', 'ineligible')
            ->assertJsonPath('data.tax_total', '0.00')
            ->assertJsonPath('data.grand_total', '8000.00');

        $piId = $piRes->json('data.id');

        $this->withToken($this->token)->withHeaders(['Idempotency-Key' => 'pi-post-nongst-1'])
            ->postJson("/api/v1/purchase-invoices/{$piId}/post")
            ->assertOk()
            ->assertJsonPath('data.status', 'posted');

        // Neither Non-GST sales nor Non-GST purchase should appear in GST Register or GSTR-1
        $regRes = $this->withToken($this->token)->getJson('/api/v1/reports/gst-register');
        $regRes->assertOk()
            ->assertJsonPath('data.output_tax_total', '0.00')
            ->assertJsonPath('data.eligible_itc_total', '0.00')
            ->assertJsonCount(0, 'data.transactions');

        $this->withToken($this->token)->getJson('/api/v1/reports/gstr1-working')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }
}
