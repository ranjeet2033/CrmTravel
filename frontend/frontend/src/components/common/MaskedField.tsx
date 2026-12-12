import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface MaskedFieldProps {
  value: string | null | undefined;
  visibleChars?: number;
  className?: string;
}

export default function MaskedField({ value, visibleChars = 4, className = '' }: MaskedFieldProps) {
  const [revealed, setRevealed] = useState(false);

  if (!value) return <span className="text-slate-400">—</span>;

  const masked =
    value.length <= visibleChars
      ? '••••'
      : '•'.repeat(Math.max(4, value.length - visibleChars)) + value.slice(-visibleChars);

  return (
    <span className={`inline-flex items-center gap-1.5 font-mono text-xs ${className}`}>
      <span>{revealed ? value : masked}</span>
      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        aria-label={revealed ? 'Hide sensitive value' : 'Reveal sensitive value'}
        className="p-0.5 rounded hover:bg-slate-800/50 text-slate-400 hover:text-slate-200 cursor-pointer"
      >
        {revealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
      </button>
    </span>
  );
}
