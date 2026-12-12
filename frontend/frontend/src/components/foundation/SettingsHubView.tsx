import React from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Shield,
  Building2,
  Hash,
  Store,
  Sliders,
  Activity,
  Server,
  Settings,
  ArrowRight,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const SETTINGS_CARDS = [
  { to: '/users', title: 'Users & Staff', desc: 'Manage CRM users, status, passwords, and active sessions.', module: 'users', action: 'view', icon: Users },
  { to: '/roles', title: 'Roles & Matrix', desc: 'Configure RBAC roles and module-level permission scopes.', module: 'roles', action: 'view', icon: Shield },
  { to: '/company', title: 'Company Profile', desc: 'Legal entity, PAN, GSTIN, state code, and bank reference.', module: 'company', action: 'view', icon: Building2 },
  { to: '/numbering', title: 'Numbering Series', desc: 'Financial-year prefixes and sequences for leads, quotes, bookings, and invoices.', module: 'numbering', action: 'view', icon: Hash },
  { to: '/masters', title: 'Supply Masters', desc: 'Destinations, hotels, vehicles, drivers, and lead sources.', module: 'suppliers', action: 'view', icon: Store },
  { to: '/approval-limits', title: 'Approval Limits', desc: 'Role-based discount caps and credit override thresholds.', module: 'approval_limits', action: 'view', icon: Sliders },
  { to: '/audit-logs', title: 'Audit Logs', desc: 'Immutable append-only activity log with before/after diff.', module: 'audit_logs', action: 'view', icon: Activity },
  { to: '/system-health', title: 'System Health', desc: 'Database latency, storage, queue, and integration adapters.', module: 'system_health', action: 'view', icon: Server },
];

export default function SettingsHubView() {
  const { theme, can } = useAuthStore();
  const isDark = theme === 'dark';
  const visible = SETTINGS_CARDS.filter((c) => can(c.module, c.action));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
          <Settings className="h-6 w-6 text-blue-500" />
          Administration & Settings
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Select a configuration module below.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visible.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition hover:border-blue-500/60 ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-100 hover:bg-slate-900/80'
                  : 'bg-white border-slate-200 text-slate-900 shadow-xs hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold">{card.title}</h2>
                  <p className="text-xs text-slate-400 mt-1">{card.desc}</p>
                </div>
              </div>
              <div className="flex items-center justify-end text-xs font-medium text-blue-400 gap-1">
                Open <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
