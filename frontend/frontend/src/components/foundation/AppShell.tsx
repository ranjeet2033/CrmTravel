import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  FileCheck,
  Briefcase,
  Plane,
  Car,
  Building,
  UserCheck,
  Store,
  Wallet,
  Percent,
  Landmark,
  LifeBuoy,
  MessageSquare,
  Megaphone,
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
  KeyRound,
  Globe,
  Crown,
  CreditCard,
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
  Sparkles,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLogoutMutation } from '../../api/useFoundationApi';
import {
  useGlobalSearchQuery,
  useMarkAllNotificationsReadMutation,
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
  { to: '/leads', label: 'Queries & Leads', module: 'leads', action: 'view', icon: Layers },
  { to: '/packages', label: 'Packages', module: 'packages', action: 'view', icon: FileCheck },
  { to: '/quotations', label: 'Quotations', module: 'quotations', action: 'view', icon: FileCheck },
  { to: '/bookings', label: 'Bookings', module: 'bookings', action: 'view', icon: Briefcase },
  { to: '/operations', label: 'Operations', module: 'bookings', action: 'view', icon: Plane },
  { to: '/fleet', label: 'Taxi & Fleet', module: 'suppliers', action: 'view', icon: Car },
  { to: '/agents', label: 'Agents', module: 'agents', action: 'view', icon: Building },
  { to: '/customers', label: 'Customers', module: 'customers', action: 'view', icon: UserCheck },
  { to: '/vendors', label: 'Vendors', module: 'suppliers', action: 'view', icon: Store },
  { to: '/accounting', label: 'Accounting', module: 'invoices', action: 'view', icon: Wallet },
  { to: '/gst', label: 'GST & Invoicing', module: 'invoices', action: 'view', icon: Percent },
  { to: '/settlement', label: 'Settlement & Recon', module: 'invoices', action: 'view', icon: Landmark },
  { to: '/communication', label: 'Communication', module: 'leads', action: 'view', icon: MessageSquare },
  { to: '/marketing', label: 'Marketing', module: 'leads', action: 'view', icon: Megaphone },
  { to: '/support-tickets', label: 'Support Queue', module: 'leads', action: 'view', icon: LifeBuoy },
  { to: '/hr', label: 'HR', module: 'users', action: 'view', icon: UserCheck2 },
];

const REPORTS_SUBMENU_GROUPS: Array<{
  group: string;
  title: string;
  items: Array<{ report: string; label: string; requiresProfitPerm?: boolean }>;
}> = [
  {
    group: 'sales',
    title: 'Sales & Leads',
    items: [
      { report: 'lead-funnel', label: 'Lead Funnel' },
      { report: 'leads-detailed', label: 'Leads Detailed Register' },
      { report: 'source-conversion', label: 'Source Conversion' },
      { report: 'quotation-pipeline', label: 'Quotation Pipeline' },
    ],
  },
  {
    group: 'bookings',
    title: 'Bookings & Margin',
    items: [
      { report: 'bookings-summary', label: 'Bookings Summary' },
      { report: 'bookings-detailed', label: 'Bookings Detailed Register' },
      { report: 'booking-profitability', label: 'Booking Profitability', requiresProfitPerm: true },
    ],
  },
  {
    group: 'finance',
    title: 'Finance & Accounts',
    items: [
      { report: 'collections', label: 'Collections' },
      { report: 'receivables', label: 'Receivables & Ageing' },
      { report: 'payables', label: 'Supplier Payables' },
      { report: 'profit-loss', label: 'Profit & Loss' },
      { report: 'balance-sheet', label: 'Balance Sheet' },
      { report: 'cash-flow', label: 'Cash Flow' },
    ],
  },
  {
    group: 'partners',
    title: 'Partners & Team',
    items: [
      { report: 'agent-performance', label: 'Agent Performance' },
      { report: 'customer-history', label: 'Customer History' },
      { report: 'employee-performance', label: 'Staff Performance & Activity' },
    ],
  },
];

