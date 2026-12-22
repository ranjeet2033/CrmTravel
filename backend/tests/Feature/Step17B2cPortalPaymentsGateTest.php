<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Company;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Receipt;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Step17B2cPortalPaymentsGateTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
        $this->seed(AccountingSeeder::class);
    }

    public function test_tc_006_tc_020_tc_021_x_32_x_33_and_full_b2c_workflow(): void
    {
        $companyId = Company::active()->id;

        // 1. Register Customer A & Customer B (PORTAL-B2C-001)
        $regA = $this->postJson('/api/v1/portal/customer/register', [
            'name' => 'Ananya Roy',
            'email' => 'ananya@example.com',
            'mobile' => '9820000001',
            'password' => 'Pass@2026!',
        ])->assertStatus(201);
        $tokenA = $regA->json('data.access_token');
        $custAId = $regA->json('data.customer_id');

        $regB = $this->postJson('/api/v1/portal/customer/register', [
            'name' => 'Kabir Sen',
            'email' => 'kabir@example.com',
            'mobile' => '9820000002',
            'password' => 'Pass@2026!',
        ])->assertStatus(201);
        $tokenB = $regB->json('data.access_token');

        // 2. Customer A submits enquiry (PORTAL-B2C-002); Customer B isolated (TC-006)
        $enqA = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/enquiries', [
            'adults' => 2,
            'special_requirements' => 'Andaman Honeymoon',
        ])->assertStatus(201);
        $this->withToken($tokenB)->getJson('/api/v1/portal/customer/enquiries')->assertOk()->assertJsonCount(0, 'data');

        // 3. Staff creates quotation for Customer A -> Customer A accepts & books
        $quote = Quotation::create([
            'company_id' => $companyId,
            'quotation_no' => 'QT-B2C-001',
            'revision_no' => 1,
            'lead_id' => $enqA->json('data.id'),
            'customer_id' => $custAId,
            'issue_date' => now('Asia/Kolkata')->toDateString(),
            'valid_until' => now('Asia/Kolkata')->addDays(7)->toDateString(),
            'status' => 'sent',
            'subtotal' => '20000.00',
            'discount_total' => '0.00',
            'taxable_total' => '20000.00',
            'tax_total' => '1000.00',
            'grand_total' => '21000.00',
            'prepared_by' => \App\Models\User::first()->id,
        ]);
        QuotationItem::create([
            'quotation_id' => $quote->id,
            'service_type' => 'hotel',
            'description' => 'Havelock Resort',
            'qty' => '1',
            'unit_rate' => '20000.00',
            'discount' => '0.00',
            'taxable_value' => '20000.00',
            'tax_amount' => '1000.00',
            'total' => '21000.00',
            'cost_snapshot' => '15000.00',
        ]);

        // Customer B cannot accept Customer A's quotation
        $this->withToken($tokenB)->postJson("/api/v1/portal/customer/quotations/{$quote->id}/accept")->assertStatus(403);

        $this->withToken($tokenA)->postJson("/api/v1/portal/customer/quotations/{$quote->id}/accept")
            ->assertOk()->assertJsonPath('data.status', 'accepted');
        $bkRes = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/bookings', [
            'quotation_id' => $quote->id,
        ])->assertStatus(201);
        $bookingId = $bkRes->json('data.id');

        // 4. X-33: Payment session initiation / polling does NOT mark paid without verified webhook
        $sessRes = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $bookingId,
            'amount' => 21000.00,
        ])->assertStatus(201)->assertJsonPath('data.status', 'initiated');
        $orderRef = $sessRes->json('data.order_ref');

        $this->withToken($tokenA)->getJson('/api/v1/portal/customer/payments')
            ->assertOk()
            ->assertJsonPath('data.sessions.0.status', 'initiated')
            ->assertJsonCount(0, 'data.receipts');

        $secret = (string) env('WEBHOOK_SECRET', 'justtours-webhook-secret');

        // 5. X-32: Tampered amount or currency rejected (422)
        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef,
            'provider_ref' => 'PAY-TAMP-1',
            'amount' => 100.00, // tampered!
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertStatus(422);

        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef,
            'provider_ref' => 'PAY-TAMP-2',
            'amount' => 21000.00,
            'currency' => 'USD', // tampered currency!
            'status' => 'successful',
        ])->assertStatus(422);

        // 6. TC-021: Failed payment creates NO receipt
        $failSess = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $bookingId,
            'amount' => 5000.00,
        ])->json('data.order_ref');

        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $failSess,
            'provider_ref' => 'PAY-FAIL-1',
            'amount' => 5000.00,
            'currency' => 'INR',
            'status' => 'failed',
        ])->assertOk()->assertJsonPath('data.session_status', 'failed');
        $this->assertEquals(0, Receipt::count());

        // 6b. Customer cancels an initiated payment session while balance is open; Customer B cannot cancel
        $cancelSess = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $bookingId,
            'amount' => 1500.00,
        ])->assertStatus(201)->json('data.id');
        $this->withToken($tokenB)->postJson("/api/v1/portal/customer/payments/sessions/{$cancelSess}/cancel")->assertStatus(403);
        $this->withToken($tokenA)->postJson("/api/v1/portal/customer/payments/sessions/{$cancelSess}/cancel")
            ->assertOk()->assertJsonPath('data.status', 'cancelled');

        // 6c. Test-mode checkout simulator (non-prod): Customer B blocked, Customer A fail -> 0 receipts
        $simFailSess = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $bookingId,
            'amount' => 1500.00,
        ])->assertStatus(201)->json('data.id');
        $this->withToken($tokenB)->postJson("/api/v1/portal/customer/payments/sessions/{$simFailSess}/simulate-test", [
            'status' => 'successful',
        ])->assertStatus(403);
        $this->withToken($tokenA)->postJson("/api/v1/portal/customer/payments/sessions/{$simFailSess}/simulate-test", [
            'status' => 'failed',
        ])->assertOk()->assertJsonPath('data.webhook_result.session_status', 'failed');
        $this->assertEquals(0, Receipt::count());

        // Over-balance payment session rejected (422)
        $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $bookingId,
            'amount' => 25000.00,
        ])->assertStatus(422)->assertJsonStructure(['field_errors' => ['amount']]);

        // 7. TC-020: Verified success webhook creates Receipt & updates booking; duplicate ignored
        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef,
            'provider_ref' => 'PAY-OK-1',
            'amount' => 21000.00,
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertOk()->assertJsonPath('data.session_status', 'successful');

        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef,
            'provider_ref' => 'PAY-OK-1',
            'amount' => 21000.00,
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertOk()->assertJsonPath('data.duplicate', true);

        $this->assertEquals(1, Receipt::count());
        $this->assertEquals('fully_paid', Booking::findOrFail($bookingId)->financial_status);

        // 8. Amendment request, Support ticket, Feedback
        $this->withToken($tokenA)->postJson("/api/v1/portal/customer/bookings/{$bookingId}/amendment-request", [
            'reason' => 'Add 1 extra night',
        ])->assertStatus(201);
        $this->withToken($tokenA)->getJson('/api/v1/portal/customer/bookings')
            ->assertOk()
            ->assertJsonPath('data.0.amendments.0.reason', 'Add 1 extra night');

        $this->withToken($tokenA)->postJson('/api/v1/portal/customer/feedback', [
            'booking_id' => $bookingId,
            'rating' => 5,
            'comment' => 'Smooth booking!',
        ])->assertStatus(201);

        // 9. Traveller 120-char save, 121-char 422 validation, idempotent retry, and zero-balance payment guard
        $valid120 = str_repeat('A', 120);
        $trav1 = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/travellers', [
            'full_name' => $valid120,
            'nationality' => 'Indian',
        ], ['Idempotency-Key' => 'trav-120-1'])->assertStatus(201)->assertJsonPath('data.full_name', $valid120);

        // Retrying with same Idempotency-Key returns same traveller without duplicate
        $trav2 = $this->withToken($tokenA)->postJson('/api/v1/portal/customer/travellers', [
            'full_name' => $valid120,
            'nationality' => 'Indian',
        ], ['Idempotency-Key' => 'trav-120-1'])->assertStatus(201);
        $this->assertEquals($trav1->json('data.id'), $trav2->json('data.id'));

        $this->withToken($tokenA)->postJson('/api/v1/portal/customer/travellers', [
            'full_name' => str_repeat('B', 121),
            'nationality' => 'Indian',
        ])->assertStatus(422)->assertJsonStructure(['field_errors' => ['full_name']]);

        // Staff endpoint enforces same 120-char consistency
        $adminLogin = $this->postJson('/api/v1/auth/login', [
            'identifier' => 'admin@justtours.in',
            'password' => 'Admin@2026!',
        ])->assertOk();
        $adminToken = $adminLogin->json('data.access_token');
        $this->withToken($adminToken)->postJson("/api/v1/customers/{$custAId}/travellers", [
            'full_name' => str_repeat('C', 121),
        ])->assertStatus(422)->assertJsonStructure(['field_errors' => ['full_name']]);

        // Fully paid booking rejects new payment session (422)
        $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $bookingId,
            'amount' => 1500.00,
        ])->assertStatus(422)->assertJsonStructure(['field_errors' => ['amount']]);
    }
}
