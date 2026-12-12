import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  FileCheck,
  Briefcase,
  Plane,
  Building,
  UserCheck,
  Store,
  Wallet,
  Percent,
  Landmark,
  LifeBuoy,
  MessageSquare,
  UserCheck2,
  BarChart3,
  Settings,
  Users,
  Shield,
  Building2,
  Hash,
  Sliders,
  Activity,
  Server,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ChevronLeft,
  ChevronDown,
  Search,
  Bell,
  Plus,
  Check,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLogoutMutation } from '../../api/useFoundationApi';
import {
  useGlobalSearchQuery,
  useMarkNotificationReadMutation,
  useNotificationsQuery,
} from '../../api/useStep2Api';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import { formatDate } from '../../utils/formatters';

interface NavLeaf {
  to: string;
  label: string;
  module: string;
  action: string;
  icon: React.ComponentType<{ className?: string }>;
}

const MAIN_NAV: NavLeaf[] = [
  { to: '/dashboard', label: 'Dashboard', module: 'dashboard', action: 'view', icon: LayoutDashboard },
  { to: '/leads', label: 'Leads', module: 'leads', action: 'view', icon: Layers },
  { to: '/packages', label: 'Packages', module: 'packages', action: 'view', icon: FileCheck },
  { to: '/quotations', label: 'Quotations', module: 'quotations', action: 'view', icon: FileCheck },
  { to: '/bookings', label: 'Bookings', module: 'bookings', action: 'view', icon: Briefcase },
  { to: '/operations', label: 'Operations', module: 'bookings', action: 'view', icon: Plane },
  { to: '/agents', label: 'Agents', module: 'agents', action: 'view', icon: Building },
  { to: '/customers', label: 'Customers', module: 'customers', action: 'view', icon: UserCheck },
  { to: '/vendors', label: 'Vendors', module: 'suppliers', action: 'view', icon: Store },
  { to: '/accounting', label: 'Accounting', module: 'invoices', action: 'view', icon: Wallet },
  { to: '/gst', label: 'GST & Invoicing', module: 'invoices', action: 'view', icon: Percent },
  { to: '/settlement', label: 'Settlement & Recon', module: 'invoices', action: 'view', icon: Landmark },
  { to: '/communication', label: 'Communication', module: 'leads', action: 'view', icon: MessageSquare },
  { to: '/support-tickets', label: 'Support Queue', module: 'leads', action: 'view', icon: LifeBuoy },
  { to: '/hr', label: 'HR', module: 'users', action: 'view', icon: UserCheck2 },
  { to: '/reports', label: 'Reports', module: 'reports', action: 'view', icon: BarChart3 },
];

const SETTINGS_NAV: NavLeaf[] = [
  { to: '/users', label: 'Users (SCR-141)', module: 'users', action: 'view', icon: Users },
  { to: '/roles', label: 'Roles & Matrix (SCR-142/143)', module: 'roles', action: 'view', icon: Shield },
  { to: '/company', label: 'Company Profile (SCR-140)', module: 'company', action: 'view', icon: Building2 },
  { to: '/numbering', label: 'Numbering (SCR-144)', module: 'numbering', action: 'view', icon: Hash },
  { to: '/masters', label: 'Supply Masters (SCR-095)', module: 'suppliers', action: 'view', icon: Store },
  { to: '/approval-limits', label: 'Approval Limits', module: 'approval_limits', action: 'view', icon: Sliders },
  { to: '/audit-logs', label: 'Audit Logs (SCR-148)', module: 'audit_logs', action: 'view', icon: Activity },
  { to: '/system-health', label: 'System Health (SCR-149)', module: 'system_health', action: 'view', icon: Server },
];

