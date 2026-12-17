import React from 'react';
import { Server, Database, HardDrive, RefreshCw, AlertTriangle } from 'lucide-react';
import { useSystemHealthQuery } from '../../api/useFoundationApi';
import { useIntegrationHealthQuery } from '../../api/useStep14Api';
import { useAuthStore } from '../../store/authStore';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function SystemHealthView() {
  const { theme } = useAuthStore();
  const isDark = theme === 'dark';

  const { data: res, isLoading, isError, error, refetch, isFetching } = useSystemHealthQuery();
  const { data: intRes, refetch: refetchInt, isFetching: isFetchingInt } = useIntegrationHealthQuery();
  const health = res?.data;
  const intHealth = intRes?.data;

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-600';
  const mainValueText = isDark ? 'text-slate-200' : 'text-slate-800';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';

  const refreshing = isFetching || isFetchingInt;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Server className="h-6 w-6 text-blue-500" />
            System Health
          </h1>
          <p className={`text-xs mt-1 ${mutedText}`}>SCR-149 · Runtime, database, storage, and audit ledger telemetry.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            refetch();
            refetchInt();
          }}
          className={`px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${subtleBtn}`}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {isError ? (
        <div
          className={`rounded-2xl border p-5 text-xs flex items-center gap-2 ${
            isDark ? 'bg-rose-950/40 border-rose-800 text-rose-300' : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error instanceof Error ? error.message : 'Failed to load system health telemetry.'}</span>
        </div>
      ) : isLoading || !health ? (
        <div className={`py-16 text-center text-xs ${mutedText}`}>Checking system health...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${mutedText}`}>Overall Status</span>
              <StatusBadge status={health.status} />
            </div>
            <div className={`text-sm font-mono ${mainValueText}`}>
              PHP {health.php_version} · Laravel {health.laravel_version}
            </div>
            <div className={`text-[11px] font-mono ${mutedText}`}>Checked: {formatDate(health.timestamp_utc, true)}</div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold flex items-center gap-1.5 ${mutedText}`}>
                <Database className="h-4 w-4 text-blue-500" /> Database
              </span>
              <StatusBadge status={health.database.status === 'ok' ? 'healthy' : 'degraded'} />
            </div>
            <div className={`text-sm font-mono ${mainValueText}`}>
              {health.database.driver.toUpperCase()} · {health.database.latency_ms} ms
            </div>
            <div className={`text-[11px] ${mutedText}`}>
              Cache: {health.cache_driver} · Queue: {health.queue_driver}
            </div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold flex items-center gap-1.5 ${mutedText}`}>
                <HardDrive className="h-4 w-4 text-emerald-500" /> Storage & Metrics
              </span>
              <StatusBadge status={health.storage.writable ? 'active' : 'locked'} />
            </div>
            <div className={`text-sm font-medium ${mainValueText}`}>
              {health.metrics.active_company} ({health.storage.disk})
            </div>
            <div className={`text-[11px] font-mono ${mutedText}`}>
              Users: {health.metrics.users_count} · Audit Logs: {health.metrics.audit_logs_count}
            </div>
          </div>
        </div>
      )}

      {intHealth && (
        <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs font-semibold ${mutedText}`}>Integration Adapters & Queue Health</span>
            <span className={`text-xs font-mono ${mutedText}`}>
              Queued: {intHealth.queued_messages_count} · Failed: {intHealth.failed_messages_count} · Webhooks:{' '}
              {intHealth.processed_webhooks_count}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {intHealth.adapters.map((a) => (
              <div key={a.provider} className={`p-3 rounded-xl border ${borderCol} flex items-center justify-between text-xs`}>
                <div>
                  <span className="uppercase font-semibold">{a.provider}</span>
                  <span className={`ml-2 text-[11px] capitalize ${mutedText}`}>({a.mode})</span>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