const AI_TOOLS_NAV: NavLeaf[] = [
  { to: '/ai/itinerary-generator', label: 'AI Itinerary Generator', module: 'quotations', action: 'create', icon: Sparkles },
  { to: '/ai/card-scanner', label: 'AI Business Card Scanner', module: 'leads', action: 'create', icon: CreditCard },
];

const SETTINGS_NAV: NavLeaf[] = [
  { to: '/users', label: 'Users', module: 'users', action: 'view', icon: Users },
  { to: '/roles', label: 'Roles & Matrix', module: 'roles', action: 'view', icon: Shield },
  { to: '/company', label: 'Company Profile', module: 'company', action: 'view', icon: Building2 },
  { to: '/numbering', label: 'Numbering', module: 'numbering', action: 'view', icon: Hash },
  { to: '/masters', label: 'Supply Masters', module: 'suppliers', action: 'view', icon: Store },
  { to: '/approval-limits', label: 'Approval Limits', module: 'approval_limits', action: 'view', icon: Sliders },
  { to: '/audit-logs', label: 'Audit Logs', module: 'audit_logs', action: 'view', icon: Activity },
  { to: '/system-health', label: 'System Health', module: 'system_health', action: 'view', icon: Server },
  { to: '/integrations', label: 'Integrations & Keys', module: 'company', action: 'view', icon: KeyRound },
  { to: '/lead-integrations', label: 'Online Lead Capture', module: 'company', action: 'view', icon: Globe },
  { to: '/website', label: 'Website & CMS', module: 'company', action: 'view', icon: Globe },
  { to: '/billing', label: 'Plan & Billing', module: 'company', action: 'view', icon: CreditCard },
  { to: '/saas-admin', label: 'SaaS Super Admin', module: 'company', action: 'edit', icon: Crown },
];

