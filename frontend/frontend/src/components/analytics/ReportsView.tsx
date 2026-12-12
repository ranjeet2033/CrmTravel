import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, Download, FileText, BookmarkPlus, RefreshCw, Info } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import MoneyText from '../common/MoneyText';
import {
  useReportDefinitionsQuery,
  useReportQuery,
  useSavedReportsQuery,
  useSaveReportMutation,
} from '../../api/useStep13Api';
import { apiRequest } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

const REPORT_OPTIONS = [
  { key: 'lead-funnel', label: 'Lead Funnel (SCR-120)' },
  { key: 'source-conversion', label: 'Source Conversion (SCR-121)' },
  { key: 'quotation-pipeline', label: 'Quotation Pipeline (SCR-122)' },
  { key: 'bookings-summary', label: 'Bookings Summary (SCR-123)' },
  { key: 'agent-performance', label: 'Agent Performance (SCR-124)' },
  { key: 'customer-history', label: 'Customer History (SCR-125)' },
  { key: 'employee-performance', label: 'Employee Performance (SCR-126)' },
  { key: 'collections', label: 'Collections (SCR-127)' },
  { key: 'receivables', label: 'Receivables (SCR-128)' },
  { key: 'payables', label: 'Payables (SCR-129)' },
  { key: 'booking-profitability', label: 'Booking Profitability (SCR-130)' },
  { key: 'profit-loss', label: 'Profit & Loss (ACC-005)' },
  { key: 'balance-sheet', label: 'Balance Sheet (ACC-005)' },
  { key: 'cash-flow', label: 'Cash Flow (ACC-005)' },
];

type GenericRow = Record<string, string | number | null>;

