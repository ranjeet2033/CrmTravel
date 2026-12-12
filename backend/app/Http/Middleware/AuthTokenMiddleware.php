<?php

namespace App\Http\Middleware;

use App\Models\AuthToken;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AuthTokenMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $bearer = $request->bearerToken();
        if (!$bearer) {
            throw new HttpException(401, 'Authentication required.');
        }

        $token = AuthToken::with('user')
            ->where('token_hash', hash('sha256', $bearer))
            ->first();

        if (!$token || $token->revoked_at !== null || $token->expires_at->isPast()) {
            throw new HttpException(401, 'Invalid or expired access token.');
        }

        $user = $token->user;
        if (!$user || !$user->isActive()) {
            $token->update(['revoked_at' => now()]);
            throw new HttpException(403, 'Account is inactive or locked.');
        }

        $token->update(['last_used_at' => now()]);
        Auth::setUser($user);
        $request->setUserResolver(fn () => $user);
        $request->attributes->set('auth_token', $token);

        return $next($request);
    }
}