export default function AppShell() {
  const navigate = useNavigate();
  const { user, theme, setTheme, can, clearSession, addToast } = useAuthStore();
  const logoutMut = useLogoutMutation();

  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const visibleMain = MAIN_NAV.filter((item) => can(item.module, item.action));
  const visibleSettings = SETTINGS_NAV.filter((item) => can(item.module, item.action));

  const { data: notifRes } = useNotificationsQuery(false);
  const markReadMut = useMarkNotificationReadMutation();
  const { data: searchRes, isFetching: searching } = useGlobalSearchQuery(searchTerm);

  const notifications = notifRes?.data || [];
  const unreadCount = notifRes?.meta?.unread_count ?? 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setQuickAddOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutMut.mutateAsync();
    } catch {
      // clear locally
    }
    clearSession();
    addToast('Signed out.', 'info');
  };

  const quickAddItems = [
    { label: 'New User', to: '/users', allowed: can('users', 'create') },
    { label: 'New Lead', to: '/leads', allowed: can('leads', 'create') },
    { label: 'New Quotation', to: '/quotations', allowed: can('quotations', 'create') },
    { label: 'New Booking', to: '/bookings', allowed: can('bookings', 'create') },
  ].filter((q) => q.allowed);

  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* Expandable Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-all duration-200 lg:static ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${sidebarExpanded ? 'w-64' : 'w-20'} ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="h-16 px-4 border-b border-inherit flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-9 w-9 rounded-xl bg-blue-600 text-white font-bold font-display flex items-center justify-center text-sm shrink-0 shadow-md shadow-blue-600/20">
              JT
            </div>
            {sidebarExpanded && (
              <div className="min-w-0">
                <div className="text-sm font-bold font-display truncate">JUST Tours CRM</div>
                <div className="text-[10px] text-slate-400 font-mono truncate">INR · Enterprise</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarExpanded((v) => !v)}
            aria-label="Toggle sidebar"
            className="hidden lg:inline-flex p-1.5 rounded-lg border border-inherit text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${!sidebarExpanded ? 'rotate-180' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1 text-slate-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleMain.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                title={item.label}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : isDark
                      ? 'text-slate-300 hover:bg-slate-800/70'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarExpanded && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}

          {visibleSettings.length > 0 && (
            <div className="pt-2 mt-2 border-t border-inherit">
              <button
                type="button"
                onClick={() => setSettingsOpen((v) => !v)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                  isDark ? 'text-slate-400 hover:bg-slate-800/60' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Settings className="h-4 w-4 shrink-0" />
                  {sidebarExpanded && <span>Settings</span>}
                </span>
                {sidebarExpanded && (
                  <ChevronDown className={`h-3.5 w-3.5 transition-transform ${settingsOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {settingsOpen && (
                <div className="mt-1 space-y-1">
                  {visibleSettings.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        title={item.label}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                            sidebarExpanded ? 'pl-6' : ''
                          } ${
                            isActive
                              ? 'bg-blue-600 text-white shadow-xs'
                              : isDark
                              ? 'text-slate-300 hover:bg-slate-800/70'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {sidebarExpanded && <span className="truncate">{item.label}</span>}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </nav>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`h-16 px-4 sm:px-6 border-b flex items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-md ${
            isDark ? 'bg-slate-900/80 border-slate-800' : 'bg-white/90 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-800/40"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-slate-400'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Global search...</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono rounded border border-inherit">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2 relative">
            {/* Quick Add */}
            {quickAddItems.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setQuickAddOpen((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Quick Add</span>
                </button>
                {quickAddOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-44 rounded-xl border p-1.5 shadow-xl z-30 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    {quickAddItems.map((q) => (
                      <button
                        key={q.to}
                        type="button"
                        onClick={() => {
                          setQuickAddOpen(false);
                          navigate(q.to);
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-blue-600/10 hover:text-blue-400 cursor-pointer"
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Notifications Bell */}
            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label="Notifications"
              className={`relative p-2 rounded-xl border cursor-pointer ${
                isDark ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className={`p-2 rounded-xl border cursor-pointer ${
                isDark ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-200 hover:bg-slate-100 text-slate-700'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer ${
                  isDark ? 'border-slate-800 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div className="h-6 w-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-[11px]">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <span className="hidden md:inline font-medium">{user?.name}</span>
              </button>
              {profileOpen && (
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-xl border p-3 shadow-xl z-30 space-y-2 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="text-xs font-semibold">{user?.name}</div>
                  <div className="text-[11px] text-slate-400 truncate">{user?.email}</div>
                  <div className="text-[10px] font-mono text-blue-400">
                    {user?.roles.map((r) => r.name).join(', ')}
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full mt-2 px-3 py-2 rounded-lg bg-rose-600/10 text-rose-400 hover:bg-rose-600/20 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-start justify-center pt-20 p-4">
          <div
            className={`w-full max-w-xl rounded-2xl border shadow-2xl overflow-hidden ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="p-3 border-b border-inherit flex items-center gap-2">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search leads, agents, customers, bookings..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="p-1 text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 max-h-80 overflow-y-auto text-xs">
              {searchTerm.trim().length < 2 ? (
                <p className="text-slate-400 text-center py-6">Type at least 2 characters to search.</p>
              ) : searching ? (
                <p className="text-slate-400 text-center py-6">Searching...</p>
              ) : (
                <div className="space-y-3">
                  {(['leads', 'agents', 'customers', 'bookings'] as const).map((group) => {
                    const items = searchRes?.data?.[group] || [];
                    return (
                      <div key={group}>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          {group} ({items.length})
                        </div>
                        {items.length === 0 ? (
                          <div className="text-slate-500 text-[11px]">No matching {group}.</div>
                        ) : (
                          items.map((it) => (
                            <div key={it.id} className="p-2 rounded-lg hover:bg-slate-800/40">
                              {it.title || it.name || it.code || it.id}
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {notifOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div
            className={`w-full max-w-md h-full border-l p-5 flex flex-col ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between pb-4 border-b border-inherit">
              <div>
                <h2 className="text-base font-bold font-display">Notifications</h2>
                <p className="text-xs text-slate-400">{unreadCount} unread</p>
              </div>
              <button type="button" onClick={() => setNotifOpen(false)} className="p-1 text-slate-400">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
              {notifications.length === 0 ? (
                <EmptyState
                  title="No notifications"
                  description="You are all caught up."
                  theme={theme}
                />
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      n.read_at
                        ? 'border-slate-800/50 opacity-70'
                        : 'border-blue-500/30 bg-blue-500/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{n.title}</span>
                      <StatusBadge status={n.read_at ? 'read' : 'unread'} />
                    </div>
                    {n.message && <p className="text-slate-400">{n.message}</p>}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-mono text-slate-500">
                        {formatDate(n.created_at, true)}
                      </span>
                      {!n.read_at && (
                        <button
                          type="button"
                          onClick={() => markReadMut.mutate(n.id)}
                          className="text-blue-400 hover:text-blue-300 inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
                        >
                          <Check className="h-3 w-3" /> Mark read
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
