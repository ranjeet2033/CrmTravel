import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { ScopeLevel, useAuthStore } from '../../store/authStore';

interface RequirePermissionProps {
  module: string;
  action?: string;
  scope?: ScopeLevel;
  platformAdminOnly?: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RequirePermission({
  module,
  action = 'view',
  scope,
  platformAdminOnly = false,
  children,
  fallback,
}: RequirePermissionProps) {
  const can = useAuthStore((s) => s.can);
  const isPlatformAdmin = useAuthStore((s) => Boolean(s.user?.is_platform_admin));
  const theme = useAuthStore((s) => s.theme);
  const isDark = theme === 'dark';

  if ((platformAdminOnly && !isPlatformAdmin) || !can(module, action, scope)) {
    if (fallback) return <>{fallback}</>;
    return (
      <div
        className={`rounded-2xl border p-10 text-center max-w-md mx-auto my-12 ${
          isDark ? 'border-slate-800 bg-slate-900' : 'border-slate-200 bg-white shadow-sm'
        }`}
      >
        <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className={`text-base font-bold font-display ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Access Denied</h2>
        <p className={`text-xs mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          {platformAdminOnly && !isPlatformAdmin ? (
            'Platform Super Admin access is required.'
          ) : (
            <>
              You do not have <span className={`font-mono ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>{module}.{action}</span> permission.
            </>
          )}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
