import React from 'react';
import { Server, Database, HardDrive, RefreshCw } from 'lucide-react';
import { useSystemHealthQuery } from '../../api/useFoundationApi';
import { useIntegrationHealthQuery } from '../../api/useStep14Api';
import { useAuthStore } from '../../store/authStore';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

export default function SystemHealthView() {
  const { theme } = useAuthStore();
  const { data: res, isLoading, refetch, isFetching } = useSystemHealthQuery();
  const { data: intRes } = useIntegrationHealthQuery();
  const health = res?.data;
  const intHealth = intRes?.data;

  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Server className="h-6 w-6 text-blue-500" />
            System Health
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-149 · Runtime, database, storage, and audit ledger telemetry.</p>
        </div>
        <button
          onClick={() => refetch()}
          className="px-3.5 py-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {isLoading || !health ? (
        <div className="py-16 text-center text-xs text-slate-400">Checking system health...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400">Overall Status</span>
              <StatusBadge status={health.status} />
            </div>
            <div className="text-sm font-mono text-slate-200">PHP {health.php_version} · Laravel {health.laravel_version}</div>
            <div className="text-[11px] text-slate-400 font-mono">Checked: {formatDate(health.timestamp_utc, true)}</div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5"><Database className="h-4 w-4 text-blue-400" /> Database</span>
              <StatusBadge status={health.database.status === 'ok' ? 'healthy' : 'degraded'} />
            </div>
            <div className="text-sm font-mono text-slate-200">{health.database.driver.toUpperCase()} · {health.database.latency_ms} ms</div>
            <div className="text-[11px] text-slate-400">Cache: {health.cache_driver} · Queue: {health.queue_driver}</div>
          </div>

          <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5"><HardDrive className="h-4 w-4 text-emerald-400" /> Storage & Metrics</span>
              <StatusBadge status={health.storage.writable ? 'active' : 'locked'} />
            </div>
            <div className="text-sm font-medium text-slate-200">{health.metrics.active_company}</div>
            <div className="text-[11px] text-slate-400 font-mono">
              Users: {health.metrics.users_count} · Audit Logs: {health.metrics.audit_logs_count}
            </div>
          </div>
        </div>
      )}

      {intHealth && (
        <div className={`rounded-2xl border p-5 space-y-3 ${cardBg}`}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400">Integration Adapters & Queue Health</span>
            <span className="text-xs font-mono text-slate-400">
              Queued: {intHealth.queued_messages_count} · Failed: {intHealth.failed_messages_count} · Webhooks: {intHealth.processed_webhooks_count}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {intHealth.adapters.map((a) => (
              <div key={a.provider} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <span className="uppercase font-semibold">{a.provider}</span>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
