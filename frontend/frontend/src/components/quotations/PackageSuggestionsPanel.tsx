import React, { useMemo, useState } from 'react';
import { Check, Package as PackageIcon, Search, Sparkles } from 'lucide-react';
import { PackageRecord, usePackagesQuery } from '../../api/useStep6Api';
import { formatINR } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';

interface PackageSuggestionsPanelProps {
  selectedPackageId?: string;
  destinationHint?: string | null;
  durationDaysHint?: number | null;
  theme: 'dark' | 'light';
  actionLabel?: string;
  busy?: boolean;
  onSelect: (pkg: PackageRecord) => void;
}

export default function PackageSuggestionsPanel({
  selectedPackageId,
  destinationHint,
  durationDaysHint,
  theme,
  actionLabel = 'Select',
  busy = false,
  onSelect,
}: PackageSuggestionsPanelProps) {
  const isDark = theme === 'dark';
  const [query, setQuery] = useState('');
  const { data: pkgRes, isLoading } = usePackagesQuery({ page_size: 100 });
  const packages = pkgRes?.data || [];

  const ranked = useMemo(() => {
    const q = query.trim().toLowerCase();
    const destTokens = (destinationHint || '')
      .toLowerCase()
      .split(/[,/\-–|]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 3);

    return packages
      .filter((p) => {
        if (!q) return true;
        const destText = (p.destinations || []).map((d) => d.name).join(' ').toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.package_code.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          destText.includes(q)
        );
      })
      .map((p) => {
        const destHaystack = `${p.name} ${p.package_code} ${(p.destinations || []).map((d) => d.name).join(' ')}`.toLowerCase();
        let score = 0;
        const matchedDest = destTokens.some((tok) => destHaystack.includes(tok));
        if (matchedDest) score += 10;
        if (durationDaysHint && Math.abs(p.duration_days - durationDaysHint) <= 1) score += 4;
        if (p.status === 'active') score += 2;
        if ((p.days_count || 0) > 0) score += 1;
        return { pkg: p, score, isMatch: matchedDest };
      })
      .sort((a, b) => b.score - a.score || a.pkg.name.localeCompare(b.pkg.name));
  }, [packages, query, destinationHint, durationDaysHint]);

  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';
  const cardCls = isDark ? 'border-slate-800 bg-slate-950/60 hover:border-blue-500/60' : 'border-slate-200 bg-slate-50/70 hover:border-blue-400';

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search existing packages by name, code, or destination..."
          className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        />
      </div>

      {isLoading ? (
        <div className="py-4 text-center text-xs text-slate-400">Loading existing packages...</div>
      ) : ranked.length === 0 ? (
        <div className="py-4 text-center text-xs text-slate-400">
          {packages.length === 0
            ? 'No packages found yet. Create reusable packages under Packages to insert them here.'
            : 'No packages match your search.'}
        </div>
      ) : (
        <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
          {ranked.slice(0, 12).map(({ pkg, isMatch }) => {
            const selected = selectedPackageId === pkg.id;
            return (
              <div
                key={pkg.id}
                onClick={() => !busy && onSelect(pkg)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !busy) {
                    e.preventDefault();
                    onSelect(pkg);
                  }
                }}
                className={`p-2.5 rounded-xl border transition cursor-pointer flex flex-wrap items-center justify-between gap-2 ${
                  selected
                    ? 'border-blue-500 bg-blue-600/10'
                    : cardCls
                }`}
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                    <PackageIcon className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                    <span className="truncate">{pkg.name}</span>
                    {isMatch && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[9px] font-bold inline-flex items-center gap-0.5">
                        <Sparkles className="h-2.5 w-2.5" /> Best Match
                      </span>
                    )}
                    <StatusBadge status={pkg.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                    <span>{pkg.package_code}</span>
                    <span>· {pkg.duration_nights}N/{pkg.duration_days}D</span>
                    {pkg.meal_plan && <span>· {pkg.meal_plan}</span>}
                    {typeof pkg.days_count === 'number' && <span>· {pkg.days_count}d / {pkg.services_count || 0} svc</span>}
                    {pkg.destinations && pkg.destinations.length > 0 && (
                      <span className="font-sans">· {pkg.destinations.map((d) => d.name).join(', ')}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    {formatINR(pkg.selling_price || 0)}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold inline-flex items-center gap-1 ${
                      selected
                        ? 'bg-blue-600 text-white'
                        : isDark
                        ? 'bg-slate-800 text-slate-200'
                        : 'bg-white border border-slate-300 text-slate-700'
                    }`}
                  >
                    {selected ? (
                      <>
                        <Check className="h-3 w-3" /> Selected
                      </>
                    ) : (
                      actionLabel
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
