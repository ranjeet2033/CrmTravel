<?php

namespace Tests\Feature;

use App\Models\PushSubscription;
use App\Models\User;
use App\Services\CommunicationService;
use Database\Seeders\AccountingSeeder;
use Database\Seeders\FoundationSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class Step18MobilePwaGateTest extends TestCase
{
    use RefreshDatabase;

    private string $token;
    private User $admin;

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
        $this->admin = User::where('email', 'admin@justtours.in')->firstOrFail();
    }

    public function test_x_35_push_subscribe_send_opt_out_and_logout_revocation(): void
    {
        // Subscribe
        $this->withToken($this->token)->postJson('/api/v1/push/subscribe', [
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/token-abc',
            'platform' => 'web',
            'preferences' => ['leads' => true, 'bookings' => true, 'opt_out' => false],
        ])->assertStatus(201);

        $this->withToken($this->token)->getJson('/api/v1/push/preferences')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        // Send push via Step 14 CommunicationService
        $comm = app(CommunicationService::class);
        $msg = $comm->sendPushNotification($this->admin, 'New Lead', 'Lead LD-001 assigned', 'leads');
        $this->assertNotNull($msg);
        $this->assertEquals('push', $msg->channel);
        $this->assertEquals('sent', $msg->status);

        // Opt-out respected (X-35)
        $this->withToken($this->token)->postJson('/api/v1/push/subscribe', [
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/token-abc',
            'platform' => 'web',
            'preferences' => ['leads' => false, 'opt_out' => true],
        ])->assertStatus(201);

        $skipped = $comm->sendPushNotification($this->admin, 'New Lead', 'Lead LD-002 assigned', 'leads');
        $this->assertNull($skipped);

        // Logout revokes push subscription
        $this->withToken($this->token)->postJson('/api/v1/auth/logout')->assertOk();
        $this->assertEquals(0, PushSubscription::where('user_id', $this->admin->id)->where('is_active', true)->count());
    }
}
