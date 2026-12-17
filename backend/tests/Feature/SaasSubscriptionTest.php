<?php

namespace Tests\Feature;

use App\Models\CompanySubscription;
use App\Models\SubscriptionPayment;
use App\Models\SubscriptionPlan;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SaasSubscriptionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(FoundationSeeder::class);
    }

    private function loginAs(string $identifier, string $password): array
    {
        $res = $this->postJson('/api/v1/auth/login', [
            'identifier' => $identifier,
            'password' => $password,
        ]);
        $res->assertStatus(200);
        return ['Authorization' => 'Bearer ' . $res->json('data.access_token')];
    }

    public function test_super_admin_manages_plans_gateways_and_tenants(): void
    {
        $adminHeaders = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        // Public plans seeded (Basic, Standard, Premium)
        $pub = $this->getJson('/api/v1/saas/plans')->assertStatus(200);
        $this->assertGreaterThanOrEqual(3, count($pub->json('data')));

        // Super Admin creates a custom plan
        $plan = $this->postJson('/api/v1/saas-admin/plans', [
            'name' => 'Enterprise Plus',
            'price_monthly' => 7999,
            'price_yearly' => 79990,
            'trial_days' => 14,
            'max_users' => 0,
            'max_leads_per_month' => 0,
            'modules' => ['leads', 'marketing', 'website'],
        ], $adminHeaders)->assertStatus(201)->json('data');

        // Configure Razorpay & Cashfree gateways
        $this->putJson('/api/v1/saas-admin/gateways', [
            'razorpay' => [
                'enabled' => true,
                'mode' => 'test',
                'key_id' => 'rzp_test_123456',
                'key_secret' => 'rzp_secret_123456',
                'webhook_secret' => 'rzp_wh_123456',
            ],
            'cashfree' => [
                'enabled' => true,
                'mode' => 'sandbox',
                'app_id' => 'cf_app_123456',
                'secret_key' => 'cf_secret_123456',
            ],
        ], $adminHeaders)->assertStatus(200)
            ->assertJsonPath('data.razorpay.enabled', true)
            ->assertJsonPath('data.cashfree.enabled', true);

        $this->getJson('/api/v1/saas-admin/tenants', $adminHeaders)->assertStatus(200);
        $this->deleteJson("/api/v1/saas-admin/plans/{$plan['id']}", [], $adminHeaders)->assertStatus(200);
    }

    public function test_business_owner_signup_isolation_and_razorpay_cashfree_checkout(): void
    {
        $adminHeaders = $this->loginAs('admin@justtours.in', 'Admin@2026!');

        // Enable gateways
        $this->putJson('/api/v1/saas-admin/gateways', [
            'razorpay' => [
                'enabled' => true,
                'mode' => 'test',
                'key_id' => 'rzp_test_abc',
                'key_secret' => 'rzp_secret_abc',
            ],
            'cashfree' => [
                'enabled' => true,
                'mode' => 'sandbox',
                'app_id' => 'cf_app_abc',
                'secret_key' => 'cf_secret_abc',
            ],
        ], $adminHeaders)->assertStatus(200);

        $basicPlan = SubscriptionPlan::where('slug', 'basic')->firstOrFail();
        $premiumPlan = SubscriptionPlan::where('slug', 'premium')->firstOrFail();

        // New Business Owner registers
        $reg = $this->postJson('/api/v1/saas/register', [
            'company_name' => 'Himalaya Holidays Pvt Ltd',
            'owner_name' => 'Vikram Rana',
            'email' => 'vikram@himalayaholidays.in',
            'mobile' => '9876501122',
            'password' => 'Owner@2026!',
            'plan_id' => $basicPlan->id,
        ])->assertStatus(201);

        $companyId = $reg->json('data.company_id');

        // Business Owner logs in
        $ownerHeaders = $this->loginAs('vikram@himalayaholidays.in', 'Owner@2026!');

        // Tenant is blocked from Platform Super Admin endpoints
        $this->getJson('/api/v1/saas-admin/plans', $ownerHeaders)->assertStatus(403);
        $this->getJson('/api/v1/saas-admin/tenants', $ownerHeaders)->assertStatus(403);

        // Tenant checks billing overview (scoped to their own company!)
        $this->getJson('/api/v1/billing/overview', $ownerHeaders)
            ->assertStatus(200)
            ->assertJsonPath('data.company.id', $companyId)
            ->assertJsonPath('data.subscription.plan.slug', 'basic');

        // 1. Razorpay Checkout + Verify upgrades to Premium
        $rzOrder = $this->postJson('/api/v1/billing/checkout', [
            'plan_id' => $premiumPlan->id,
            'billing_cycle' => 'monthly',
            'gateway' => 'razorpay',
        ], $ownerHeaders)->assertStatus(201)->json('data');

        $rzPayId = 'pay_test_rz_001';
        $rzSig = hash_hmac('sha256', $rzOrder['order_id'] . '|' . $rzPayId, 'rzp_secret_abc');

        $this->postJson('/api/v1/billing/verify-razorpay', [
            'razorpay_order_id' => $rzOrder['order_id'],
            'razorpay_payment_id' => $rzPayId,
            'razorpay_signature' => $rzSig,
        ], $ownerHeaders)->assertStatus(200)
            ->assertJsonPath('data.status', 'paid');

        // 2. Cashfree Checkout + Verify
        $cfOrder = $this->postJson('/api/v1/billing/checkout', [
            'plan_id' => $premiumPlan->id,
            'billing_cycle' => 'yearly',
            'gateway' => 'cashfree',
        ], $ownerHeaders)->assertStatus(201)->json('data');

        $this->postJson('/api/v1/billing/verify-cashfree', [
            'order_id' => $cfOrder['order_id'],
            'payment_id' => 'cf_pay_001',
        ], $ownerHeaders)->assertStatus(200)
            ->assertJsonPath('data.status', 'paid');

        $activeSub = CompanySubscription::where('company_id', $companyId)->where('status', 'active')->firstOrFail();
        $this->assertSame($premiumPlan->id, $activeSub->plan_id);
        $this->assertSame('yearly', $activeSub->billing_cycle);
        $this->assertSame(2, SubscriptionPayment::where('company_id', $companyId)->where('status', 'paid')->count());
    }

    public function test_super_admin_can_grant_free_trial_and_expired_trial_is_detected(): void
    {
        $adminHeaders = $this->loginAs('admin@justtours.in', 'Admin@2026!');
        $basicPlan = SubscriptionPlan::where('slug', 'basic')->firstOrFail();
        $premiumPlan = SubscriptionPlan::where('slug', 'premium')->firstOrFail();

        $reg = $this->postJson('/api/v1/saas/register', [
            'company_name' => 'Trial Travels',
            'owner_name' => 'Rohan Trial',
            'email' => 'rohan@trialtravels.in',
            'mobile' => '9876502233',
            'password' => 'Owner@2026!',
            'plan_id' => $basicPlan->id,
        ])->assertStatus(201);

        $companyId = $reg->json('data.company_id');
        $ownerHeaders = $this->loginAs('rohan@trialtravels.in', 'Owner@2026!');

        // Super Admin grants 14-day Free Trial on Premium plan
        $this->patchJson("/api/v1/saas-admin/tenants/{$companyId}", [
            'assign_plan_id' => $premiumPlan->id,
            'grant_mode' => 'trial',
            'extend_days' => 14,
        ], $adminHeaders)->assertStatus(200);

        $me = $this->getJson('/api/v1/auth/me', $ownerHeaders)->assertStatus(200);
        $me->assertJsonPath('data.subscription.status', 'trial');
        $me->assertJsonPath('data.subscription.is_trial', true);
        $me->assertJsonPath('data.subscription.is_expired', false);
        $me->assertJsonPath('data.subscription.plan_name', 'Premium');

        // Simulate trial expiry in DB -> /auth/me automatically detects and marks expired
        \App\Models\Company::where('id', $companyId)->update(['trial_ends_at' => now()->subDay()]);

        $expiredMe = $this->getJson('/api/v1/auth/me', $ownerHeaders)->assertStatus(200);
        $expiredMe->assertJsonPath('data.subscription.status', 'expired');
        $expiredMe->assertJsonPath('data.subscription.is_expired', true);
    }
}
