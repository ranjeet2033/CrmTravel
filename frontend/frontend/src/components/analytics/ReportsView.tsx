import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BarChart3, Download, FileText, BookmarkPlus, RefreshCw, Info, RotateCcw, Search } from 'lucide-react';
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

type ReportGroup = 'all' | 'sales' | 'bookings' | 'finance' | 'partners';

const REPORT_OPTIONS: Array<{ key: string; label: string; group: Exclude<ReportGroup, 'all'> }> = [
  { key: 'lead-funnel', label: 'Lead Funnel', group: 'sales' },
  { key: 'leads-detailed', label: 'Leads Detailed Register', group: 'sales' },
  { key: 'source-conversion', label: 'Source Conversion', group: 'sales' },
  { key: 'quotation-pipeline', label: 'Quotation Pipeline', group: 'sales' },
  { key: 'bookings-summary', label: 'Bookings Summary', group: 'bookings' },
  { key: 'bookings-detailed', label: 'Bookings Detailed Register', group: 'bookings' },
  { key: 'booking-profitability', label: 'Booking Profitability', group: 'bookings' },
  { key: 'agent-performance', label: 'Agent Performance', group: 'partners' },
  { key: 'customer-history', label: 'Customer History', group: 'partners' },
  { key: 'employee-performance', label: 'Staff Performance & Activity', group: 'partners' },
  { key: 'collections', label: 'Collections', group: 'finance' },
  { key: 'receivables', label: 'Receivables & Ageing', group: 'finance' },
  { key: 'payables', label: 'Supplier Payables', group: 'finance' },
  { key: 'profit-loss', label: 'Profit & Loss', group: 'finance' },
  { key: 'balance-sheet', label: 'Balance Sheet', group: 'finance' },
  { key: 'cash-flow', label: 'Cash Flow', group: 'finance' },
];

type GenericRow = Record<string, string | number | null>;

