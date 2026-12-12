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
};

export default function DashboardView() {
  const { theme } = useAuthStore();
  const [range, setRange] = useState<DateRangePreset>('month');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [preset, setPreset] = useState<'all' | 'sales' | 'finance' | 'operations'>('all');

  const { data: res, isLoading, isFetching, refetch } = useDashboardSummaryQuery(
    range,
    fromDate,
    toDate
  );

  const summary = res?.data;
  const rawWidgets: DashboardWidget[] = summary
    ? Object.values(summary.widgets)
    : [];
  const widgetList = rawWidgets.filter((w) => {
    if (preset === 'sales') return ['enquiries', 'pending_quotations', 'bookings'].includes(w.key);
    if (preset === 'finance') return ['collections', 'receivables', 'payables', 'gst_summary', 'gross_margin'].includes(w.key);
    if (preset === 'operations') return ['bookings', 'upcoming_tours'].includes(w.key);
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

  const cardBg =
    theme === 'dark'
      ? 'bg-slate-900 border-slate-800 text-slate-100'
      : 'bg-white border-slate-200 text-slate-900 shadow-xs';

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
              <LayoutDashboard className="h-6 w-6 text-blue-500" />
              Executive Dashboard
            </h1>
            <p className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-x-2">
              <span>Permission-scoped KPI overview</span>
              {summary && (
                <span>· {formatDate(summary.from_utc)} to {formatDate(summary.to_utc)}</span>
              )}
              {summary?.revenue_basis && (
                <span
                  title={`Revenue basis: ${summary.revenue_basis}. Cancelled bookings excluded from confirmed counts; quotation totals are never revenue.`}
                  className="text-blue-400 cursor-help underline decoration-dotted whitespace-nowrap"
                >
                  · Basis: {summary.revenue_basis === 'invoiced_posted' ? 'Invoiced (Posted)' : summary.revenue_basis}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as 'all' | 'sales' | 'finance' | 'operations')}
              aria-label="Dashboard Preset"
              className={`px-3 py-1.5 rounded-xl border text-xs ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <option value="all">Executive Preset</option>
              <option value="sales">Sales Preset</option>
              <option value="finance">Finance Preset</option>
              <option value="operations">Operations Preset</option>
            </select>
            <button
              type="button"
              onClick={() => refetch()}
              className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => exportToExcelCSV('just-tours-dashboard', exportColumns, widgetList)}
              className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" /> Excel
            </button>
            <button
              type="button"
              onClick={() => exportToPDF('JUST Tours Dashboard Summary', 'just-tours-dashboard', exportColumns, widgetList)}
              className="px-3 py-1.5 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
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

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} variant="card" theme={theme} />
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
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${cardBg}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-medium text-slate-400">{w.label}</div>
                    <div className="mt-2 text-2xl font-bold font-mono">
                      {w.amount_inr !== undefined ? (
                        <MoneyText value={w.amount_inr} />
                      ) : (
                        w.count ?? 0
                      )}
                    </div>
                    {w.count !== undefined && w.amount_inr !== undefined && (
                      <div className="text-[11px] text-slate-400 font-mono mt-1">
                        {w.count} record(s)
                      </div>
                    )}
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/40 flex items-center justify-between text-xs">
                  <span className="text-slate-400">
                    {w.margin_percent !== undefined
                      ? `Margin: ${w.margin_percent}%`
                      : w.key === 'pending_quotations'
                      ? 'Pipeline (Non-Revenue)'
                      : 'Live transaction & GL KPI'}
                  </span>
                  <Link
                    to={w.drilldown}
                    className="text-blue-400 hover:text-blue-300 font-medium inline-flex items-center gap-1"
                  >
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
