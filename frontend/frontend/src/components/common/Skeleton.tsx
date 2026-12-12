import React from 'react';

interface SkeletonProps {
  variant?: 'line' | 'card' | 'table';
  rows?: number;
  className?: string;
  theme?: 'dark' | 'light';
}

export default function Skeleton({
  variant = 'line',
  rows = 4,
  className = '',
  theme = 'dark',
}: SkeletonProps) {
  const pulseBg = theme === 'dark' ? 'bg-slate-800' : 'bg-slate-200';
  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';

  if (variant === 'card') {
    return (
      <div className={`rounded-2xl border p-5 space-y-3 animate-pulse ${cardBg} ${className}`}>
        <div className={`h-3 w-24 rounded ${pulseBg}`} />
        <div className={`h-7 w-32 rounded ${pulseBg}`} />
        <div className={`h-3 w-20 rounded ${pulseBg}`} />
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className={`rounded-2xl border p-4 space-y-3 animate-pulse ${cardBg} ${className}`}>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4">
            <div className={`h-4 flex-1 rounded ${pulseBg}`} />
            <div className={`h-4 w-24 rounded ${pulseBg}`} />
            <div className={`h-4 w-20 rounded ${pulseBg}`} />
          </div>
        ))}
      </div>
    );
  }

  return <div className={`h-4 rounded animate-pulse ${pulseBg} ${className}`} />;
}