export default function ReportsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [searchParams, setSearchParams] = useSearchParams();

  const urlGroup = (searchParams.get('group') as ReportGroup) || 'all';
  const urlReport = searchParams.get('report');

  const visibleReports = REPORT_OPTIONS.filter((opt) => {
    if (opt.key === 'booking-profitability') return can('packages', 'reveal') || can('invoices', 'view');
    if (['lead-funnel', 'leads-detailed', 'source-conversion'].includes(opt.key)) return can('leads', 'view');
    if (opt.key === 'quotation-pipeline') return can('quotations', 'view');
    if (['bookings-summary', 'bookings-detailed'].includes(opt.key)) return can('bookings', 'view');
    if (['collections', 'receivables', 'payables', 'profit-loss', 'balance-sheet', 'cash-flow'].includes(opt.key)) {
      return can('invoices', 'view') || can('payments', 'view');
    }
    if (opt.key === 'agent-performance') return can('agents', 'view');
    if (opt.key === 'customer-history') return can('customers', 'view');
    if (opt.key === 'employee-performance') return can('users', 'view') || can('leads', 'view');
    return true;
  });

  const selectedGroup = (['all', 'sales', 'bookings', 'finance', 'partners'] as const).includes(urlGroup) ? urlGroup : 'all';
  const groupReports = visibleReports.filter((report) => selectedGroup === 'all' || report.group === selectedGroup);
  const selectedKey = groupReports.find((report) => report.key === urlReport)?.key
    ?? groupReports[0]?.key
    ?? visibleReports[0]?.key
    ?? 'bookings-detailed';
  const [tableSearch, setTableSearch] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [bookingType, setBookingType] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [destFilter, setDestFilter] = useState('');
  const [ownerFilter, setOwnerFilter] = useState('');
  const [presetName, setPresetName] = useState('');

  const { data: defsRes } = useReportDefinitionsQuery();
  const { data: savedRes } = useSavedReportsQuery();
  const saveMut = useSaveReportMutation();

  const { data: reportRes, isLoading, isError, error, refetch, isFetching } = useReportQuery(selectedKey, {
    from: fromDate || undefined,
    to: toDate || undefined,
    booking_type: bookingType || undefined,
    status: statusFilter || undefined,
  });

  const rows = reportRes?.data?.rows || [];
  const summary = reportRes?.data?.summary || {};
  const revenueBasis = defsRes?.revenue_basis || 'invoiced_posted';
  const activeDef = defsRes?.data?.find((d) => d.key === selectedKey);

  const destOptions = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => {
      const d = String(r.destination ?? '').trim();
      if (d && d !== '—') s.add(d);
    });
    return Array.from(s).sort();
  }, [rows]);

  const ownerOptions = useMemo(() => {
    const s = new Set<string>();
    rows.forEach((r) => {
      const o = String(r.assigned_to ?? '').trim();
      if (o && o !== '—') s.add(o);
    });
    return Array.from(s).sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    return rows.filter((r) => {
      if (selectedKey === 'booking-profitability') {
        if (destFilter && String(r.destination ?? '') !== destFilter) return false;
        if (ownerFilter && String(r.assigned_to ?? '') !== ownerFilter) return false;
      }
      if (!q) return true;
      return Object.values(r).some((v) => v !== null && v !== undefined && String(v).toLowerCase().includes(q));
    });
  }, [rows, tableSearch, selectedKey, destFilter, ownerFilter]);

  const marginTotals = useMemo(() => filteredRows.reduce((totals, row) => ({
    buying: totals.buying + Math.round(Number(row.direct_cost ?? 0) * 100),
    selling: totals.selling + Math.round(Number(row.net_selling_value ?? 0) * 100),
    profit: totals.profit + Math.round(Number(row.gross_margin ?? 0) * 100),
  }), { buying: 0, selling: 0, profit: 0 }), [filteredRows]);

  const columns: ColumnDef<GenericRow>[] = useMemo(() => {
    if (rows.length === 0) return [];
    if (selectedKey === 'booking-profitability') {
      return [
        {
          key: 'booking_no',
          header: 'Query / Booking ID',
          render: (r: GenericRow) => (
            <div>
              <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">{String(r.booking_no ?? '—')}</div>
              <div className="text-[11px] text-slate-400">
                {r.query_id && r.query_id !== r.booking_no ? `${r.query_id} · ` : ''}{String(r.booking_date ?? '')}
              </div>
            </div>
          ),
        },
        {
          key: 'party',
          header: 'Client',
          render: (r: GenericRow) => (
            <div>
              <div className="text-xs font-semibold">{String(r.party ?? '—')}</div>
              {r.client_mobile ? <div className="text-[11px] text-slate-400">{String(r.client_mobile)}</div> : null}
              {r.client_email ? <div className="text-[11px] text-slate-400">{String(r.client_email)}</div> : null}
            </div>
          ),
        },
        {
          key: 'source',
          header: 'Source',
          render: (r: GenericRow) => <span className="text-xs">{String(r.source ?? 'Direct')}</span>,
        },
        {
          key: 'package_name',
          header: 'Package',
          render: (r: GenericRow) => <span className="text-xs max-w-[200px] block truncate" title={String(r.package_name ?? '')}>{String(r.package_name ?? '—')}</span>,
        },
        {
          key: 'destination',
          header: 'Destination',
          render: (r: GenericRow) => (
            <span className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-medium ${isDark ? 'bg-indigo-500/15 text-indigo-300' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'}`}>
              {String(r.destination ?? '—')}
            </span>
          ),
        },
        {
          key: 'pax',
          header: 'Pax',
          render: (r: GenericRow) => <span className="text-xs font-mono font-semibold">{String(r.pax ?? 0)}</span>,
        },
        {
          key: 'direct_cost',
          header: 'Buying',
          render: (r: GenericRow) => (
            <div title={`Service: ${r.service_cost ?? '0.00'} | Expense: ${r.expense_cost ?? '0.00'}`}>
              <MoneyText amount={String(r.direct_cost ?? '0.00')} />
            </div>
          ),
        },
        {
          key: 'net_selling_value',
          header: 'Selling',
          render: (r: GenericRow) => <MoneyText amount={String(r.net_selling_value ?? '0.00')} />,
        },
        {
          key: 'gross_margin',
          header: 'Profit',
          render: (r: GenericRow) => {
            const val = Number(r.gross_margin ?? 0);
            return (
              <div className="flex items-center gap-1.5">
                <span className={val >= 0 ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-rose-600 dark:text-rose-400 font-semibold'}>
                  <MoneyText amount={String(r.gross_margin ?? '0.00')} />
                </span>
                <span className="text-[10px] font-mono text-slate-400">({String(r.margin_percent ?? '0.00')}%)</span>
              </div>
            );
          },
        },
        {
          key: 'assigned_to',
          header: 'Assigned To',
          render: (r: GenericRow) => <span className="text-xs">{String(r.assigned_to ?? '—')}</span>,
        },
      ];
    }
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
        if (k.includes('percent') || k.includes('rate')) {
          return <span className="text-xs font-mono font-semibold">{val}%</span>;
        }
        return (
          <span className={`text-xs ${k.includes('date') || k.endsWith('_at') ? 'whitespace-nowrap' : ''}`}>
            {String(val)}
          </span>
        );
      },
    }));
  }, [rows, selectedKey, isDark]);

  const chartData = useMemo(() => {
    if (filteredRows.length === 0) return [];
    const keys = Object.keys(filteredRows[0]);
    const labelKey =
      keys.find(
        (k) =>
          k === 'account_name' ||
          k === 'stage' ||
          k === 'source' ||
          k === 'status' ||
          k.includes('name') ||
          k === 'booking_no'
      ) || keys[0];
    const numKey = keys.find(
      (k) =>
        k !== labelKey &&
        !k.includes('mobile') &&
        !k.includes('phone') &&
        !k.includes('code') &&
        !k.endsWith('_no') &&
        filteredRows.some((r) => r[k] !== null && r[k] !== '' && !Number.isNaN(Number(r[k])))
    );
    if (!numKey) return [];
    return filteredRows.slice(0, 12).map((r) => ({
      name: String(r[labelKey] ?? '—'),
      value: Number(r[numKey] ?? 0),
    }));
  }, [filteredRows]);

  const handleAuditedExport = async (format: 'xlsx' | 'pdf') => {
    if (filteredRows.length === 0) {
      addToast('No report rows to export', 'info');
      return;
    }
    try {
      const sp = new URLSearchParams({ export: format });
      if (fromDate) sp.set('from', fromDate);
      if (toDate) sp.set('to', toDate);
      if (bookingType) sp.set('booking_type', bookingType);
      if (statusFilter) sp.set('status', statusFilter);
      if (tableSearch.trim()) sp.set('search', tableSearch.trim());
      if (selectedKey === 'booking-profitability' && destFilter) sp.set('destination', destFilter);
      if (selectedKey === 'booking-profitability' && ownerFilter) sp.set('assigned_to', ownerFilter);
      const exported = await apiRequest<{ data: { rows: GenericRow[] } }>(`/reports/${selectedKey}?${sp.toString()}`);

      const exportCols = columns.map((c) => ({ key: c.key, label: c.header || c.key }));
      const exportRows = exported.data.rows.map((r) =>
        Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? '']))
      ) as Record<string, string | number>[];
      if (format === 'xlsx') {
        exportToExcelCSV(`report-${selectedKey}`, exportCols, exportRows);
      } else {
        exportToPDF(selectedKey.toUpperCase(), `report-${selectedKey}`, exportCols, exportRows);
      }
      addToast(`Exported ${selectedKey} (${format.toUpperCase()}) & audit-logged`, 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Export failed', 'error');
    }
  };

  const cardClass = isDark
    ? 'bg-slate-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 text-slate-100 shadow-lg shadow-black/20'
    : 'bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';
  const subtleBtnClass = isDark
    ? 'px-3 py-2 rounded-xl border border-slate-700 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-800 cursor-pointer transition-colors'
    : 'px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 cursor-pointer transition-colors';

  const hasFilters = Boolean(fromDate || toDate || bookingType || statusFilter || destFilter || ownerFilter || tableSearch);
  const formattedBasis = revenueBasis.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

  const summaryEntries = Object.entries(summary);
  const metricSummaryEntries = summaryEntries.filter(
    ([k, v]) => k !== 'note' && (typeof v === 'number' || (typeof v === 'string' && v.length <= 28))
  );
  const noteSummaryEntries = summaryEntries.filter(
    ([k, v]) => !metricSummaryEntries.some(([mk]) => mk === k) && v !== null && v !== undefined && String(v).trim() !== ''
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 shrink-0">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <span>{visibleReports.find((r) => r.key === selectedKey)?.label || 'Reports & Financial Statements'}</span>
          </h1>
          <div className={`text-xs sm:text-sm flex flex-wrap items-center gap-2 mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            <span className="font-medium capitalize">
              {selectedGroup === 'sales'
                ? 'Sales & Leads'
                : selectedGroup === 'bookings'
                ? 'Bookings & Margin'
                : selectedGroup === 'finance'
                ? 'Finance & Accounts'
                : selectedGroup === 'partners'
                ? 'Partners & Team'
                : 'All Reports'}
            </span>
            <span>· Operational, sales, partner &amp; financial analytics</span>
            <span
              title={`Configured in system settings: ${revenueBasis}. Quotation totals are never revenue.`}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium cursor-help ${
                isDark ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}
            >
              <Info className="w-3 h-3" /> Basis: {formattedBasis}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button type="button" onClick={() => refetch()} className={subtleBtnClass}>
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button type="button" disabled={isFetching || !filteredRows.length} onClick={() => handleAuditedExport('xlsx')} className={subtleBtnClass}>
            <Download className="w-3.5 h-3.5" /> Export Excel
          </button>
          <button
            type="button"
            disabled={isFetching || !filteredRows.length}
            onClick={() => handleAuditedExport('pdf')}
            className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-blue-500 shadow-sm cursor-pointer transition-colors"
          >
            <FileText className="w-3.5 h-3.5" /> Export PDF
          </button>
        </div>
      </div>

      <div className={cardClass}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label className={labelClass}>From Date</label>
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={`w-full ${inputClass}`} />
          </div>
          <div>
            <label className={labelClass}>To Date</label>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={`w-full ${inputClass}`} />
          </div>
          {selectedKey === 'booking-profitability' ? (
            <>
              <div>
                <label className={labelClass}>Destination</label>
                <select value={destFilter} onChange={(e) => setDestFilter(e.target.value)} className={`w-full ${inputClass}`}>
                  <option value="">All Destinations</option>
                  {destOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Assigned To</label>
                <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)} className={`w-full ${inputClass}`}>
                  <option value="">All Users</option>
                  {ownerOptions.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className={labelClass}>Booking Type</label>
                <select value={bookingType} onChange={(e) => setBookingType(e.target.value)} className={`w-full ${inputClass}`}>
                  <option value="">All</option>
                  <option value="b2c">B2C</option>
                  <option value="b2b">B2B</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Status Filter</label>
                <input
                  type="text"
                  placeholder="e.g. confirmed, posted"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={`w-full ${inputClass}`}
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {activeDef ? <span>{activeDef.calculation_definition}</span> : null}
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <input
              type="text"
              placeholder="Save filter preset..."
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className={`${inputClass} text-xs py-1.5 w-44`}
            />
            <button
              type="button"
              disabled={saveMut.isPending || !presetName.trim()}
              onClick={async () => {
                if (!presetName.trim()) return;
                try {
                  await saveMut.mutateAsync({
                    report_key: selectedKey,
                    name: presetName.trim(),
                    filters_json: { from: fromDate, to: toDate, booking_type: bookingType, status: statusFilter, destination: destFilter, assigned_to: ownerFilter, search: tableSearch },
                  });
                  setPresetName('');
                  addToast('Report preset saved', 'success');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to save report preset', 'error');
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 ${
                isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-white text-slate-800 border border-slate-300 hover:bg-slate-50'
              }`}
            >
              <BookmarkPlus className="w-3.5 h-3.5" /> {saveMut.isPending ? 'Saving...' : 'Save Preset'}
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setFromDate('');
                  setToDate('');
                  setBookingType('');
                  setStatusFilter('');
                  setDestFilter('');
                  setOwnerFilter('');
                  setTableSearch('');
                }}
                className={subtleBtnClass}
              >
                <RotateCcw className="w-3.5 h-3.5" /> Clear
              </button>
            )}
          </div>
        </div>
        {(savedRes?.data || []).length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">Saved:</span>
            {(savedRes?.data || []).slice(0, 8).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  const report = visibleReports.find((option) => option.key === s.report_key);
                  if (!report) return;
                  setSearchParams({ group: report.group, report: report.key });
                  setDestFilter(s.filters_json?.destination || '');
                  setOwnerFilter(s.filters_json?.assigned_to || '');
                  setTableSearch(s.filters_json?.search || '');
                  setFromDate(s.filters_json?.from || '');
                  setToDate(s.filters_json?.to || '');
                  setBookingType(s.filters_json?.booking_type || '');
                  setStatusFilter(s.filters_json?.status || '');
                }}
                className={`px-2.5 py-1 rounded-full text-xs cursor-pointer ${
                  isDark ? 'bg-blue-600/15 text-blue-400 hover:bg-blue-600/25' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                }`}
              >
                {s.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {isError && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            isDark ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {error instanceof Error ? error.message : 'Failed to load report data'}
        </div>
      )}

      {selectedKey === 'booking-profitability' && !isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-md">
            <div className="text-xs font-semibold uppercase tracking-wider text-blue-100">Total Buying</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1.5 font-mono">
              <MoneyText amount={(marginTotals.buying / 100).toFixed(2)} />
            </div>
            <div className="text-[11px] text-blue-100/90 mt-1">{filteredRows.length} bookings</div>
          </div>
          <div className="rounded-2xl p-4 sm:p-5 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-100">Total Selling</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1.5 font-mono">
              <MoneyText amount={(marginTotals.selling / 100).toFixed(2)} />
            </div>
            <div className="text-[11px] text-emerald-100/90 mt-1">Net selling value across bookings</div>
          </div>
          <div className={`rounded-2xl p-4 sm:p-5 text-white shadow-md ${
            marginTotals.profit >= 0
              ? 'bg-gradient-to-br from-amber-500 to-orange-600'
              : 'bg-gradient-to-br from-rose-600 to-red-700'
          }`}>
            <div className="text-xs font-semibold uppercase tracking-wider text-white/90">Total Profit</div>
            <div className="text-2xl sm:text-3xl font-extrabold mt-1.5 font-mono">
              <MoneyText amount={(marginTotals.profit / 100).toFixed(2)} />
            </div>
            <div className="text-[11px] text-white/90 mt-1">Selling − Buying (Direct Cost)</div>
          </div>
        </div>
      ) : metricSummaryEntries.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {metricSummaryEntries.map(([k, v]) => (
            <div key={k} className={`${cardClass} border-l-4 border-l-blue-500`}>
              <div className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {k.replace(/_inr$/i, ' (INR)').replace(/_/g, ' ')}
              </div>
              <div className="text-xl sm:text-2xl font-bold mt-1.5">
                {typeof v === 'string' && /^-?\d+\.\d{2}$/.test(v) ? (
                  <MoneyText amount={v} />
                ) : k.includes('percent') || k.includes('rate') ? (
                  `${v ?? 0}%`
                ) : (
                  String(v ?? '—')
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {noteSummaryEntries.map(([k, v]) => (
        <div
          key={k}
          className={`rounded-xl border px-4 py-2.5 text-xs flex items-center gap-2 ${
            isDark ? 'bg-blue-950/30 border-blue-800/80 text-blue-300' : 'bg-blue-50/80 border-blue-200 text-blue-800'
          }`}
        >
          <Info className="w-4 h-4 shrink-0" />
          <span>{String(v)}</span>
        </div>
      ))}

      {selectedKey === 'profit-loss' && !isLoading && (() => {
        const incomeRows = rows.filter((r) => String(r.account_type) === 'income');
        const expenseRows = rows.filter((r) => String(r.account_type) === 'expense');
        const totalInc = String(summary.total_income ?? '0.00');
        const totalExp = String(summary.total_expense ?? '0.00');
        const netVal = String(summary.net_profit ?? '0.00');
        const isProfit = Number(netVal) >= 0;
        return (
          <div className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold">Profit &amp; Loss Statement</h2>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Reconciled to posted General Ledger journals · Basis: {String(summary.revenue_basis ?? revenueBasis)}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isProfit
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                }`}
              >
                {String(summary.status_label ?? (isProfit ? 'Net Profit' : 'Net Loss'))}
                {summary.net_margin_percent !== undefined ? ` (${summary.net_margin_percent}%)` : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Income Section */}
              <div className={`rounded-xl border p-4 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-emerald-200/80 bg-emerald-50/30'}`}>
                <div className="flex items-center justify-between border-b pb-2 mb-3 border-inherit">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Income / Revenue Accounts
                  </span>
                  <span className="text-sm font-bold font-mono text-emerald-600 dark:text-emerald-400">
                    <MoneyText amount={totalInc} />
                  </span>
                </div>
                {incomeRows.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">No posted income entries in this date range.</p>
                ) : (
                  <div className="space-y-2">
                    {incomeRows.map((r) => (
                      <div key={String(r.account_code)} className="flex items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-mono text-slate-400 mr-2">{r.account_code}</span>
                          <span className="font-medium">{r.account_name}</span>
                          <span className="text-[11px] text-slate-400 ml-1.5">({r.entries_count ?? 0} entries)</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-slate-400 font-mono">{r.share_percent ?? 0}%</span>
                          <span className="font-mono font-semibold"><MoneyText amount={String(r.amount)} /></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Expense Section */}
              <div className={`rounded-xl border p-4 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-rose-200/80 bg-rose-50/30'}`}>
                <div className="flex items-center justify-between border-b pb-2 mb-3 border-inherit">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    Direct Cost &amp; Expense Accounts
                  </span>
                  <span className="text-sm font-bold font-mono text-rose-600 dark:text-rose-400">
                    <MoneyText amount={totalExp} />
                  </span>
                </div>
                {expenseRows.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">No posted expense entries in this date range.</p>
                ) : (
                  <div className="space-y-2">
                    {expenseRows.map((r) => (
                      <div key={String(r.account_code)} className="flex items-center justify-between gap-2 text-xs">
                        <div>
                          <span className="font-mono text-slate-400 mr-2">{r.account_code}</span>
                          <span className="font-medium">{r.account_name}</span>
                          <span className="text-[11px] text-slate-400 ml-1.5">({r.entries_count ?? 0} entries)</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-slate-400 font-mono">{r.share_percent ?? 0}%</span>
                          <span className="font-mono font-semibold"><MoneyText amount={String(r.amount)} /></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className={`mt-4 rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${
              isProfit
                ? isDark ? 'bg-emerald-950/30 border-emerald-800' : 'bg-emerald-50 border-emerald-200'
                : isDark ? 'bg-rose-950/30 border-rose-800' : 'bg-rose-50 border-rose-200'
            }`}>
              <div className="text-sm font-bold">
                {isProfit ? 'Net Profit (Income − Expenses)' : 'Net Loss (Income − Expenses)'}
              </div>
              <div className={`text-lg font-extrabold font-mono ${isProfit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                <MoneyText amount={netVal} />
              </div>
            </div>
          </div>
        );
      })()}

      {selectedKey === 'collections' && !isLoading && (
        <div className={cardClass}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-base font-bold">Collections &amp; Payment Mode Breakdown</h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Customer &amp; B2B Agent receipts reconciled to bank/cash allocations
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              {String(summary.receipts_count ?? rows.length)} Receipts
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
              <div className="text-slate-400">Cash</div>
              <div className="text-sm font-bold font-mono mt-1"><MoneyText amount={String(summary.cash_inr ?? '0.00')} /></div>
            </div>
            <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
              <div className="text-slate-400">UPI</div>
              <div className="text-sm font-bold font-mono mt-1"><MoneyText amount={String(summary.upi_inr ?? '0.00')} /></div>
            </div>
            <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
              <div className="text-slate-400">Bank (NEFT/RTGS/IMPS)</div>
              <div className="text-sm font-bold font-mono mt-1"><MoneyText amount={String(summary.bank_transfer_inr ?? '0.00')} /></div>
            </div>
            <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200 bg-slate-50'}`}>
              <div className="text-slate-400">Card / Gateway</div>
              <div className="text-sm font-bold font-mono mt-1"><MoneyText amount={String(summary.card_gateway_inr ?? '0.00')} /></div>
            </div>
          </div>
        </div>
      )}

      {chartData.length > 0 && (
        <div className={cardClass}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Visual Breakdown</h2>
            <span className="text-[11px] text-slate-400">Top {chartData.length} items</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                <XAxis dataKey="name" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  width={68}
                  stroke={isDark ? '#94a3b8' : '#64748b'}
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) =>
                    Math.abs(v) >= 100000
                      ? `${(v / 100000).toFixed(1)}L`
                      : Math.abs(v) >= 1000
                      ? `${(v / 1000).toFixed(0)}k`
                      : String(v)
                  }
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(148,163,184,0.08)' : 'rgba(15,23,42,0.04)' }}
                  contentStyle={{
                    backgroundColor: isDark ? '#0f172a' : '#ffffff',
                    borderColor: isDark ? '#1e293b' : '#e2e8f0',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#2563eb" radius={[8, 8, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing {filteredRows.length} of {rows.length} rows
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Search inside report rows..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-xl border text-xs ${isDark ? 'bg-slate-900 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900'}`}
            />
          </div>
        </div>
        <DataTable
          title={visibleReports.find((r) => r.key === selectedKey)?.label || selectedKey}
          data={filteredRows}
          columns={columns}
          isLoading={isLoading}
          totalRecords={filteredRows.length}
          exportFilename={`report-${selectedKey}`}
          theme={theme}
        />
      </div>
    </div>
  );
}
