<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Company;
use App\Models\IntegrationEvent;
use App\Models\JournalEntry;
use App\Models\PaymentSession;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Receipt;
use App\Services\PaymentGatewayService;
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
        config(['services.payment_gateway.test_mode' => false]);
        $this->withToken($tokenA)->getJson('/api/v1/portal/customer/payments')
            ->assertOk()->assertJsonPath('data.test_mode', false);
        $this->withToken($tokenA)->postJson('/api/v1/portal/customer/payments/sessions/' . $sessRes->json('data.id') . '/simulate-test', [
            'status' => 'successful',
        ])->assertForbidden();
        config(['services.payment_gateway.test_mode' => true]);

        $this->withToken($tokenA)->getJson('/api/v1/portal/customer/payments')
            ->assertOk()
            ->assertJsonPath('data.sessions.0.status', 'initiated')
            ->assertJsonCount(0, 'data.receipts');

        $secret = (string) config('services.webhook.secret');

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

    public function test_webhook_settled_session_ignores_different_provider_ref_and_late_failure_and_allows_retry(): void
    {
        $companyId = Company::active()->id;

        $reg = $this->postJson('/api/v1/portal/customer/register', [
            'name' => 'Webhook Guard Guest',
            'email' => 'webhook.guard@example.com',
            'mobile' => '9820001111',
            'password' => 'Pass@2026!',
        ])->assertStatus(201);
        $token = $reg->json('data.access_token');
        $custId = $reg->json('data.customer_id');

        $enq = $this->withToken($token)->postJson('/api/v1/portal/customer/enquiries', [
            'adults' => 1,
            'special_requirements' => 'Webhook Guard Trip',
        ])->assertStatus(201);

        $quotation = Quotation::create([
            'company_id' => $companyId,
            'quotation_no' => 'JT/QT/26-27/WH-1',
            'revision_no' => 1,
            'lead_id' => $enq->json('data.id'),
            'customer_id' => $custId,
            'issue_date' => now('Asia/Kolkata')->toDateString(),
            'valid_until' => now('Asia/Kolkata')->addDays(7)->toDateString(),
            'status' => 'sent',
            'subtotal' => '100.00',
            'discount_total' => '0.00',
            'taxable_total' => '100.00',
            'tax_total' => '0.00',
            'grand_total' => '100.00',
            'prepared_by' => \App\Models\User::first()->id,
        ]);
        QuotationItem::create([
            'quotation_id' => $quotation->id,
            'service_type' => 'activity',
            'description' => 'Day Tour',
            'qty' => '1',
            'unit_rate' => '100.00',
            'discount' => '0.00',
            'taxable_value' => '100.00',
            'tax_amount' => '0.00',
            'total' => '100.00',
            'cost_snapshot' => '80.00',
        ]);

        $this->withToken($token)->postJson("/api/v1/portal/customer/quotations/{$quotation->id}/accept")->assertOk();
        $bkRes = $this->withToken($token)->postJson('/api/v1/portal/customer/bookings', [
            'quotation_id' => $quotation->id,
        ])->assertStatus(201);
        $booking = Booking::findOrFail($bkRes->json('data.id'));

        $secret = (string) config('services.webhook.secret');

        // Session 1: ₹1 hosted session
        $sess1Resp = $this->withToken($token)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $booking->id,
            'amount' => 1.00,
        ])->assertStatus(201);
        $orderRef1 = $sess1Resp->json('data.order_ref');

        // 1. First successful event -> 1 receipt, 1 journal, booking balance = 99.00
        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef1,
            'provider_ref' => 'PAY-DIFF-1',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertOk()->assertJsonPath('data.session_status', 'successful')->assertJsonPath('data.duplicate', false);

        $this->assertEquals(1, Receipt::count());
        $this->assertEquals(1, JournalEntry::where('source_type', 'receipt')->count());
        $firstReceiptId = PaymentSession::where('order_ref', $orderRef1)->firstOrFail()->receipt_id;
        $this->assertNotNull($firstReceiptId);
        $this->assertEquals(99.00, (float) Booking::findOrFail($booking->id)->balance);

        // 2. Second successful event for same order with DIFFERENT provider_ref -> must NOT create 2nd receipt or journal
        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef1,
            'provider_ref' => 'PAY-DIFF-2',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertOk()
            ->assertJsonPath('data.session_status', 'successful')
            ->assertJsonPath('data.receipt_id', $firstReceiptId)
            ->assertJsonPath('data.duplicate', true);

        $this->assertEquals(1, Receipt::count());
        $this->assertEquals(1, JournalEntry::where('source_type', 'receipt')->count());
        $this->assertEquals(99.00, (float) Booking::findOrFail($booking->id)->balance);

        // 3. Late/out-of-order failed event for same settled order with DIFFERENT provider_ref -> must NOT overwrite session to failed
        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef1,
            'provider_ref' => 'PAY-DIFF-3',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'failed',
        ])->assertOk()
            ->assertJsonPath('data.session_status', 'successful')
            ->assertJsonPath('data.receipt_id', $firstReceiptId)
            ->assertJsonPath('data.duplicate', true);

        $session1 = PaymentSession::where('order_ref', $orderRef1)->firstOrFail();
        $this->assertEquals('successful', $session1->status);
        $this->assertEquals('PAY-DIFF-1', $session1->provider_ref);
        $this->assertEquals($firstReceiptId, $session1->receipt_id);
        $this->assertEquals(1, Receipt::count());
        $this->assertEquals(99.00, (float) Booking::findOrFail($booking->id)->balance);

        // 4. Same provider_ref duplicate -> still ignored cleanly
        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef1,
            'provider_ref' => 'PAY-DIFF-1',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertOk()
            ->assertJsonPath('data.session_status', 'successful')
            ->assertJsonPath('data.duplicate', true);

        $this->assertEquals(1, Receipt::count());

        // 5. Genuine failed -> successful retry flow on a new ₹1 session
        $sess2Resp = $this->withToken($token)->postJson('/api/v1/portal/customer/payments/session', [
            'booking_id' => $booking->id,
            'amount' => 1.00,
        ])->assertStatus(201);
        $orderRef2 = $sess2Resp->json('data.order_ref');

        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef2,
            'provider_ref' => 'PAY-RETRY-FAIL-1',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'failed',
        ])->assertOk()->assertJsonPath('data.session_status', 'failed')->assertJsonPath('data.duplicate', false);

        $this->assertEquals(1, Receipt::count());
        $this->assertEquals('failed', PaymentSession::where('order_ref', $orderRef2)->firstOrFail()->status);

        $this->withHeaders(['X-Webhook-Secret' => $secret])->postJson('/api/v1/webhooks/payment/razorpay_hosted', [
            'order_ref' => $orderRef2,
            'provider_ref' => 'PAY-RETRY-OK-1',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'successful',
        ])->assertOk()->assertJsonPath('data.session_status', 'successful')->assertJsonPath('data.duplicate', false);

        $this->assertEquals(2, Receipt::count());
        $this->assertEquals(2, JournalEntry::where('source_type', 'receipt')->count());
        $this->assertEquals(98.00, (float) Booking::findOrFail($booking->id)->balance);

        // 6. Concurrent / re-entrant delivery against already-settled session via service
        $svc = app(PaymentGatewayService::class);
        $concurrentRes = $svc->handleWebhook('razorpay_hosted', $secret, [
            'order_ref' => $orderRef2,
            'provider_ref' => 'PAY-CONCURRENT-2',
            'amount' => 1.00,
            'currency' => 'INR',
            'status' => 'successful',
        ], json_encode(['order_ref' => $orderRef2, 'provider_ref' => 'PAY-CONCURRENT-2']));
        $this->assertTrue($concurrentRes['duplicate']);
        $this->assertEquals('successful', $concurrentRes['session_status']);
        $this->assertEquals(2, Receipt::count());
        $this->assertEquals(2, JournalEntry::where('source_type', 'receipt')->count());
        $this->assertNotNull(IntegrationEvent::where('provider_ref', 'PAY-CONCURRENT-2')->first());
    }
}
