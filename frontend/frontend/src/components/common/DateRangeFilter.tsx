import React from 'react';
import { Calendar } from 'lucide-react';

export type DateRangePreset = 'today' | 'week' | 'month' | 'fy' | 'custom';

interface DateRangeFilterProps {
  range: DateRangePreset;
  fromDate: string;
  toDate: string;
  onRangeChange: (range: DateRangePreset) => void;
  onCustomDatesChange: (from: string, to: string) => void;
  theme?: 'dark' | 'light';
}

const PRESETS: Array<{ value: DateRangePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'fy', label: 'Financial Year' },
  { value: 'custom', label: 'Custom' },
];

export default function DateRangeFilter({
  range,
  fromDate,
  toDate,
  onRangeChange,
  onCustomDatesChange,
  theme = 'dark',
}: DateRangeFilterProps) {
  const inputBg =
    theme === 'dark'
      ? 'bg-slate-950 border-slate-800 text-slate-100'
      : 'bg-white border-slate-300 text-slate-900';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className={`inline-flex items-center rounded-[10px] border p-1 ${
          theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#EBECE6]'
        }`}
      >
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => onRangeChange(p.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-display font-semibold transition-colors cursor-pointer ${
              range === p.value
                ? 'bg-[#17233F] text-[#D99A2B] shadow-xs'
                : theme === 'dark'
                ? 'text-slate-400 hover:text-slate-100'
                : 'text-[#4B5670] hover:text-[#17233F]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {range === 'custom' && (
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <input
            type="date"
            aria-label="From date"
            value={fromDate}
            onChange={(e) => onCustomDatesChange(e.target.value, toDate)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`}
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            aria-label="To date"
            value={toDate}
            onChange={(e) => onCustomDatesChange(fromDate, e.target.value)}
            className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono ${inputBg}`}
          />
        </div>
      )}
    </div>
  );
}
