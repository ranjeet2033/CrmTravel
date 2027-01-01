import React from 'react';
import { useAuthStore } from '../../store/authStore';

export interface ModuleTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
}

interface ModuleTabsProps<T extends string = string> {
  tabs: readonly ModuleTabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
  className?: string;
}

export default function ModuleTabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  className = '',
}: ModuleTabsProps<T>) {
  const isDark = useAuthStore((s) => s.theme) === 'dark';

  return (
    <div
      role="tablist"
      className={`rounded-[14px] border px-3 pt-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar ${
        isDark
          ? 'bg-slate-900 border-slate-800 shadow-lg shadow-black/20'
          : 'bg-white border-[#EBECE6] shadow-[0_1px_2px_rgba(23,35,63,0.04),0_6px_18px_rgba(23,35,63,0.04)]'
      } ${className}`}
    >
      {tabs.map((item) => {
        const Icon = item.icon;
        const active = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-display whitespace-nowrap shrink-0 border-b-2 -mb-px transition-all cursor-pointer ${
              active
                ? isDark
                  ? 'border-[#D99A2B] text-amber-400 font-bold'
                  : 'border-[#D99A2B] text-[#17233F] font-bold'
                : isDark
                ? 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-700 font-medium'
                : 'border-transparent text-[#4B5670] hover:text-[#17233F] hover:border-[#DFE1DA] font-medium'
            }`}
          >
            {Icon && (
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  active ? 'text-[#D99A2B]' : isDark ? 'text-slate-400' : 'text-[#8991A5]'
                }`}
              />
            )}
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                  active
                    ? isDark
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-[#FBF1DD] text-[#B87F1B]'
                    : isDark
                    ? 'bg-slate-800 text-slate-400'
                    : 'bg-[#F3F5F3] text-[#4B5670]'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
