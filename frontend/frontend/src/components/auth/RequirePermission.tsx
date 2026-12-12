import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { ScopeLevel, useAuthStore } from '../../store/authStore';

interface RequirePermissionProps {
  module: string;
  action?: string;
  scope?: ScopeLevel;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RequirePermission({
  module,
  action = 'view',
  scope,
  children,
  fallback,
}: RequirePermissionProps) {
  const can = useAuthStore((s) => s.can);

  if (!can(module, action, scope)) {
    if (fallback) return <>{fallback}</>;
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center max-w-md mx-auto my-12">
        <div className="h-12 w-12 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-base font-bold text-slate-100 font-display">Access Denied</h2>
        <p className="text-xs text-slate-400 mt-2">
          You do not have <span className="font-mono text-slate-300">{module}.{action}</span> permission.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
