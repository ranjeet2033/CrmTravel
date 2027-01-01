import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  RefreshCw,
  Download,
  FileText,
  ArrowUpRight,
  TrendingUp,
  Briefcase,
  Plane,
  Wallet,
  Receipt,
  AlertTriangle,
  Users,
  Calendar,
} from 'lucide-react';
import DateRangeFilter, { DateRangePreset } from '../common/DateRangeFilter';
import MoneyText from '../common/MoneyText';
import Skeleton from '../common/Skeleton';
import EmptyState from '../common/EmptyState';
import { DashboardWidget, useDashboardSummaryQuery } from '../../api/useStep2Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

const WIDGET_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  enquiries: TrendingUp,
  pending_quotations: FileText,
  bookings: Briefcase,
  upcoming_tours: Plane,
  collections: Wallet,
  receivables: Receipt,
  payables: Receipt,
  gst_summary: Receipt,
  gross_margin: TrendingUp,
  active_staff: Users,
  pending_leaves: Calendar,
};

export default function DashboardView() {
  const { theme, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [range, setRange] = useState<DateRangePreset>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [preset, setPreset] = useState<'all' | 'sales' | 'finance' | 'operations' | 'hr'>('all');

  const { data: res, isLoading, isError, error, isFetching, refetch } = useDashboardSummaryQuery(
    range,
    fromDate,
    toDate
  );

  const summary = res?.data;
  const hasFinancialAccess = Boolean(summary?.has_financial_access);
  const rawWidgets: DashboardWidget[] = summary ? Object.values(summary.widgets) : [];
  const hasSalesWidgets = rawWidgets.some((w) => ['enquiries', 'pending_quotations', 'bookings'].includes(w.key));
  const hasOpsWidgets = rawWidgets.some((w) => ['bookings', 'upcoming_tours'].includes(w.key));
  const hasHrWidgets = rawWidgets.some((w) => ['active_staff', 'pending_leaves'].includes(w.key));
  const widgetList = rawWidgets.filter((w) => {
    if (preset === 'sales') return ['enquiries', 'pending_quotations', 'bookings'].includes(w.key);
    if (preset === 'finance') return ['collections', 'receivables', 'payables', 'gst_summary', 'gross_margin'].includes(w.key);
    if (preset === 'operations') return ['bookings', 'upcoming_tours'].includes(w.key);
    if (preset === 'hr') return ['active_staff', 'pending_leaves'].includes(w.key);
    return true;
  });

  const exportColumns = [
    { key: 'label', label: 'KPI Widget' },
    {
      key: 'count',
      label: 'Count',
      accessor: (w: DashboardWidget) => (w.count !== undefined ? w.count : '—'),
    },
    {
      key: 'amount_inr',
      label: 'Amount (INR)',
      accessor: (w: DashboardWidget) => w.amount_inr ?? '—',
    },
    { key: 'drilldown', label: 'Route' },
  ];

  const cardBg = isDark
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-[#EBECE6] text-[#17233F] shadow-[0_1px_2px_rgba(23,35,63,0.04),0_8px_24px_rgba(23,35,63,0.05)]';
  const mutedText = isDark ? 'text-slate-400' : 'text-[#4B5670]';
  const linkColor = isDark ? 'text-amber-400 hover:text-amber-300' : 'text-[#B87F1B] hover:text-[#17233F]';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold font-display flex items-center gap-2.5 tracking-tight">
              <LayoutDashboard className="h-6 w-6 text-[#D99A2B]" />
              Executive Dashboard
            </h1>
            <p className={`text-xs mt-1 flex flex-wrap items-center gap-x-2 ${mutedText}`}>
              <span>Permission-scoped KPI overview</span>
              {summary && (
                <span className="font-mono">
                  · {formatDate(summary.from_utc)} to {formatDate(summary.to_utc)}
                </span>
              )}
              {summary?.revenue_basis && (
                <span
                  title={`Revenue basis: ${summary.revenue_basis}. Cancelled bookings excluded from confirmed counts; quotation totals are never revenue.`}
                  className={`cursor-help underline decoration-dotted whitespace-nowrap font-mono ${
                    isDark ? 'text-amber-400' : 'text-[#146356]'
                  }`}
                >
                  · Basis: {summary.revenue_basis === 'invoiced_posted' ? 'Invoiced (Posted)' : summary.revenue_basis}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as 'all' | 'sales' | 'finance' | 'operations' | 'hr')}
              aria-label="Dashboard Preset"
              className={`px-3 py-1.5 rounded-xl border text-xs ${
                isDark ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-300 text-slate-700'
              }`}
            >
              <option value="all">Executive Preset</option>
              {hasSalesWidgets && <option value="sales">Sales Preset</option>}
              {hasFinancialAccess && <option value="finance">Finance Preset</option>}
              {hasOpsWidgets && <option value="operations">Operations Preset</option>}
              {hasHrWidgets && <option value="hr">HR Preset</option>}
            </select>
            <button
              type="button"
              onClick={() => refetch()}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                if (widgetList.length === 0) {
                  addToast('No KPI widgets to export.', 'info');
                  return;
                }
                exportToExcelCSV('just-tours-dashboard', exportColumns, widgetList);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Download className="h-3.5 w-3.5" /> Excel
            </button>
            <button
              type="button"
              onClick={() => {
                if (widgetList.length === 0) {
                  addToast('No KPI widgets to export.', 'info');
                  return;
                }
                exportToPDF('JUST Tours Dashboard Summary', 'just-tours-dashboard', exportColumns, widgetList);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
              }`}
            >
              <FileText className="h-3.5 w-3.5" /> PDF
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end">
          <DateRangeFilter
            range={range}
            fromDate={fromDate}
            toDate={toDate}
            onRangeChange={setRange}
            onCustomDatesChange={(f, t) => {
              setFromDate(f);
              setToDate(t);
            }}
            theme={theme}
          />
        </div>
      </div>

      {isError ? (
        <div
          className={`rounded-2xl border p-5 text-xs flex items-center justify-between gap-3 ${
            isDark ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error instanceof Error ? error.message : 'Failed to load dashboard KPIs.'}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-500"
          >
            Retry
          </button>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx}>
              <Skeleton variant="card" theme={theme} />
            </div>
          ))}
        </div>
      ) : widgetList.length === 0 ? (
        <EmptyState
          title="No dashboard widgets available"
          description="Your current role does not have view permissions for operational or financial KPIs."
          theme={theme}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {widgetList.map((w) => {
            const Icon = WIDGET_ICONS[w.key] || LayoutDashboard;
            return (
              <div
                key={w.key}
                className={`rounded-[14px] border p-5 flex flex-col justify-between gap-4 transition-all hover:border-[#D99A2B]/60 ${cardBg}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className={`font-mono text-[10.5px] uppercase tracking-wider font-semibold ${mutedText}`}>{w.label}</div>
                    <div className="mt-2.5 text-2xl font-bold font-display tracking-tight">
                      {w.amount_inr !== undefined ? <MoneyText value={w.amount_inr} /> : w.count ?? 0}
                    </div>
                    {w.count !== undefined && w.amount_inr !== undefined && (
                      <div className={`text-[11px] font-mono mt-1 ${mutedText}`}>{w.count} record(s)</div>
                    )}
                  </div>
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${isDark ? 'bg-amber-500/15 text-amber-400' : 'bg-[#17233F] text-[#D99A2B]'}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div
                  className={`pt-3 border-t flex items-center justify-between text-xs ${
                    isDark ? 'border-slate-800/40' : 'border-[#EBECE6]'
                  }`}
                >
                  <span className={mutedText}>
                    {w.margin_percent !== undefined
                      ? `Margin: ${w.margin_percent}%`
                      : w.key === 'pending_quotations'
                      ? 'Pipeline (Non-Revenue)'
                      : 'Live transaction & GL KPI'}
                  </span>
                  <Link to={w.drilldown} className={`${linkColor} font-semibold inline-flex items-center gap-1`}>
                    View Details <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
