<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private readonly AuthService $authService
    ) {}

    public function login(LoginRequest $request): JsonResponse
    {
        $identifier = $request->input('identifier') ?? $request->input('email');
        $result = $this->authService->login(
            $identifier,
            $request->input('password'),
            (string) $request->ip(),
            $request->userAgent()
        );

        return response()->json(['data' => $result]);
    }

    public function verifyOtp(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'challenge_id' => ['required', 'uuid'],
            'code' => ['required', 'string', 'size:6'],
        ]);

        $result = $this->authService->verifyOtp(
            $validated['challenge_id'],
            $validated['code'],
            (string) $request->ip(),
            $request->userAgent()
        );

        return response()->json(['data' => $result]);
    }

    public function refresh(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'refresh_token' => ['required', 'string'],
        ]);

        $result = $this->authService->refresh(
            $validated['refresh_token'],
            (string) $request->ip(),
            $request->userAgent()
        );

        return response()->json(['data' => $result]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->attributes->get('auth_token');
        if ($token) {
            $this->authService->logout($token);
        }

        return response()->json(['data' => ['message' => 'Logged out successfully.']]);
    }

    public function forgotPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'identifier' => ['required_without:email', 'string', 'max:191'],
            'email' => ['required_without:identifier', 'string', 'max:191'],
        ]);

        $identifier = $validated['identifier'] ?? $validated['email'];
        $result = $this->authService->forgotPassword($identifier);

        return response()->json(['data' => $result]);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'max:128', 'confirmed'],
        ]);

        $this->authService->resetPassword($validated['token'], $validated['password']);

        return response()->json(['data' => ['message' => 'Password reset successfully.']]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->authService->formatUserPayload($request->user()),
        ]);
    }
}
