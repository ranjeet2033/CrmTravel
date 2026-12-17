import React from 'react';
import { Inbox } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  actionLabel?: string;
  onAction?: () => void;
  action?: React.ReactNode;
  theme?: 'dark' | 'light';
}

export default function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
  action,
  theme,
}: EmptyStateProps) {
  const storeTheme = useAuthStore((s) => s.theme);
  const resolvedTheme = theme ?? storeTheme;
  return (
    <div
      className={`rounded-2xl border py-14 px-6 text-center flex flex-col items-center justify-center ${
        resolvedTheme === 'dark'
          ? 'bg-slate-900/50 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    >
      <div
        className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-3 ${
          resolvedTheme === 'dark' ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
        }`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold font-display">{title}</h3>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-sm">{description}</p>}
      {action ? (
        <div className="mt-4">{action}</div>
      ) : actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}
