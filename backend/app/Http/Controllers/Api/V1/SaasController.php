<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\CompanySubscription;
use App\Models\SubscriptionPayment;
use App\Models\SubscriptionPlan;
use App\Services\SaasBillingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class SaasController extends Controller
{
    public function __construct(
        private readonly SaasBillingService $saasService
    ) {}

    // ==================== PUBLIC PLANS & SIGNUP ====================

    public function publicPlans(): JsonResponse
    {
        $plans = SubscriptionPlan::where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('price_monthly')
            ->get();

        return response()->json(['data' => $plans]);
    }

    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'company_name' => ['required', 'string', 'max:180'],
            'owner_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:191'],
            'mobile' => ['required', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:8', 'max:100'],
            'plan_id' => ['required', 'uuid', 'exists:subscription_plans,id'],
            'address' => ['nullable', 'string', 'max:500'],
            'state_code' => ['nullable', 'string', 'max:5'],
        ]);

        $res = $this->saasService->registerTenant($data);

        return response()->json([
            'data' => [
                'company_id' => $res['company']->id,
                'company_name' => $res['company']->legal_name,
                'owner_email' => $res['user']->email,
                'plan' => $res['subscription']->plan?->name,
                'trial_ends_at' => $res['company']->trial_ends_at?->toIso8601String(),
                'message' => 'Business account created! You can now log in to your CRM.',
            ],
        ], 201);
    }

    // ==================== TENANT BILLING ====================

    public function billingOverview(Request $request): JsonResponse
    {
        $company = Company::active();
        if (!$company) {
            throw new HttpException(404, 'Company not found.');
        }

        return response()->json([
            'data' => $this->saasService->getCompanyBillingOverview($company),
        ]);
    }

    public function createCheckout(Request $request): JsonResponse
    {
        $data = $request->validate([
            'plan_id' => ['required', 'uuid', 'exists:subscription_plans,id'],
            'billing_cycle' => ['required', 'in:monthly,yearly'],
            'gateway' => ['required', 'in:razorpay,cashfree'],
        ]);

        $company = Company::active();
        $plan = SubscriptionPlan::where('id', $data['plan_id'])->where('is_active', true)->firstOrFail();

        $order = $this->saasService->createCheckoutOrder(
            $company,
            $plan,
            $data['billing_cycle'],
            $data['gateway']
        );

        return response()->json(['data' => $order], 201);
    }

    public function verifyRazorpay(Request $request): JsonResponse
    {
        $data = $request->validate([
            'razorpay_order_id' => ['required', 'string', 'max:120'],
            'razorpay_payment_id' => ['required', 'string', 'max:120'],
            'razorpay_signature' => ['required', 'string', 'max:256'],
        ]);

        $payment = $this->saasService->verifyRazorpayPayment(
            $data['razorpay_order_id'],
            $data['razorpay_payment_id'],
            $data['razorpay_signature'],
            $request->user()?->company_id
        );

        return response()->json(['data' => $payment]);
    }

    public function verifyCashfree(Request $request): JsonResponse
    {
        $data = $request->validate([
            'order_id' => ['required', 'string', 'max:120'],
            'payment_id' => ['nullable', 'string', 'max:120'],
        ]);

        $payment = $this->saasService->verifyCashfreePayment(
            $data['order_id'],
            $data['payment_id'] ?? null,
            [],
            $request->user()?->company_id
        );

        return response()->json(['data' => $payment]);
    }

    // ==================== GATEWAY WEBHOOKS ====================

    public function razorpayWebhook(Request $request): JsonResponse
    {
        $cfg = $this->saasService->getRawGatewayConfig();
        $secret = $cfg['razorpay']['webhook_secret'];
        if ($secret !== '') {
            $sig = (string) $request->header('X-Razorpay-Signature', '');
            $expected = hash_hmac('sha256', $request->getContent(), $secret);
            if (!hash_equals($expected, $sig)) {
                throw new HttpException(401, 'Invalid Razorpay webhook signature.');
            }
        }

        $entity = $request->input('payload.payment.entity', []);
        $orderId = $entity['order_id'] ?? null;
        $paymentId = $entity['id'] ?? null;

        if ($orderId && $paymentId) {
            $payment = SubscriptionPayment::where('order_id', $orderId)->where('gateway', 'razorpay')->first();
            if ($payment && $payment->status !== 'paid') {
                $this->saasService->activatePaidSubscription($payment, $paymentId, $request->all());
            }
        }

        return response()->json(['status' => 'ok']);
    }

    public function cashfreeWebhook(Request $request): JsonResponse
    {
        $cfg = $this->saasService->getRawGatewayConfig();
        $secret = $cfg['cashfree']['secret_key'];
        if ($secret !== '' && !app()->environment('testing')) {
            $sig = (string) $request->header('x-webhook-signature', '');
            $ts = (string) $request->header('x-webhook-timestamp', '');
            $expected = base64_encode(hash_hmac('sha256', $ts . $request->getContent(), $secret, true));
            if ($sig === '' || $ts === '' || !hash_equals($expected, $sig)) {
                throw new HttpException(401, 'Invalid Cashfree webhook signature.');
            }
        }

        $orderId = $request->input('data.order.order_id');
        $paymentStatus = strtoupper((string) $request->input('data.payment.payment_status', ''));
        $paymentId = $request->input('data.payment.cf_payment_id');

        if ($orderId && $paymentStatus === 'SUCCESS') {
            $payment = SubscriptionPayment::where('order_id', $orderId)->where('gateway', 'cashfree')->first();
            if ($payment && $payment->status !== 'paid') {
                $this->saasService->activatePaidSubscription($payment, (string) ($paymentId ?: 'cf_wh_' . Str::random(6)), $request->all());
            }
        }

        return response()->json(['status' => 'ok']);
    }

    // ==================== PLATFORM SUPER ADMIN ====================

    public function adminPlans(Request $request): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $plans = SubscriptionPlan::orderBy('sort_order')->orderBy('price_monthly')->get();
        return response()->json(['data' => $plans]);
    }

    public function storePlan(Request $request): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'slug' => ['nullable', 'string', 'max:100', 'unique:subscription_plans,slug'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price_monthly' => ['required', 'numeric', 'min:0'],
            'price_yearly' => ['required', 'numeric', 'min:0'],
            'trial_days' => ['sometimes', 'integer', 'min:0', 'max:365'],
            'max_users' => ['sometimes', 'integer', 'min:0'],
            'max_leads_per_month' => ['sometimes', 'integer', 'min:0'],
            'modules' => ['nullable', 'array'],
            'modules.*' => ['string'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $slug = !empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['name']) . '-' . strtolower(Str::random(3));

        $plan = SubscriptionPlan::create([
            'name' => $data['name'],
            'slug' => $slug,
            'description' => $data['description'] ?? null,
            'price_monthly' => $data['price_monthly'],
            'price_yearly' => $data['price_yearly'],
            'trial_days' => $data['trial_days'] ?? 7,
            'max_users' => $data['max_users'] ?? 5,
            'max_leads_per_month' => $data['max_leads_per_month'] ?? 500,
            'modules' => $data['modules'] ?? [],
            'is_active' => $data['is_active'] ?? true,
            'sort_order' => $data['sort_order'] ?? 0,
        ]);

        return response()->json(['data' => $plan], 201);
    }

    public function updatePlan(Request $request, SubscriptionPlan $plan): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price_monthly' => ['sometimes', 'numeric', 'min:0'],
            'price_yearly' => ['sometimes', 'numeric', 'min:0'],
            'trial_days' => ['sometimes', 'integer', 'min:0', 'max:365'],
            'max_users' => ['sometimes', 'integer', 'min:0'],
            'max_leads_per_month' => ['sometimes', 'integer', 'min:0'],
            'modules' => ['nullable', 'array'],
            'modules.*' => ['string'],
            'is_active' => ['sometimes', 'boolean'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $plan->update($data);
        return response()->json(['data' => $plan]);
    }

    public function destroyPlan(Request $request, SubscriptionPlan $plan): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $plan->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    public function adminTenants(Request $request): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $companies = Company::with(['subscriptions.plan'])
            ->orderByDesc('created_at')
            ->get()
            ->map(function (Company $c) {
                $latestSub = $c->subscriptions->first();
                return [
                    'id' => $c->id,
                    'legal_name' => $c->legal_name,
                    'trade_name' => $c->trade_name,
                    'subscription_status' => $c->subscription_status,
                    'trial_ends_at' => $c->trial_ends_at?->toIso8601String(),
                    'is_active' => $c->is_active,
                    'current_plan' => $latestSub?->plan?->name ?? 'None',
                    'plan_id' => $latestSub?->plan_id,
                    'ends_at' => $latestSub?->ends_at?->toIso8601String(),
                    'created_at' => $c->created_at?->toIso8601String(),
                ];
            });

        return response()->json(['data' => $companies]);
    }

    public function updateTenant(Request $request, Company $company): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $data = $request->validate([
            'subscription_status' => ['sometimes', 'in:trial,active,past_due,suspended,cancelled,expired'],
            'is_active' => ['sometimes', 'boolean'],
            'assign_plan_id' => ['nullable', 'uuid', 'exists:subscription_plans,id'],
            'extend_days' => ['nullable', 'integer', 'min:1', 'max:3650'],
            'grant_mode' => ['nullable', 'in:trial,active'],
        ]);

        if (isset($data['subscription_status'])) {
            $company->subscription_status = $data['subscription_status'];
        }
        if (isset($data['is_active'])) {
            $company->is_active = $data['is_active'];
        }
        $company->save();

        if (!empty($data['assign_plan_id'])) {
            $days = $data['extend_days'] ?? 7;
            $grantMode = $data['grant_mode'] ?? 'active';
            $endsAt = now()->addDays($days);

            CompanySubscription::where('company_id', $company->id)
                ->whereIn('status', ['trialing', 'active', 'expired'])
                ->update(['status' => 'cancelled']);

            CompanySubscription::create([
                'company_id' => $company->id,
                'plan_id' => $data['assign_plan_id'],
                'billing_cycle' => $grantMode === 'trial' ? 'trial' : ($days >= 360 ? 'yearly' : 'monthly'),
                'status' => $grantMode === 'trial' ? 'trialing' : 'active',
                'starts_at' => now(),
                'ends_at' => $endsAt,
            ]);

            $company->update([
                'subscription_status' => $grantMode === 'trial' ? 'trial' : 'active',
                'trial_ends_at' => $grantMode === 'trial' ? $endsAt : null,
                'is_active' => true,
            ]);
        }

        return response()->json(['data' => $company->fresh()]);
    }

    public function getGateways(Request $request): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        return response()->json(['data' => $this->saasService->getMaskedGatewayConfig()]);
    }

    public function updateGateways(Request $request): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $data = $request->validate([
            'razorpay' => ['sometimes', 'array'],
            'razorpay.enabled' => ['sometimes', 'boolean'],
            'razorpay.mode' => ['sometimes', 'in:test,live'],
            'razorpay.key_id' => ['nullable', 'string', 'max:200'],
            'razorpay.key_secret' => ['nullable', 'string', 'max:200'],
            'razorpay.webhook_secret' => ['nullable', 'string', 'max:200'],
            'cashfree' => ['sometimes', 'array'],
            'cashfree.enabled' => ['sometimes', 'boolean'],
            'cashfree.mode' => ['sometimes', 'in:sandbox,production'],
            'cashfree.app_id' => ['nullable', 'string', 'max:200'],
            'cashfree.secret_key' => ['nullable', 'string', 'max:200'],
        ]);

        return response()->json([
            'data' => $this->saasService->updateGatewayConfig($data, $request->user()?->id),
        ]);
    }

    public function adminPayments(Request $request): JsonResponse
    {
        $this->ensurePlatformAdmin($request);
        $payments = SubscriptionPayment::with(['company:id,legal_name,trade_name', 'plan:id,name'])
            ->orderByDesc('created_at')
            ->limit(50)
            ->get();

        return response()->json(['data' => $payments]);
    }

    private function ensurePlatformAdmin(Request $request): void
    {
        if (!$request->user() || !$request->user()->is_platform_admin) {
            throw new HttpException(403, 'Platform Super Admin access required.');
        }
    }
}