export default function ReportsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [selectedKey, setSelectedKey] = useState('lead-funnel');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [bookingType, setBookingType] = useState('');
  const [presetName, setPresetName] = useState('');

  const { data: defsRes } = useReportDefinitionsQuery();
  const { data: savedRes } = useSavedReportsQuery();
  const saveMut = useSaveReportMutation();

  const { data: reportRes, isLoading, refetch, isFetching } = useReportQuery(selectedKey, {
    from: fromDate || undefined,
    to: toDate || undefined,
    booking_type: bookingType || undefined,
  });

  const rows = reportRes?.data?.rows || [];
  const summary = reportRes?.data?.summary || {};
  const revenueBasis = defsRes?.revenue_basis || 'invoiced_posted';
  const activeDef = defsRes?.data?.find((d) => d.key === selectedKey);

  const visibleReports = REPORT_OPTIONS.filter((opt) => {
    if (opt.key === 'booking-profitability') {
      return can('packages', 'reveal') || can('invoices', 'view');
    }
    return true;
  });

  const columns: ColumnDef<GenericRow>[] = useMemo(() => {
    if (rows.length === 0) return [];
    return Object.keys(rows[0]).map((k) => ({
      key: k,
      header: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      render: (r: GenericRow) => {
        const val = r[k];
        if (val === null || val === undefined) return <span className="text-slate-500">—</span>;
        if (
          typeof val === 'string' &&
          /^-?\d+\.\d{2}$/.test(val) &&
          !k.includes('percent') &&
          !k.includes('rate')
        ) {
          return <MoneyText amount={val} />;
        }
        return <span className="text-xs">{String(val)}</span>;
      },
    }));
  }, [rows]);

  const chartData = useMemo(() => {
    if (rows.length === 0) return [];
    return rows.slice(0, 12).map((r) => {
      const keys = Object.keys(r);
      const labelKey = keys[0];
      const numKey = keys.find((k) => k !== labelKey && !Number.isNaN(Number(r[k])));
      return {
        name: String(r[labelKey] ?? '—'),
        value: numKey ? Number(r[numKey]) : 0,
      };
    });
  }, [rows]);

  const handleAuditedExport = async (format: 'xlsx' | 'pdf') => {
    try {
      const sp = new URLSearchParams({ export: format });
      if (fromDate) sp.set('from', fromDate);
      if (toDate) sp.set('to', toDate);
      if (bookingType) sp.set('booking_type', bookingType);
      await apiRequest(`/reports/${selectedKey}?${sp.toString()}`);

      const exportCols = columns.map((c) => ({ key: c.key, header: c.header }));
      if (format === 'xlsx') {
        exportToExcelCSV(`report-${selectedKey}`, exportCols, rows);
      } else {
        exportToPDF(`report-${selectedKey}`, selectedKey.toUpperCase(), exportCols, rows);
      }
      addToast('success', `Exported ${selectedKey} (${format.toUpperCase()}) & audit-logged`);
    } catch (err) {
      addToast('error', err instanceof Error ? err.message : 'Export failed');
    }
  };

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm'
    : 'px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-500" />
            Reports & Financial Statements
          </h1>
          <p className="text-sm text-slate-400 flex items-center gap-1.5 mt-1">
            <span>SCR-120..132 · ACC-005 ·</span>
            <span
              title={`Configured in system_settings: ${revenueBasis}. Quotation totals are never revenue.`}
              className="inline-flex items-center gap-1 text-blue-400 cursor-help"
            >
              <Info className="w-3.5 h-3.5" /> Revenue Basis: {revenueBasis}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="px-3 py-2 rounded-lg border border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-slate-800"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => handleAuditedExport('xlsx')}
            className="px-3 py-2 rounded-lg border border-slate-700 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
          <button
            type="button"
            onClick={() => handleAuditedExport('pdf')}
            className="px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-medium inline-flex items-center gap-1.5 hover:bg-blue-500"
          >
            <FileText className="w-3.5 h-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className={cardClass}>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-xs text-slate-400 mb-1">Report</label>
            <select value={selectedKey} onChange={(e) => setSelectedKey(e.target.value)} className={`w-full ${inputClass}`}>
              {visibleReports.map((r) => (
                <option key={r.key} value={r.key}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">From Date</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={`w-full ${inputClass}`} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">To Date</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={`w-full ${inputClass}`} />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Booking Type</label>
            <select value={bookingType} onChange={(e) => setBookingType(e.target.value)} className={`w-full ${inputClass}`}>
              <option value="">All</option>
              <option value="b2c">B2C</option>
              <option value="b2b">B2B</option>
            </select>
          </div>
        </div>

        {activeDef && (
          <p className="text-xs text-slate-400 mt-3">
            Definition: {activeDef.calculation_definition}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Save filter preset name..."
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            className={`${inputClass} text-xs`}
          />
          <button
            type="button"
            onClick={async () => {
              if (!presetName.trim()) return;
              await saveMut.mutateAsync({
                report_key: selectedKey,
                name: presetName.trim(),
                filters_json: { from: fromDate, to: toDate, booking_type: bookingType },
              });
              setPresetName('');
              addToast('success', 'Report preset saved');
            }}
            className="px-3 py-2 rounded-lg bg-slate-800 text-slate-200 text-xs inline-flex items-center gap-1 hover:bg-slate-700"
          >
            <BookmarkPlus className="w-3.5 h-3.5" /> Save Preset
          </button>
          {(savedRes?.data || []).slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setSelectedKey(s.report_key);
                setFromDate(s.filters_json?.from || '');
                setToDate(s.filters_json?.to || '');
                setBookingType(s.filters_json?.booking_type || '');
              }}
              className="px-2.5 py-1 rounded-full bg-blue-600/15 text-blue-400 text-xs hover:bg-blue-600/25"
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {Object.keys(summary).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {Object.entries(summary).map(([k, v]) => (
            <div key={k} className={cardClass}>
              <div className="text-xs text-slate-400 capitalize">{k.replace(/_/g, ' ')}</div>
              <div className="text-lg font-bold mt-1">
                {typeof v === 'string' && /^-?\d+\.\d{2}$/.test(v) ? <MoneyText amount={v} /> : String(v ?? '—')}
              </div>
            </div>
          ))}
        </div>
      )}

      {chartData.length > 0 && (
        <div className={cardClass}>
          <h2 className="text-sm font-semibold mb-3">Visual Breakdown</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                <XAxis dataKey="name" stroke={isDark ? '#94a3b8' : '#475569'} fontSize={12} />
                <YAxis stroke={isDark ? '#94a3b8' : '#475569'} fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className={cardClass}>
        <DataTable
          title={visibleReports.find((r) => r.key === selectedKey)?.label || selectedKey}
          data={rows}
          columns={columns}
          isLoading={isLoading}
          exportFilename={`report-${selectedKey}`}
        />
      </div>
    </div>
  );
}
