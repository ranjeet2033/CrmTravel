import React, { useEffect, useState } from 'react';
import { Activity, ShieldCheck, Search, Eye, X, Download, FileText, RefreshCw, RotateCcw } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import { useAuditLogsQuery } from '../../api/useFoundationApi';
import { AuditLogRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function AuditLogsView() {
  const { theme, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLogRecord | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedLog(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { data: res, isLoading, isError, isFetching, refetch } = useAuditLogsQuery({
    search: search || undefined,
    action: actionFilter || undefined,
    entity_type: entityFilter || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
    page,
    page_size: 25,
  });

  const logs = res?.data || [];
  const meta = res?.meta;

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';

  const columns: ColumnDef<AuditLogRecord>[] = [
    {
      key: 'occurred_at',
      label: 'Occurred At (IST)',
      render: (l) => (
        <span className={`font-mono text-[11px] whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
          {formatDate(l.occurred_at, true)}
        </span>
      ),
    },
    {
      key: 'actor',
      label: 'Actor',
      render: (l) => (
        <div>
          <div className={`font-medium ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{l.actor?.name || 'System'}</div>
          <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{l.actor?.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (l) => (
        <span
          className={`px-2 py-0.5 rounded-md border font-mono text-[11px] ${
            isDark ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-700'
          }`}
        >
          {l.action}
        </span>
      ),
    },
    {
      key: 'entity',
      label: 'Entity',
      render: (l) => (
        <div>
          <span className={`capitalize ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{l.entity_type}</span>
          {l.entity_id && <div className="text-[10px] font-mono text-slate-500">{l.entity_id}</div>}
        </div>
      ),
    },
    {
      key: 'ip',
      label: 'IP',
      render: (l) => <span className={`font-mono text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{l.ip || '—'}</span>,
    },
    {
      key: 'diff',
      label: 'Diff',
      className: 'text-right',
      render: (l) => (
        <button
          type="button"
          onClick={() => setSelectedLog(l)}
          className={`px-2.5 py-1 rounded-lg border text-[11px] inline-flex items-center gap-1 ${subtleBtn}`}
        >
          <Eye className="h-3 w-3" /> Inspect
        </button>
      ),
    },
  ];

  const exportCols = [
    { key: 'occurred_at', label: 'Timestamp', accessor: (l: AuditLogRecord) => formatDate(l.occurred_at, true) },
    { key: 'actor', label: 'Actor', accessor: (l: AuditLogRecord) => l.actor?.email || 'System' },
    { key: 'action', label: 'Action' },
    { key: 'entity_type', label: 'Entity Type' },
    { key: 'entity_id', label: 'Entity ID', accessor: (l: AuditLogRecord) => l.entity_id || '' },
    { key: 'ip', label: 'IP' },
  ];

  const hasFilters = Boolean(search || actionFilter || entityFilter || fromDate || toDate);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Activity className="h-6 w-6 text-blue-500" />
            Immutable Audit Logs
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-148 · Append-only ledger protected by database triggers (BR-012).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
              isDark ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400' : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            <ShieldCheck className="h-4 w-4" /> Append-Only
          </span>
          <button type="button" onClick={() => refetch()} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}>
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              if (logs.length === 0) {
                addToast('No audit logs to export', 'info');
                return;
              }
              exportToExcelCSV('just-tours-audit-logs', exportCols, logs);
            }}
            className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}
          >
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button
            type="button"
            onClick={() => {
              if (logs.length === 0) {
                addToast('No audit logs to export', 'info');
                return;
              }
              exportToPDF('Audit Logs', 'just-tours-audit-logs', exportCols, logs);
            }}
            className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}
          >
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
        </div>
      </div>

      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-3 ${cardBg}`}>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search action, entity ID, IP..."
            className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          />
        </div>
        <input
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setPage(1);
          }}
          placeholder="Action (e.g. user.create)"
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        />
        <input
          value={entityFilter}
          onChange={(e) => {
            setEntityFilter(e.target.value);
            setPage(1);
          }}
          placeholder="Entity (e.g. role, invoice)"
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        />
        <input
          type="date"
          value={fromDate}
          onChange={(e) => {
            setFromDate(e.target.value);
            setPage(1);
          }}
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => {
            setToDate(e.target.value);
            setPage(1);
          }}
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        />
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setActionFilter('');
              setEntityFilter('');
              setFromDate('');
              setToDate('');
              setPage(1);
            }}
            className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1 ${subtleBtn}`}
          >
            <RotateCcw className="h-3 w-3" /> Clear
          </button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={logs}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        perPage={meta?.per_page || 25}
        onPageChange={setPage}
        theme={theme}
      />

      {selectedLog && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className={`w-full max-w-3xl rounded-2xl border p-6 shadow-2xl max-h-[85vh] flex flex-col ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between pb-3 border-b ${borderCol}`}>
              <div>
                <h3 className="text-base font-bold font-display">Audit Diff · {selectedLog.action}</h3>
                <p className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  {formatDate(selectedLog.occurred_at, true)} · Request {selectedLog.request_id || '—'}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedLog(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 overflow-y-auto">
              <div>
                <div className={`text-xs font-semibold mb-1.5 ${isDark ? 'text-rose-400' : 'text-rose-700'}`}>Before JSON</div>
                <pre
                  className={`p-3 rounded-xl border text-[11px] font-mono overflow-x-auto ${
                    isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  {JSON.stringify(selectedLog.before_json, null, 2) || 'null'}
                </pre>
              </div>
              <div>
                <div className={`text-xs font-semibold mb-1.5 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>After JSON</div>
                <pre
                  className={`p-3 rounded-xl border text-[11px] font-mono overflow-x-auto ${
                    isDark ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  {JSON.stringify(selectedLog.after_json, null, 2) || 'null'}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
