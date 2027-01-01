<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\HttpException;

class RequirePermissionMiddleware
{
    public function handle(Request $request, Closure $next, string $module, string $action, ?string $scope = null): Response
    {
        $user = $request->user();
        if (!$user) {
            throw new HttpException(401, 'Authentication required.');
        }

        // Deny-by-default authorization (supports pipe-separated module alternatives e.g. invoices|quotations)
        $modules = explode('|', $module);
        $allowed = false;
        foreach ($modules as $mod) {
            if ($user->hasPermission(trim($mod), $action, $scope)) {
                $allowed = true;
                break;
            }
        }
        if (!$allowed) {
            throw new HttpException(403, "Forbidden: missing {$module}.{$action} permission.");
        }

        return $next($request);
    }
}
