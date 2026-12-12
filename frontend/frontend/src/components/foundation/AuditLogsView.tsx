import React, { useState } from 'react';
import { Activity, ShieldCheck, Search, Eye, X, Download, FileText } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import { useAuditLogsQuery } from '../../api/useFoundationApi';
import { AuditLogRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function AuditLogsView() {
  const { theme } = useAuthStore();
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<AuditLogRecord | null>(null);

  const { data: res, isLoading, isError, refetch } = useAuditLogsQuery({
    search: search || undefined,
    action: actionFilter || undefined,
    from: fromDate || undefined,
    to: toDate || undefined,
    page,
    page_size: 25,
  });

  const logs = res?.data || [];
  const meta = res?.meta;

  const columns: ColumnDef<AuditLogRecord>[] = [
    {
      key: 'occurred_at',
      label: 'Occurred At (IST)',
      render: (l) => <span className="font-mono text-[11px] text-slate-300">{formatDate(l.occurred_at, true)}</span>,
    },
    {
      key: 'actor',
      label: 'Actor',
      render: (l) => (
        <div>
          <div className="text-slate-100 font-medium">{l.actor?.name || 'System'}</div>
          <div className="text-[11px] text-slate-400">{l.actor?.email || '—'}</div>
        </div>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (l) => (
        <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono text-[11px]">
          {l.action}
        </span>
      ),
    },
    {
      key: 'entity',
      label: 'Entity',
      render: (l) => (
        <div>
          <span className="capitalize text-slate-200">{l.entity_type}</span>
          {l.entity_id && <div className="text-[10px] font-mono text-slate-500">{l.entity_id}</div>}
        </div>
      ),
    },
    {
      key: 'ip',
      label: 'IP',
      render: (l) => <span className="font-mono text-[11px] text-slate-400">{l.ip || '—'}</span>,
    },
    {
      key: 'diff',
      label: 'Diff',
      className: 'text-right',
      render: (l) => (
        <button
          onClick={() => setSelectedLog(l)}
          className="px-2.5 py-1 rounded-lg border border-slate-800 hover:bg-slate-800 text-[11px] inline-flex items-center gap-1"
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

  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Activity className="h-6 w-6 text-blue-500" />
            Immutable Audit Logs
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-148 · Append-only ledger protected by database triggers (BR-012).</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" /> Append-Only
          </span>
          <button onClick={() => exportToExcelCSV('just-tours-audit-logs', exportCols, logs)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button onClick={() => exportToPDF('Audit Logs', 'just-tours-audit-logs', exportCols, logs)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
        </div>
      </div>

      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-3 ${cardBg}`}>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search action, entity ID, IP..."
            className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          />
        </div>
        <input
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          placeholder="Filter action (e.g. user.create)"
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        />
        <input type="date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
        <input type="date" value={toDate} onChange={(e) => { setToDate(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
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
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-3xl rounded-2xl border p-6 shadow-2xl max-h-[85vh] flex flex-col ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold font-display">Audit Diff · {selectedLog.action}</h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  {formatDate(selectedLog.occurred_at, true)} · Request {selectedLog.request_id || '—'}
                </p>
              </div>
              <button onClick={() => setSelectedLog(null)}><X className="h-4 w-4" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 overflow-y-auto">
              <div>
                <div className="text-xs font-semibold text-rose-400 mb-1.5">Before JSON</div>
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono overflow-x-auto text-slate-300">
                  {JSON.stringify(selectedLog.before_json, null, 2) || 'null'}
                </pre>
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-400 mb-1.5">After JSON</div>
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono overflow-x-auto text-slate-300">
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
