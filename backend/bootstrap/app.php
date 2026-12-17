<?php

use App\Http\Middleware\AuthTokenMiddleware;
use App\Http\Middleware\IdempotencyMiddleware;
use App\Http\Middleware\RequestIdMiddleware;
use App\Http\Middleware\RequirePermissionMiddleware;
use App\Http\Middleware\SecurityHeadersMiddleware;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*');
        $middleware->prepend(RequestIdMiddleware::class);
        $middleware->append(SecurityHeadersMiddleware::class);
        $middleware->alias([
            'auth.token' => AuthTokenMiddleware::class,
            'permission' => RequirePermissionMiddleware::class,
            'idempotent' => IdempotencyMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (Throwable $e, Request $request) {
            if (!$request->is('api/*') && !$request->expectsJson()) {
                return null;
            }

            $requestId = $request->header('X-Request-Id');

            if ($e instanceof ValidationException) {
                return response()->json([
                    'code' => 'VALIDATION_ERROR',
                    'message' => 'The given data was invalid.',
                    'field_errors' => $e->errors(),
                    'request_id' => $requestId,
                ], 422);
            }

            if ($e instanceof AuthenticationException) {
                return response()->json([
                    'code' => 'UNAUTHENTICATED',
                    'message' => 'Authentication required.',
                    'field_errors' => (object) [],
                    'request_id' => $requestId,
                ], 401);
            }

            if ($e instanceof AuthorizationException) {
                return response()->json([
                    'code' => 'FORBIDDEN',
                    'message' => $e->getMessage() ?: 'Forbidden.',
                    'field_errors' => (object) [],
                    'request_id' => $requestId,
                ], 403);
            }

            if ($e instanceof ModelNotFoundException) {
                return response()->json([
                    'code' => 'NOT_FOUND',
                    'message' => 'Resource not found.',
                    'field_errors' => (object) [],
                    'request_id' => $requestId,
                ], 404);
            }

            if ($e instanceof HttpExceptionInterface) {
                $status = $e->getStatusCode();
                $codeMap = [
                    400 => 'BAD_REQUEST',
                    401 => 'UNAUTHENTICATED',
                    403 => 'FORBIDDEN',
                    404 => 'NOT_FOUND',
                    409 => 'CONFLICT',
                    422 => 'UNPROCESSABLE_ENTITY',
                    429 => 'RATE_LIMITED',
                ];
                return response()->json([
                    'code' => $codeMap[$status] ?? 'HTTP_ERROR',
                    'message' => $e->getMessage() ?: 'Request failed.',
                    'field_errors' => (object) [],
                    'request_id' => $requestId,
                ], $status);
            }

            // Never expose stack traces
            return response()->json([
                'code' => 'INTERNAL_ERROR',
                'message' => 'An unexpected error occurred.',
                'field_errors' => (object) [],
                'request_id' => $requestId,
            ], 500);
        });
    })->create();
