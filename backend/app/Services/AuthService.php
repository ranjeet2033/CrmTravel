<?php

namespace App\Services;

use App\Models\AuthToken;
use App\Models\OtpChallenge;
use App\Models\PasswordReset;
use App\Models\PushSubscription;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AuthService
{
    public const ACCESS_TOKEN_TTL_MINUTES = 15;
    public const REFRESH_TOKEN_TTL_DAYS = 7;

    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function normalizeEmail(string $email): string
    {
        return strtolower(trim($email));
    }

    public function normalizeMobile(string $mobile): string
    {
        $digits = preg_replace('/[^\d+]/', '', trim($mobile));
        if (strlen($digits) === 10 && ctype_digit($digits)) {
            return '+91' . $digits;
        }
        return $digits;
    }

    public function login(string $identifier, string $password, string $ip, ?string $userAgent): array
    {
        $normId = str_contains($identifier, '@')
            ? $this->normalizeEmail($identifier)
            : $this->normalizeMobile($identifier);

        $rateKey = 'login:' . sha1($ip . '|' . $normId);

        if (RateLimiter::tooManyAttempts($rateKey, 5)) {
            $seconds = RateLimiter::availableIn($rateKey);
            $this->auditService->log('auth.login_rate_limited', 'user', null, null, ['identifier' => $normId]);
            throw new HttpException(429, "Too many login attempts. Try again in {$seconds} seconds.");
        }

        $user = User::query()
            ->where(function ($q) use ($normId, $identifier) {
                $q->where('email', $normId)
                    ->orWhere('mobile', $normId)
                    ->orWhere('mobile', trim($identifier));
            })
            ->first();

        if (!$user || !Hash::check($password, $user->password_hash)) {
            RateLimiter::hit($rateKey, 900);
            $this->auditService->log('auth.login_failed', 'user', $user?->id, null, ['identifier' => $normId], $user);
            // No account enumeration: same generic error
            throw new HttpException(401, 'Invalid credentials.');
        }

        if (!$user->isActive()) {
            RateLimiter::hit($rateKey, 900);
            $this->auditService->log('auth.login_blocked_inactive', 'user', $user->id, null, ['status' => $user->status], $user);
            throw new HttpException(403, 'Account is inactive or locked.');
        }

        RateLimiter::clear($rateKey);

        // MFA hook for privileged roles or MFA-enabled users
        if ($this->requiresMfa($user)) {
            $code = (string) random_int(100000, 999999);
            $challenge = OtpChallenge::create([
                'user_id' => $user->id,
                'purpose' => 'mfa_login',
                'code_hash' => hash('sha256', $code),
                'attempts' => 0,
                'max_attempts' => 5,
                'expires_at' => now()->addMinutes(10),
            ]);

            $this->auditService->log('auth.otp_issued', 'otp_challenge', $challenge->id, null, ['purpose' => 'mfa_login'], $user);

            $response = [
                'requires_otp' => true,
                'challenge_id' => $challenge->id,
                'expires_in' => 600,
            ];

            if (app()->environment('local', 'testing')) {
                $response['dev_otp'] = $code;
            }

            return $response;
        }

        return $this->issueTokenPair($user, $ip, $userAgent);
    }

    public function verifyOtp(string $challengeId, string $code, string $ip, ?string $userAgent): array
    {
        $challenge = OtpChallenge::find($challengeId);

        if (!$challenge || $challenge->verified_at !== null) {
            throw new HttpException(400, 'Invalid or already used OTP challenge.');
        }

        if ($challenge->expires_at->isPast()) {
            throw new HttpException(400, 'OTP challenge has expired.');
        }

        if ($challenge->attempts >= $challenge->max_attempts) {
            throw new HttpException(429, 'Maximum OTP verification attempts exceeded.');
        }

        if (!hash_equals($challenge->code_hash, hash('sha256', trim($code)))) {
            $challenge->increment('attempts');
            throw new HttpException(401, 'Invalid OTP code.');
        }

        $user = $challenge->user;
        if (!$user || !$user->isActive()) {
            throw new HttpException(403, 'Account is inactive or locked.');
        }

        $challenge->update(['verified_at' => now()]);
        $this->auditService->log('auth.otp_verified', 'otp_challenge', $challenge->id, null, null, $user);

        return $this->issueTokenPair($user, $ip, $userAgent);
    }

    public function refresh(string $refreshToken, string $ip, ?string $userAgent): array
    {
        $hash = hash('sha256', $refreshToken);
        $existing = AuthToken::where('refresh_token_hash', $hash)->first();

        if (!$existing) {
            throw new HttpException(401, 'Invalid refresh token.');
        }

        // Reuse detection: if already revoked, revoke entire family
        if ($existing->revoked_at !== null) {
            AuthToken::where('family_id', $existing->family_id)
                ->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);
            $this->auditService->log('auth.refresh_reuse_detected', 'auth_token', $existing->id, null, ['family_id' => $existing->family_id], $existing->user);
            throw new HttpException(401, 'Refresh token has been revoked.');
        }

        if ($existing->refresh_expires_at->isPast()) {
            $existing->update(['revoked_at' => now()]);
            throw new HttpException(401, 'Refresh token expired.');
        }

        $user = $existing->user;
        if (!$user || !$user->isActive()) {
            $this->revokeAllForUser($existing->user_id);
            throw new HttpException(403, 'Account is inactive.');
        }

        return DB::transaction(function () use ($existing, $user, $ip, $userAgent) {
            $existing->update(['revoked_at' => now()]);
            return $this->issueTokenPair($user, $ip, $userAgent, $existing->family_id, false);
        });
    }

    public function logout(AuthToken $token): void
    {
        $token->update(['revoked_at' => now()]);
        PushSubscription::where('user_id', $token->user_id)->where('is_active', true)->update(['is_active' => false]);
        $this->auditService->log('auth.logout', 'auth_token', $token->id, null, null, $token->user);
    }

    public function revokeAllForUser(string $userId): int
    {
        PushSubscription::where('user_id', $userId)->where('is_active', true)->update(['is_active' => false]);
        return AuthToken::where('user_id', $userId)
            ->whereNull('revoked_at')
            ->update(['revoked_at' => now()]);
    }

    public function forgotPassword(string $identifier): array
    {
        $normId = str_contains($identifier, '@')
            ? $this->normalizeEmail($identifier)
            : $this->normalizeMobile($identifier);

        $user = User::query()
            ->where('email', $normId)
            ->orWhere('mobile', $normId)
            ->first();

        $result = ['message' => 'If an account matches that identifier, a password reset link has been sent.'];

        if ($user && $user->isActive()) {
            $plainToken = Str::random(64);
            PasswordReset::create([
                'user_id' => $user->id,
                'token_hash' => hash('sha256', $plainToken),
                'expires_at' => now()->addMinutes(30),
            ]);

            $this->auditService->log('auth.forgot_password', 'user', $user->id, null, null, $user);

            if (app()->environment('local', 'testing')) {
                $result['dev_reset_token'] = $plainToken;
            }
        }

        return $result;
    }

    public function resetPassword(string $token, string $newPassword): void
    {
        $hash = hash('sha256', $token);
        $reset = PasswordReset::where('token_hash', $hash)->first();

        if (!$reset || $reset->used_at !== null || $reset->expires_at->isPast()) {
            throw ValidationException::withMessages([
                'token' => ['Password reset token is invalid or expired.'],
            ]);
        }

        $user = $reset->user;
        if (!$user || !$user->isActive()) {
            throw new HttpException(403, 'Account is inactive.');
        }

        DB::transaction(function () use ($reset, $user, $newPassword) {
            $user->update(['password_hash' => Hash::make($newPassword)]);
            $reset->update(['used_at' => now()]);
            $this->revokeAllForUser($user->id);
            $this->auditService->log('auth.password_reset', 'user', $user->id, null, null, $user);
        });
    }

    private function issueTokenPair(User $user, string $ip, ?string $userAgent, ?string $familyId = null, bool $logLogin = true): array
    {
        $plainAccess = Str::random(64);
        $plainRefresh = Str::random(64);

        AuthToken::create([
            'user_id' => $user->id,
            'token_hash' => hash('sha256', $plainAccess),
            'refresh_token_hash' => hash('sha256', $plainRefresh),
            'family_id' => $familyId ?? (string) Str::uuid(),
            'expires_at' => now()->addMinutes(self::ACCESS_TOKEN_TTL_MINUTES),
            'refresh_expires_at' => now()->addDays(self::REFRESH_TOKEN_TTL_DAYS),
            'ip' => $ip,
            'user_agent' => substr((string) $userAgent, 0, 255),
        ]);

        if ($logLogin) {
            $user->update(['last_login_at' => now()]);
            $this->auditService->log('auth.login', 'user', $user->id, null, ['ip' => $ip], $user);
        }

        return [
            'requires_otp' => false,
            'access_token' => $plainAccess,
            'refresh_token' => $plainRefresh,
            'token_type' => 'Bearer',
            'expires_in' => self::ACCESS_TOKEN_TTL_MINUTES * 60,
            'user' => $this->formatUserPayload($user),
        ];
    }

    public function formatUserPayload(User $user): array
    {
        $user->loadMissing(['roles', 'employee', 'company']);

        $subSummary = null;
        if ($user->company && !$user->is_platform_admin) {
            $subSummary = app(SaasBillingService::class)->getCompanySubscriptionSummary($user->company);
        }

        return [
            'id' => $user->id,
            'company_id' => $user->company_id,
            'name' => $user->name,
            'email' => $user->email,
            'mobile' => $user->mobile,
            'status' => $user->status,
            'is_platform_admin' => (bool) $user->is_platform_admin,
            'subscription' => $subSummary,
            'mfa_enabled' => $user->mfa_enabled,
            'last_login_at' => $user->last_login_at?->toIso8601String(),
            'roles' => $user->roles->map(fn ($r) => [
                'id' => $r->id,
                'name' => $r->name,
                'slug' => $r->slug,
                'is_primary' => (bool) $r->pivot->is_primary,
            ])->values(),
            'employee' => $user->employee ? [
                'id' => $user->employee->id,
                'employee_code' => $user->employee->employee_code,
                'department' => $user->employee->department,
                'designation' => $user->employee->designation,
            ] : null,
            'permissions' => $user->effectivePermissions(),
        ];
    }

    private function requiresMfa(User $user): bool
    {
        if ($user->mfa_enabled) {
            return true;
        }

        $setting = SystemSetting::where('company_id', $user->company_id)
            ->where('key', 'mfa_privileged_roles')
            ->first();

        if ($setting && ($setting->value['required'] ?? false)) {
            $privileged = $setting->value['roles'] ?? [];
            $userSlugs = $user->roles()->pluck('slug')->all();
            return count(array_intersect($privileged, $userSlugs)) > 0;
        }

        return false;
    }
}
