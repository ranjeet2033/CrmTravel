<?php

namespace App\Http\Middleware;

use App\Models\IdempotencyKey;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class IdempotencyMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $key = $request->header('Idempotency-Key');
        if (!$key || !in_array($request->method(), ['POST', 'PUT', 'PATCH'], true)) {
            return $next($request);
        }

        $userId = $request->user()?->id;
        $path = $request->path();
        $requestHash = hash('sha256', $request->getContent());

        $existing = IdempotencyKey::where('key', $key)
            ->where('user_id', $userId)
            ->where('path', $path)
            ->where('expires_at', '>', now())
            ->first();

        if ($existing) {
            if (!hash_equals($existing->request_hash, $requestHash)) {
                throw new HttpException(409, 'Idempotency-Key reused with different request payload.');
            }

            return response($existing->response_body, $existing->response_status, [
                'Content-Type' => 'application/json',
                'X-Idempotent-Replay' => 'true',
            ]);
        }

        $response = $next($request);

        if ($response->getStatusCode() < 500) {
            IdempotencyKey::create([
                'key' => $key,
                'user_id' => $userId,
                'method' => $request->method(),
                'path' => $path,
                'request_hash' => $requestHash,
                'response_status' => $response->getStatusCode(),
                'response_body' => (string) $response->getContent(),
                'expires_at' => now()->addHours(24),
            ]);
        }

        return $response;
    }
}
