import React from 'react';
import { getStatusMeta, StatusTone } from '../../constants/statuses';

const TONE_CLASSES: Record<StatusTone, string> = {
  emerald: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  sky: 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25',
  amber: 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25',
  rose: 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25',
  violet: 'bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/25',
  slate: 'bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/25',
};

interface StatusBadgeProps {
  status: string | null | undefined;
  className?: string;
}

export default function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const meta = getStatusMeta(status);
  const style = TONE_CLASSES[meta.tone];

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border capitalize ${style} ${className}`}
    >
      {meta.label}
    </span>
  );
}
