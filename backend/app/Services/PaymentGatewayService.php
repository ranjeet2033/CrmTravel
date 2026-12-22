<?php

namespace App\Services;

use App\Models\Company;
use App\Models\IntegrationEvent;
use App\Models\PaymentSession;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class PaymentGatewayService
{
    public function __construct(
        private readonly SettlementService $settlementService,
        private readonly AuditService $auditService
    ) {}

    public function createHostedSession(array $data): PaymentSession
    {
        $orderRef = 'ORD-' . strtoupper(Str::random(10));
        $amount = number_format((float) $data['amount'], 2, '.', '');

        return PaymentSession::create([
            'company_id' => $data['company_id'] ?? Company::active()->id,
            'order_ref' => $orderRef,
            'customer_id' => $data['customer_id'],
            'booking_id' => $data['booking_id'],
            'invoice_id' => $data['invoice_id'] ?? null,
            'amount' => $amount,
            'currency' => 'INR',
            'provider' => $data['provider'] ?? 'razorpay_hosted',
            'status' => 'initiated',
            'checkout_url' => "https://checkout.justtours.in/pay/{$orderRef}",
        ]);
    }

    public function handleWebhook(string $provider, string $secretHeader, array $payload, string $rawBody): array
    {
        $expectedSecret = (string) env('WEBHOOK_SECRET', 'justtours-webhook-secret');
        if ($secretHeader === '' || !hash_equals($expectedSecret, $secretHeader)) {
            throw new HttpException(401, 'Unauthorized payment webhook signature.');
        }

        $existing = IntegrationEvent::where('provider_ref', $payload['provider_ref'])->first();
        if ($existing) {
            $session = isset($payload['order_ref'])
                ? PaymentSession::where('order_ref', $payload['order_ref'])->first()
                : null;
            return [
                'provider_ref' => $payload['provider_ref'],
                'session_status' => $session?->status,
                'receipt_id' => $session?->receipt_id,
                'duplicate' => true,
                'status' => 'duplicate_ignored',
            ];
        }

        return DB::transaction(function () use ($provider, $payload, $rawBody) {
            $session = PaymentSession::lockForUpdate()->where('order_ref', $payload['order_ref'])->firstOrFail();

            // X-32: Tampered amount or currency rejected
            $whAmount = number_format((float) $payload['amount'], 2, '.', '');
            if (bccomp($whAmount, (string) $session->amount, 2) !== 0) {
                throw ValidationException::withMessages(['amount' => ['Webhook amount mismatch against payment session.']]);
            }
            if (strtoupper((string) $payload['currency']) !== $session->currency) {
                throw ValidationException::withMessages(['currency' => ['Webhook currency mismatch (INR required).']]);
            }

            if (IntegrationEvent::where('provider_ref', $payload['provider_ref'])->exists()) {
                return [
                    'provider_ref' => $payload['provider_ref'],
                    'session_status' => $session->status,
                    'receipt_id' => $session->receipt_id,
                    'duplicate' => true,
                    'status' => 'duplicate_ignored',
                ];
            }

            $alreadySettled = in_array($session->status, ['successful', 'refunded'], true) || $session->receipt_id !== null;

            $event = IntegrationEvent::create([
                'company_id' => $session->company_id,
                'provider' => $provider,
                'event_type' => 'payment.' . $payload['status'],
                'provider_ref' => $payload['provider_ref'],
                'payload_hash' => hash('sha256', $rawBody),
                'processed_at' => now(),
                'status' => $alreadySettled ? 'ignored_settled' : 'processed',
            ]);

            if ($alreadySettled) {
                return [
                    'session_status' => $session->status,
                    'receipt_id' => $session->receipt_id,
                    'duplicate' => true,
                    'status' => 'already_settled',
                ];
            }

            if ($payload['status'] === 'failed') {
                $session->update([
                    'provider_ref' => $payload['provider_ref'],
                    'status' => 'failed',
                    'raw_metadata' => ['event_id' => $event->id],
                ]);
                return ['session_status' => 'failed', 'receipt_id' => null, 'duplicate' => false];
            }

            // Verified success -> create receipt & allocate if invoice_id present
            $systemUser = \App\Models\User::where('company_id', $session->company_id)->first()
                ?? \App\Models\User::where('email', 'admin@justtours.in')->first()
                ?? \App\Models\User::firstOrFail();

            $receiptData = [
                'receipt_date' => now('Asia/Kolkata')->toDateString(),
                'party_type' => 'customer',
                'party_id' => $session->customer_id,
                'booking_id' => $session->booking_id,
                'amount' => (string) $session->amount,
                'mode' => 'gateway',
                'gateway_ref' => $payload['provider_ref'],
                'is_advance' => $session->invoice_id === null,
            ];
            if ($session->invoice_id) {
                $receiptData['allocations'] = [
                    ['invoice_id' => $session->invoice_id, 'amount' => (string) $session->amount],
                ];
            }

            $receipt = $this->settlementService->createReceipt($receiptData, $systemUser);

            $session->update([
                'provider_ref' => $payload['provider_ref'],
                'status' => 'successful',
                'receipt_id' => $receipt->id,
                'raw_metadata' => ['event_id' => $event->id],
            ]);

            $this->auditService->log('payment_session.verified', 'payment_session', $session->id, null, [
                'receipt_id' => $receipt->id,
                'provider_ref' => $payload['provider_ref'],
            ]);

            return ['session_status' => 'successful', 'receipt_id' => $receipt->id, 'duplicate' => false];
        });
    }

    public function initiateGatewayRefund(PaymentSession $session, string $amount): array
    {
        if ($session->status !== 'successful') {
            throw ValidationException::withMessages(['status' => ['Only successful payment sessions can be refunded via gateway.']]);
        }
        $session->update(['status' => 'refunded']);
        return ['gateway_refund_ref' => 'RFND-' . strtoupper(Str::random(8)), 'amount' => $amount, 'status' => 'refunded'];
    }
}
