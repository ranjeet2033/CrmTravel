<?php

namespace App\Services;

use App\Models\Company;
use App\Models\CompanySubscription;
use App\Models\LeadSource;
use App\Models\NumberSequence;
use App\Models\Role;
use App\Models\SubscriptionPayment;
use App\Models\SubscriptionPlan;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class SaasBillingService
{
    public const GATEWAY_SETTING_KEY = 'saas_payment_gateways';

    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly TenantProvisioningService $tenantProvisioning
    ) {}

    private function resolvePlatformCompanyId(): ?string
    {
        return User::where('is_platform_admin', true)->value('company_id')
            ?? Company::orderBy('created_at')->value('id');
    }

    public function getRawGatewayConfig(): array
    {
        $platformCompanyId = $this->resolvePlatformCompanyId();
        $row = SystemSetting::where('key', self::GATEWAY_SETTING_KEY)
            ->when($platformCompanyId, fn ($q) => $q->where('company_id', $platformCompanyId))
            ->first()
            ?? SystemSetting::where('key', self::GATEWAY_SETTING_KEY)->first();
        $val = is_array($row?->value) ? $row->value : [];

        return [
            'razorpay' => [
                'enabled' => (bool) ($val['razorpay']['enabled'] ?? false),
                'mode' => $val['razorpay']['mode'] ?? 'test', // test | live
                'key_id' => $this->decryptValue($val['razorpay']['key_id_enc'] ?? null),
                'key_secret' => $this->decryptValue($val['razorpay']['key_secret_enc'] ?? null),
                'webhook_secret' => $this->decryptValue($val['razorpay']['webhook_secret_enc'] ?? null),
            ],
            'cashfree' => [
                'enabled' => (bool) ($val['cashfree']['enabled'] ?? false),
                'mode' => $val['cashfree']['mode'] ?? 'sandbox', // sandbox | production
                'app_id' => $this->decryptValue($val['cashfree']['app_id_enc'] ?? null),
                'secret_key' => $this->decryptValue($val['cashfree']['secret_key_enc'] ?? null),
            ],
        ];
    }

    public function getMaskedGatewayConfig(): array
    {
        $cfg = $this->getRawGatewayConfig();

        return [
            'razorpay' => [
                'enabled' => $cfg['razorpay']['enabled'],
                'mode' => $cfg['razorpay']['mode'],
                'key_id' => $cfg['razorpay']['key_id'],
                'has_key_secret' => $cfg['razorpay']['key_secret'] !== '',
                'has_webhook_secret' => $cfg['razorpay']['webhook_secret'] !== '',
            ],
            'cashfree' => [
                'enabled' => $cfg['cashfree']['enabled'],
                'mode' => $cfg['cashfree']['mode'],
                'app_id' => $cfg['cashfree']['app_id'],
                'has_secret_key' => $cfg['cashfree']['secret_key'] !== '',
            ],
        ];
    }

    public function updateGatewayConfig(array $input, ?string $userId = null): array
    {
        $platformCompanyId = $this->resolvePlatformCompanyId();
        $platformCompany = $platformCompanyId ? Company::find($platformCompanyId) : Company::where('is_active', true)->first();
        if (!$platformCompany) {
            throw new HttpException(500, 'Platform company not found.');
        }

        $existing = SystemSetting::where('company_id', $platformCompany->id)
            ->where('key', self::GATEWAY_SETTING_KEY)
            ->first()
            ?? SystemSetting::where('key', self::GATEWAY_SETTING_KEY)->first();
        $val = is_array($existing?->value) ? $existing->value : [];

        if (isset($input['razorpay'])) {
            $val['razorpay']['enabled'] = (bool) ($input['razorpay']['enabled'] ?? ($val['razorpay']['enabled'] ?? false));
            $val['razorpay']['mode'] = $input['razorpay']['mode'] ?? ($val['razorpay']['mode'] ?? 'test');
            if (!empty($input['razorpay']['key_id'])) {
                $val['razorpay']['key_id_enc'] = Crypt::encryptString($input['razorpay']['key_id']);
            }
            if (!empty($input['razorpay']['key_secret'])) {
                $val['razorpay']['key_secret_enc'] = Crypt::encryptString($input['razorpay']['key_secret']);
            }
            if (!empty($input['razorpay']['webhook_secret'])) {
                $val['razorpay']['webhook_secret_enc'] = Crypt::encryptString($input['razorpay']['webhook_secret']);
            }
        }

        if (isset($input['cashfree'])) {
            $val['cashfree']['enabled'] = (bool) ($input['cashfree']['enabled'] ?? ($val['cashfree']['enabled'] ?? false));
            $val['cashfree']['mode'] = $input['cashfree']['mode'] ?? ($val['cashfree']['mode'] ?? 'sandbox');
            if (!empty($input['cashfree']['app_id'])) {
                $val['cashfree']['app_id_enc'] = Crypt::encryptString($input['cashfree']['app_id']);
            }
            if (!empty($input['cashfree']['secret_key'])) {
                $val['cashfree']['secret_key_enc'] = Crypt::encryptString($input['cashfree']['secret_key']);
            }
        }

        SystemSetting::updateOrCreate(
            ['company_id' => $platformCompany->id, 'key' => self::GATEWAY_SETTING_KEY],
            ['value' => $val, 'updated_by' => $userId]
        );

        return $this->getMaskedGatewayConfig();
    }

    /**
     * Register a new Business Owner (Tenant Company + Admin User + Trial Subscription).
     */
    public function registerTenant(array $data): array
    {
        $plan = SubscriptionPlan::where('id', $data['plan_id'])
            ->where('is_active', true)
            ->firstOrFail();

        $email = $this->authService->normalizeEmail($data['email']);
        $mobile = $this->authService->normalizeMobile($data['mobile']);

        if (User::where('email', $email)->orWhere('mobile', $mobile)->exists()) {
            throw new HttpException(422, 'An account with this email or mobile already exists.');
        }

        return DB::transaction(function () use ($data, $plan, $email, $mobile) {
            $trialDays = max(1, (int) $plan->trial_days);
            $trialEnds = now()->addDays($trialDays);

            $company = Company::create([
                'legal_name' => $data['company_name'],
                'trade_name' => $data['company_name'],
                'address' => $data['address'] ?? 'India',
                'state_code' => $data['state_code'] ?? '07',
                'currency_code' => 'INR',
                'is_active' => true,
                'subscription_status' => 'trial',
                'trial_ends_at' => $trialEnds,
            ]);

            $user = User::create([
                'company_id' => $company->id,
                'name' => $data['owner_name'],
                'email' => $email,
                'mobile' => $mobile,
                'password_hash' => Hash::make($data['password']),
                'status' => 'active',
                'is_platform_admin' => false,
            ]);

            // Seed default numbering sequences & lead sources for the new tenant
            $fy = $this->currentFinancialYear();
            foreach ([
                'lead' => 'LD',
                'quotation' => 'QT',
                'booking' => 'BK',
                'invoice' => 'INV',
                'receipt' => 'RCP',
                'voucher' => 'VCH',
            ] as $entity => $prefix) {
                NumberSequence::create([
                    'company_id' => $company->id,
                    'type' => $entity,
                    'financial_year' => $fy,
                    'prefix' => $prefix,
                    'next_value' => 1,
                    'padding' => 4,
                ]);
            }

            foreach (['Website', 'Google Ads', 'Facebook', 'Instagram', 'Justdial', 'WhatsApp'] as $src) {
                LeadSource::create([
                    'company_id' => $company->id,
                    'name' => $src,
                    'is_active' => true,
                ]);
            }

            $this->tenantProvisioning->provisionDefaults($company);
            $adminRole = $this->tenantProvisioning->provisionRoles($company)
                ?? Role::where('name', 'Super Admin')->first();
            if ($adminRole && !$user->roles()->where('roles.id', $adminRole->id)->exists()) {
                $user->roles()->sync([$adminRole->id => ['is_primary' => true]]);
            }

            $subscription = CompanySubscription::create([
                'company_id' => $company->id,
                'plan_id' => $plan->id,
                'billing_cycle' => 'trial',
                'status' => 'trialing',
                'starts_at' => now(),
                'ends_at' => $trialEnds,
                'auto_renew' => false,
            ]);

            $this->auditService->log('saas.tenant_registered', 'company', $company->id, null, [
                'company_name' => $company->legal_name,
                'plan' => $plan->name,
                'owner_email' => $email,
            ], $user);

            return [
                'company' => $company,
                'user' => $user,
                'subscription' => $subscription->load('plan'),
            ];
        });
    }

    /**
     * Create a payment order in Razorpay or Cashfree for upgrading/renewing a plan.
     */
    public function createCheckoutOrder(Company $company, SubscriptionPlan $plan, string $billingCycle, string $gateway): array
    {
        $amount = $billingCycle === 'yearly' ? (float) $plan->price_yearly : (float) $plan->price_monthly;
        if ($amount <= 0) {
            throw new HttpException(422, 'Plan price must be greater than zero for paid checkout.');
        }

        $cfg = $this->getRawGatewayConfig();
        $receiptId = 'saas_' . substr(str_replace('-', '', $company->id), 0, 8) . '_' . now()->timestamp;

        if ($gateway === 'razorpay') {
            if (!$cfg['razorpay']['enabled'] || $cfg['razorpay']['key_id'] === '' || $cfg['razorpay']['key_secret'] === '') {
                throw new HttpException(422, 'Razorpay gateway is not configured by Super Admin.');
            }

            $orderId = null;
            if (!app()->environment('testing')) {
                $res = Http::withBasicAuth($cfg['razorpay']['key_id'], $cfg['razorpay']['key_secret'])
                    ->timeout(10)
                    ->post('https://api.razorpay.com/v1/orders', [
                        'amount' => (int) round($amount * 100), // paise
                        'currency' => 'INR',
                        'receipt' => $receiptId,
                        'notes' => [
                            'company_id' => $company->id,
                            'plan_id' => $plan->id,
                            'billing_cycle' => $billingCycle,
                        ],
                    ]);
                if (!$res->successful()) {
                    throw new HttpException(502, 'Razorpay order creation failed: ' . $res->body());
                }
                $orderId = $res->json('id');
            } else {
                $orderId = 'order_test_' . Str::random(10);
            }

            $payment = SubscriptionPayment::create([
                'company_id' => $company->id,
                'plan_id' => $plan->id,
                'billing_cycle' => $billingCycle,
                'gateway' => 'razorpay',
                'order_id' => $orderId,
                'amount' => $amount,
                'currency' => 'INR',
                'status' => 'created',
            ]);

            return [
                'gateway' => 'razorpay',
                'order_id' => $orderId,
                'amount' => $amount,
                'amount_paise' => (int) round($amount * 100),
                'currency' => 'INR',
                'key_id' => $cfg['razorpay']['key_id'],
                'payment_record_id' => $payment->id,
                'company_name' => $company->trade_name ?? $company->legal_name,
                'plan_name' => $plan->name,
            ];
        }

        if ($gateway === 'cashfree') {
            if (!$cfg['cashfree']['enabled'] || $cfg['cashfree']['app_id'] === '' || $cfg['cashfree']['secret_key'] === '') {
                throw new HttpException(422, 'Cashfree gateway is not configured by Super Admin.');
            }

            $orderId = 'cf_' . $receiptId;
            $paymentSessionId = null;

            if (!app()->environment('testing')) {
                $baseUrl = $cfg['cashfree']['mode'] === 'production'
                    ? 'https://api.cashfree.com/pg/orders'
                    : 'https://sandbox.cashfree.com/pg/orders';

                $res = Http::withHeaders([
                    'x-client-id' => $cfg['cashfree']['app_id'],
                    'x-client-secret' => $cfg['cashfree']['secret_key'],
                    'x-api-version' => '2023-08-01',
                    'Content-Type' => 'application/json',
                ])->timeout(10)->post($baseUrl, [
                    'order_id' => $orderId,
                    'order_amount' => $amount,
                    'order_currency' => 'INR',
                    'customer_details' => [
                        'customer_id' => $company->id,
                        'customer_name' => $company->trade_name ?? $company->legal_name,
                        'customer_email' => auth()->user()?->email ?? 'owner@justtours.in',
                        'customer_phone' => preg_replace('/\D/', '', (string) (auth()->user()?->mobile ?? '9876543210')),
                    ],
                ]);

                if (!$res->successful()) {
                    throw new HttpException(502, 'Cashfree order creation failed: ' . $res->body());
                }
                $paymentSessionId = $res->json('payment_session_id');
            } else {
                $paymentSessionId = 'session_test_' . Str::random(12);
            }

            $payment = SubscriptionPayment::create([
                'company_id' => $company->id,
                'plan_id' => $plan->id,
                'billing_cycle' => $billingCycle,
                'gateway' => 'cashfree',
                'order_id' => $orderId,
                'amount' => $amount,
                'currency' => 'INR',
                'status' => 'created',
            ]);

            return [
                'gateway' => 'cashfree',
                'order_id' => $orderId,
                'payment_session_id' => $paymentSessionId,
                'mode' => $cfg['cashfree']['mode'],
                'amount' => $amount,
                'currency' => 'INR',
                'payment_record_id' => $payment->id,
                'plan_name' => $plan->name,
            ];
        }

        throw new HttpException(422, 'Unsupported payment gateway.');
    }

    /**
     * Verify Razorpay signature and activate subscription.
     */
    public function verifyRazorpayPayment(string $orderId, string $paymentId, string $signature, ?string $expectedCompanyId = null): SubscriptionPayment
    {
        $payment = SubscriptionPayment::where('order_id', $orderId)
            ->where('gateway', 'razorpay')
            ->when($expectedCompanyId, fn ($q) => $q->where('company_id', $expectedCompanyId))
            ->firstOrFail();

        if ($payment->status === 'paid') {
            return $payment;
        }

        $cfg = $this->getRawGatewayConfig();
        $expected = hash_hmac('sha256', $orderId . '|' . $paymentId, $cfg['razorpay']['key_secret']);

        if (!hash_equals($expected, $signature)) {
            $payment->update(['status' => 'failed']);
            throw new HttpException(400, 'Invalid Razorpay payment signature.');
        }

        return $this->activatePaidSubscription($payment, $paymentId, ['razorpay_signature' => $signature]);
    }

    /**
     * Verify Cashfree order/webhook and activate subscription.
     */
    public function verifyCashfreePayment(string $orderId, ?string $paymentId = null, array $rawPayload = [], ?string $expectedCompanyId = null): SubscriptionPayment
    {
        $payment = SubscriptionPayment::where('order_id', $orderId)
            ->where('gateway', 'cashfree')
            ->when($expectedCompanyId, fn ($q) => $q->where('company_id', $expectedCompanyId))
            ->firstOrFail();

        if ($payment->status === 'paid') {
            return $payment;
        }

        $cfg = $this->getRawGatewayConfig();
        if (!app()->environment('testing')) {
            $baseUrl = $cfg['cashfree']['mode'] === 'production'
                ? "https://api.cashfree.com/pg/orders/{$orderId}"
                : "https://sandbox.cashfree.com/pg/orders/{$orderId}";

            $res = Http::withHeaders([
                'x-client-id' => $cfg['cashfree']['app_id'],
                'x-client-secret' => $cfg['cashfree']['secret_key'],
                'x-api-version' => '2023-08-01',
            ])->timeout(10)->get($baseUrl);

            if (!$res->successful() || strtoupper((string) $res->json('order_status')) !== 'PAID') {
                throw new HttpException(400, 'Cashfree order is not paid yet.');
            }
            $rawPayload = $res->json();
        }

        return $this->activatePaidSubscription($payment, $paymentId ?: ('cf_pay_' . Str::random(8)), $rawPayload);
    }

    public function activatePaidSubscription(SubscriptionPayment $payment, string $paymentId, array $rawResponse = []): SubscriptionPayment
    {
        return DB::transaction(function () use ($payment, $paymentId, $rawResponse) {
            $plan = SubscriptionPlan::findOrFail($payment->plan_id);
            $company = Company::findOrFail($payment->company_id);

            // Cancel any previous active/trialing subscription
            CompanySubscription::where('company_id', $company->id)
                ->whereIn('status', ['trialing', 'active'])
                ->update(['status' => 'cancelled']);

            $startsAt = now();
            $endsAt = $payment->billing_cycle === 'yearly'
                ? now()->addYear()
                : now()->addMonth();

            $subscription = CompanySubscription::create([
                'company_id' => $company->id,
                'plan_id' => $plan->id,
                'billing_cycle' => $payment->billing_cycle,
                'status' => 'active',
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'auto_renew' => false,
            ]);

            $company->update([
                'subscription_status' => 'active',
                'trial_ends_at' => null,
            ]);

            $payment->update([
                'subscription_id' => $subscription->id,
                'payment_id' => $paymentId,
                'status' => 'paid',
                'raw_response' => $rawResponse,
                'paid_at' => now(),
            ]);

            $this->auditService->log('saas.subscription_activated', 'company_subscription', $subscription->id, null, [
                'company_id' => $company->id,
                'plan' => $plan->name,
                'gateway' => $payment->gateway,
                'amount' => $payment->amount,
            ]);

            return $payment->fresh(['plan', 'subscription']);
        });
    }

    public function getCompanySubscriptionSummary(Company $company): array
    {
        $activeSub = CompanySubscription::with('plan')
            ->where('company_id', $company->id)
            ->whereIn('status', ['trialing', 'active'])
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->first()
            ?? CompanySubscription::with('plan')
                ->where('company_id', $company->id)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->first();

        $now = now();
        $status = $company->subscription_status ?: 'active';
        $endsAt = $status === 'trial'
            ? ($company->trial_ends_at ?? $activeSub?->ends_at)
            : $activeSub?->ends_at;

        // Auto-expire if end timestamp has passed
        if (in_array($status, ['trial', 'active'], true) && $endsAt && $endsAt->isPast()) {
            $status = 'expired';
            $company->update(['subscription_status' => 'expired']);
            if ($activeSub && in_array($activeSub->status, ['trialing', 'active'], true)) {
                $activeSub->update(['status' => 'expired']);
            }
        }

        $isExpired = in_array($status, ['expired', 'suspended', 'cancelled'], true);
        $daysRemaining = ($endsAt && !$isExpired)
            ? max(0, (int) $now->diffInDays($endsAt, false))
            : 0;

        return [
            'status' => $status,
            'plan_name' => $activeSub?->plan?->name ?? 'Standard',
            'plan_id' => $activeSub?->plan_id,
            'modules' => $activeSub?->plan?->modules ?? [],
            'ends_at' => $endsAt?->toIso8601String(),
            'days_remaining' => $daysRemaining,
            'is_trial' => $status === 'trial',
            'is_expired' => $isExpired,
            'is_expiring_soon' => !$isExpired && $endsAt !== null && $daysRemaining <= 3,
        ];
    }

    public function getCompanyBillingOverview(Company $company): array
    {
        $summary = $this->getCompanySubscriptionSummary($company);
        $company->refresh();

        $activeSub = CompanySubscription::with('plan')
            ->where('company_id', $company->id)
            ->orderByDesc('created_at')
            ->first();

        $usersCount = User::where('company_id', $company->id)->where('status', 'active')->count();
        $leadsThisMonth = \App\Models\Lead::where('company_id', $company->id)
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->count();

        $payments = SubscriptionPayment::with('plan:id,name')
            ->where('company_id', $company->id)
            ->orderByDesc('created_at')
            ->limit(20)
            ->get();

        return [
            'company' => [
                'id' => $company->id,
                'name' => $company->trade_name ?? $company->legal_name,
                'subscription_status' => $company->subscription_status,
                'trial_ends_at' => $company->trial_ends_at?->toIso8601String(),
            ],
            'summary' => $summary,
            'subscription' => $activeSub,
            'usage' => [
                'users_count' => $usersCount,
                'max_users' => $activeSub?->plan?->max_users ?? 0,
                'leads_this_month' => $leadsThisMonth,
                'max_leads_per_month' => $activeSub?->plan?->max_leads_per_month ?? 0,
            ],
            'payments' => $payments,
            'gateways' => [
                'razorpay_enabled' => $this->getRawGatewayConfig()['razorpay']['enabled'],
                'cashfree_enabled' => $this->getRawGatewayConfig()['cashfree']['enabled'],
            ],
        ];
    }

    private function currentFinancialYear(): string
    {
        $now = now('Asia/Kolkata');
        $year = (int) $now->format('Y');
        $month = (int) $now->format('n');
        $start = $month >= 4 ? $year : $year - 1;
        return sprintf('%d-%02d', $start, ($start + 1) % 100);
    }

    private function decryptValue(?string $encrypted): string
    {
        if (!$encrypted) {
            return '';
        }
        try {
            return Crypt::decryptString($encrypted);
        } catch (\Throwable) {
            return '';
        }
    }
}
