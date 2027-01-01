import React from 'react';
import { getStatusMeta, StatusTone } from '../../constants/statuses';

const TONE_CLASSES: Record<StatusTone, { badge: string; dot: string }> = {
  emerald: {
    badge: 'bg-[#E4F0EC] text-[#146356] border-[#C7E1D8] dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    dot: 'bg-[#146356] dark:bg-emerald-400',
  },
  sky: {
    badge: 'bg-[#EBF2FA] text-[#17233F] border-[#D0DFEF] dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    dot: 'bg-[#17233F] dark:bg-sky-400',
  },
  amber: {
    badge: 'bg-[#FBF1DD] text-[#B87F1B] border-[#EFDDAE] dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    dot: 'bg-[#D99A2B] dark:bg-amber-400',
  },
  rose: {
    badge: 'bg-[#F5E6E4] text-[#AE3B34] border-[#EAD0CD] dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    dot: 'bg-[#AE3B34] dark:bg-rose-400',
  },
  violet: {
    badge: 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
    dot: 'bg-violet-500',
  },
  slate: {
    badge: 'bg-[#F3F5F3] text-[#4B5670] border-[#DFE1DA] dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30',
    dot: 'bg-[#8991A5]',
  },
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
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono text-[10.5px] font-semibold border tracking-wide uppercase whitespace-nowrap ${style.badge} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${style.dot}`} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