export default function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, theme, setTheme, fontScale, setFontScale, can, clearSession, addToast } = useAuthStore();
  const logoutMut = useLogoutMutation();

  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(() => location.pathname.startsWith('/reports'));
  const [openReportGroups, setOpenReportGroups] = useState<Record<string, boolean>>({
    sales: true,
    bookings: true,
    finance: true,
    partners: true,
  });
  const activeReportKey = new URLSearchParams(location.search).get('report') || 'bookings-detailed';
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifUnreadOnly, setNotifUnreadOnly] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const planModules = user?.subscription?.modules;
  const routeToPlanModule: Record<string, string> = {
    '/dashboard': 'dashboard',
    '/leads': 'leads',
    '/ai/card-scanner': 'leads',
    '/packages': 'packages',
    '/quotations': 'quotations',
    '/ai/itinerary-generator': 'quotations',
    '/bookings': 'bookings',
    '/operations': 'operations',
    '/agents': 'agents',
    '/customers': 'customers',
    '/vendors': 'vendors',
    '/accounting': 'accounting',
    '/gst': 'accounting',
    '/settlement': 'accounting',
    '/communication': 'communication',
    '/marketing': 'marketing',
    '/support-tickets': 'support_tickets',
    '/reports': 'reports',
  };

  const visibleMain = MAIN_NAV.filter((item) => {
    if (!can(item.module, item.action)) return false;
    if (!user?.is_platform_admin && planModules && planModules.length > 0) {
      const planKey = routeToPlanModule[item.to];
      if (planKey && planKey !== 'dashboard' && !planModules.includes(planKey)) {
        return false;
      }
    }
    return true;
  });
  const visibleAiTools = AI_TOOLS_NAV.filter((item) => {
    if (!can(item.module, item.action)) return false;
    if (!user?.is_platform_admin && planModules && planModules.length > 0) {
      const fallbackPlanKey = routeToPlanModule[item.to];
      const allowedByPlan =
        planModules.includes('ai_tools') ||
        (fallbackPlanKey ? planModules.includes(fallbackPlanKey) : true);
      if (!allowedByPlan) {
        return false;
      }
    }
    return true;
  });
  const visibleSettings = SETTINGS_NAV.filter((item) => {
    if (item.to === '/saas-admin' && !user?.is_platform_admin) return false;
    if (!can(item.module, item.action)) return false;
    if (!user?.is_platform_admin && planModules && planModules.length > 0) {
      if (item.to === '/website' && !planModules.includes('website')) return false;
      if (item.to === '/lead-integrations' && !planModules.includes('online_leads')) return false;
    }
    return true;
  });

  const { data: notifRes, refetch: refetchNotifs, isFetching: fetchingNotifs } = useNotificationsQuery(notifUnreadOnly);
  const markReadMut = useMarkNotificationReadMutation();
  const markAllReadMut = useMarkAllNotificationsReadMutation();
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
        setNotifOpen(false);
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
    <div className={`min-h-screen flex ${isDark ? 'bg-[#0B1120] text-slate-100' : 'bg-[#F3F5F3] text-[#17233F]'}`}>
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-[#17233F]/60 backdrop-blur-xs z-30 md:hidden"
        />
      )}

      {/* Deep Navy Ink Sidebar (Vyapaargo Aesthetic) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r transition-[width,transform] duration-200 md:sticky md:top-0 md:h-screen shrink-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } ${sidebarExpanded ? 'w-64' : 'w-20'} ${
          isDark ? 'bg-[#0E1830] border-slate-800/80 text-slate-200' : 'bg-[#17233F] border-[#17233F] text-slate-200'
        }`}
      >
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-9 w-9 rounded-lg bg-[#D99A2B] text-[#17233F] font-extrabold font-display flex items-center justify-center text-sm shrink-0 shadow-md shadow-black/20">
              JT
            </div>
            {sidebarExpanded && (
              <div className="min-w-0">
                <div className="text-[15px] font-bold font-display tracking-tight text-white truncate">JUST Tours</div>
                <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider truncate">Travel Business Suite</div>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarExpanded((v) => !v)}
            aria-label="Toggle sidebar"
            className="hidden md:inline-flex p-1.5 rounded-lg border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${!sidebarExpanded ? 'rotate-180' : ''}`} />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1 text-slate-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto sidebar-scroll px-3 py-3 space-y-1">
          {visibleMain.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                title={item.label}
                className={({ isActive }) =>
                  `group flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-display transition-all ${
                    isActive
                      ? 'bg-white/[0.08] text-amber-400 border border-amber-400/25 font-semibold shadow-xs'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.05] font-medium border border-transparent'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarExpanded && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}

          {can('reports', 'view') && (
            <div className="space-y-1">
              <button
                type="button"
                title="Reports"
                onClick={() => {
                  if (!sidebarExpanded) {
                    navigate('/reports');
                    setMobileOpen(false);
                    return;
                  }
                  setReportsOpen((v) => !v);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] font-display transition-all cursor-pointer ${
                  location.pathname.startsWith('/reports')
                    ? 'bg-white/[0.08] text-amber-400 border border-amber-400/25 font-semibold shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.05] font-medium border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <BarChart3 className="h-4 w-4 shrink-0" />
                  {sidebarExpanded && <span className="truncate">Reports</span>}
                </span>
                {sidebarExpanded && (
                  <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${reportsOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {sidebarExpanded && reportsOpen && (
                <div className="ml-3 pl-2.5 border-l border-white/15 space-y-2 py-1">
                  {REPORTS_SUBMENU_GROUPS.map((grp) => {
                    const visibleItems = grp.items.filter((it) => {
                      if (it.report === 'booking-profitability') return can('packages', 'reveal') || can('invoices', 'view');
                      if (['lead-funnel', 'leads-detailed', 'source-conversion'].includes(it.report)) return can('leads', 'view');
                      if (it.report === 'quotation-pipeline') return can('quotations', 'view');
                      if (['bookings-summary', 'bookings-detailed'].includes(it.report)) return can('bookings', 'view');
                      if (['collections', 'receivables', 'payables', 'profit-loss', 'balance-sheet', 'cash-flow'].includes(it.report)) {
                        return can('invoices', 'view') || can('payments', 'view');
                      }
                      if (it.report === 'agent-performance') return can('agents', 'view');
                      if (it.report === 'customer-history') return can('customers', 'view');
                      if (it.report === 'employee-performance') return can('users', 'view') || can('leads', 'view');
                      return true;
                    });
                    if (visibleItems.length === 0) return null;
                    const isGroupOpen = openReportGroups[grp.group] ?? true;
                    const isGroupActive =
                      location.pathname.startsWith('/reports') &&
                      new URLSearchParams(location.search).get('group') === grp.group;
                    return (
                      <div key={grp.group} className="space-y-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenReportGroups((prev) => ({ ...prev, [grp.group]: !(prev[grp.group] ?? true) }))
                          }
                          className={`w-full flex items-center justify-between px-2.5 pt-1.5 pb-1 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                            isGroupActive
                              ? 'text-amber-400 hover:bg-white/[0.05]'
                              : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                          }`}
                        >
                          <span>{grp.title}</span>
                          <ChevronDown className={`h-3 w-3 transition-transform ${isGroupOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isGroupOpen && visibleItems.map((sub) => {
                          const isSubActive = location.pathname.startsWith('/reports') && activeReportKey === sub.report;
                          return (
                            <NavLink
                              key={sub.report}
                              to={`/reports?group=${grp.group}&report=${sub.report}`}
                              onClick={() => setMobileOpen(false)}
                              className={`block px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors truncate ${
                                isSubActive
                                  ? 'bg-[#D99A2B]/15 text-amber-300 font-semibold'
                                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
                              }`}
                            >
                              {sub.label}
                            </NavLink>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {visibleAiTools.length > 0 && (
            <div className="pt-2 mt-2 border-t border-white/10 space-y-1">
              {sidebarExpanded && (
                <div className="px-3 pt-1 pb-0.5 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                  AI Tools
                </div>
              )}
              {visibleAiTools.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    title={item.label}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-display transition-all ${
                        isActive
                          ? 'bg-white/[0.08] text-amber-400 border border-amber-400/25 font-semibold shadow-xs'
                          : 'text-slate-300 hover:text-white hover:bg-white/[0.05] font-medium border border-transparent'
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

          {visibleSettings.length > 0 && (
            <div className="pt-2 mt-2 border-t border-white/10">
              <NavLink
                to="/settings"
                onClick={() => setMobileOpen(false)}
                title="Settings"
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-display transition-all ${
                    isActive
                      ? 'bg-white/[0.08] text-amber-400 border border-amber-400/25 font-semibold shadow-xs'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.05] font-medium border border-transparent'
                  }`
                }
              >
                <Settings className="h-4 w-4 shrink-0" />
                {sidebarExpanded && <span className="truncate">Settings</span>}
              </NavLink>
            </div>
          )}
        </nav>
      </aside>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <header
          className={`h-16 px-3 sm:px-6 border-b flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-20 backdrop-blur-md ${
            isDark ? 'bg-[#0F172A]/90 border-slate-800' : 'bg-white/95 border-[#EBECE6] shadow-2xs'
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className={`md:hidden p-2 rounded-lg ${isDark ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-[#F3F5F3] text-[#17233F]'}`}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  : 'bg-[#F3F5F3] border-[#DFE1DA] text-[#4B5670] hover:border-[#D99A2B]'
              }`}
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Global search...</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 text-[10px] font-mono rounded border border-inherit">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 relative shrink-0">
            {/* Quick Add */}
            {quickAddItems.length > 0 && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setQuickAddOpen((v) => !v)}
                  className="px-3.5 py-2 rounded-lg bg-[#D99A2B] hover:bg-[#B87F1B] text-[#17233F] text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Quick Add</span>
                </button>
                {quickAddOpen && (
                  <div
                    className={`absolute right-0 mt-2 w-44 rounded-xl border p-1.5 shadow-xl z-30 ${
                      isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-[#EBECE6]'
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
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-[#FBF1DD] hover:text-[#17233F] dark:hover:bg-amber-500/15 dark:hover:text-amber-300 cursor-pointer transition-colors"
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
              className={`relative p-2 rounded-lg border cursor-pointer transition-colors ${
                isDark ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-[#DFE1DA] hover:bg-[#F3F5F3] text-[#17233F]'
              }`}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full bg-[#AE3B34] text-white text-[10px] font-mono flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Font Size Switcher (Normal / Large / Extra Large) */}
            <div
              role="group"
              aria-label="Font size"
              className={`hidden sm:inline-flex items-center rounded-lg border p-0.5 text-[11px] font-bold ${
                isDark ? 'border-slate-800 bg-slate-950/60' : 'border-[#DFE1DA] bg-[#F3F5F3]'
              }`}
            >
              {([
                { id: 'normal', label: 'A', title: 'Normal Font Size (100%)' },
                { id: 'large', label: 'A+', title: 'Large Font Size (~110%)' },
                { id: 'xlarge', label: 'A++', title: 'Extra Large Font Size (~119%)' },
              ] as const).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  title={opt.title}
                  onClick={() => setFontScale(opt.id)}
                  className={`px-2 py-1 rounded-md transition cursor-pointer ${
                    fontScale === opt.id
                      ? 'bg-[#17233F] text-[#D99A2B] shadow-xs'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-[#4B5670] hover:text-[#17233F]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label="Toggle theme"
              className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                isDark ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-[#DFE1DA] hover:bg-[#F3F5F3] text-[#17233F]'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((v) => !v)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                  isDark ? 'border-slate-800 hover:bg-slate-800' : 'border-[#DFE1DA] hover:bg-[#F3F5F3]'
                }`}
              >
                <div className="h-6 w-6 rounded-full bg-[#17233F] text-[#D99A2B] flex items-center justify-center font-bold text-[11px]">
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
                  <div className="sm:hidden pt-1 border-t border-inherit">
                    <div className="text-[10px] text-slate-400 mb-1.5">Font Size</div>
                    <div
                      role="group"
                      aria-label="Mobile font size"
                      className={`grid grid-cols-3 gap-1 rounded-lg border p-0.5 text-[11px] font-bold ${
                        isDark ? 'border-slate-800 bg-slate-950/60' : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      {([
                        { id: 'normal', label: 'A' },
                        { id: 'large', label: 'A+' },
                        { id: 'xlarge', label: 'A++' },
                      ] as const).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFontScale(opt.id)}
                          className={`py-1 rounded-md transition cursor-pointer ${
                            fontScale === opt.id
                              ? 'bg-blue-600 text-white shadow-xs'
                              : isDark
                              ? 'text-slate-400 hover:text-slate-200'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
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

        <main className="flex-1 min-w-0 p-4 sm:p-6 overflow-y-auto overflow-x-hidden space-y-4">
          {!user?.is_platform_admin && user?.subscription && !user.subscription.is_expired && (user.subscription.is_trial || user.subscription.is_expiring_soon) && (
            <div
              className={`rounded-xl border px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                user.subscription.is_expiring_soon
                  ? isDark
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                    : 'bg-amber-50 border-amber-300 text-amber-900'
                  : isDark
                  ? 'bg-blue-500/10 border-blue-500/30 text-blue-300'
                  : 'bg-blue-50 border-blue-300 text-blue-900'
              }`}
            >
              <span>
                {user.subscription.is_trial
                  ? `Free Trial Active (${user.subscription.plan_name}): ${user.subscription.days_remaining} day(s) remaining.`
                  : `Your ${user.subscription.plan_name} plan expires in ${user.subscription.days_remaining} day(s).`}
              </span>
              <button
                type="button"
                onClick={() => navigate('/billing')}
                className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] cursor-pointer"
              >
                {user.subscription.is_trial ? 'Upgrade Plan' : 'Renew Now'}
              </button>
            </div>
          )}

          {!user?.is_platform_admin && user?.subscription?.is_expired && location.pathname !== '/billing' ? (
            <div
              className={`max-w-xl mx-auto mt-12 rounded-2xl border p-8 text-center space-y-4 ${
                isDark ? 'bg-slate-900 border-rose-500/30 text-slate-100' : 'bg-white border-rose-300 text-slate-900 shadow-sm'
              }`}
            >
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 mx-auto">
                <CreditCard className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold">
                {user.subscription.status === 'suspended' ? 'Account Suspended' : 'Subscription / Trial Expired'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Your {user.subscription.plan_name} plan has expired. Please renew or upgrade via Razorpay or Cashfree to continue using your CRM.
              </p>
              <button
                type="button"
                onClick={() => navigate('/billing')}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold cursor-pointer"
              >
                Renew / Upgrade Plan
              </button>
            </div>
          ) : (
            <Outlet />
          )}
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
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end"
          onClick={() => setNotifOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full border-l p-5 flex flex-col ${
              isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            <div className={`flex items-center justify-between pb-3 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
              <div>
                <h2 className="text-base font-bold font-display">Notifications</h2>
                <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{unreadCount} unread</p>
              </div>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    disabled={markAllReadMut.isPending}
                    onClick={async () => {
                      try {
                        await markAllReadMut.mutateAsync();
                        addToast('All notifications marked as read.', 'success');
                      } catch (err: any) {
                        addToast(err.message || 'Failed to mark all read', 'error');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium disabled:opacity-50 ${
                      isDark ? 'bg-blue-500/15 text-blue-400 hover:bg-blue-500/25' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    }`}
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => refetchNotifs()}
                  className={`p-1.5 rounded-lg text-xs ${isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`}
                  title="Refresh notifications"
                >
                  <Check className={`h-3.5 w-3.5 hidden`} />
                  <span className={`text-[11px] ${fetchingNotifs ? 'opacity-50' : ''}`}>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className={`p-1 rounded-lg ${isDark ? 'text-slate-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-100'}`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3">
              <button
                type="button"
                onClick={() => setNotifUnreadOnly(false)}
                className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  !notifUnreadOnly
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setNotifUnreadOnly(true)}
                className={`px-3 py-1 rounded-lg text-xs font-medium ${
                  notifUnreadOnly
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                Unread ({unreadCount})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
              {notifications.length === 0 ? (
                <EmptyState
                  title="No notifications"
                  description={notifUnreadOnly ? 'No unread notifications.' : 'You are all caught up.'}
                  theme={theme}
                />
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${
                      n.read_at
                        ? isDark
                          ? 'border-slate-800/50 opacity-70'
                          : 'border-slate-200 opacity-75'
                        : 'border-blue-500/30 bg-blue-500/5'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{n.title}</span>
                      <StatusBadge status={n.read_at ? 'read' : 'unread'} />
                    </div>
                    {n.message && <p className={isDark ? 'text-slate-400' : 'text-slate-600'}>{n.message}</p>}
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-mono text-slate-500">
                        {formatDate(n.created_at, true)}
                      </span>
                      {!n.read_at && (
                        <button
                          type="button"
                          disabled={markReadMut.isPending}
                          onClick={async () => {
                            try {
                              await markReadMut.mutateAsync(n.id);
                            } catch (err: any) {
                              addToast(err.message || 'Failed to mark notification read', 'error');
                            }
                          }}
                          className={`inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer disabled:opacity-50 ${
                            isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
                          }`}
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
