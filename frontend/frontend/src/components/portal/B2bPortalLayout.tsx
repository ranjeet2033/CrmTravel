import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ListChecks,
  FileCheck,
  Briefcase,
  Receipt,
  CreditCard,
  BookOpen,
  FileText,
  LifeBuoy,
  Building2,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useLogoutMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';

const NAV_ITEMS = [
  { to: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/agent/enquiries/new', label: 'New Enquiry', icon: PlusCircle, end: true },
  { to: '/agent/enquiries', label: 'My Enquiries', icon: ListChecks, end: true },
  { to: '/agent/quotations', label: 'My Quotations', icon: FileCheck, end: true },
  { to: '/agent/bookings', label: 'My Bookings', icon: Briefcase, end: true },
  { to: '/agent/invoices', label: 'Invoices', icon: Receipt, end: true },
  { to: '/agent/payments', label: 'Payments', icon: CreditCard, end: true },
  { to: '/agent/ledger', label: 'Ledger & Ageing', icon: BookOpen, end: true },
  { to: '/agent/documents', label: 'Documents', icon: FileText, end: true },
  { to: '/agent/support', label: 'Support', icon: LifeBuoy, end: true },
  { to: '/agent/profile', label: 'Agency Profile', icon: Building2, end: true },
];

export default function B2bPortalLayout() {
  const { theme, setTheme, user, clearSession } = useAuthStore();
  const logoutMut = useLogoutMutation();
  const navigate = useNavigate();
  const isDark = theme === 'dark';
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try { await logoutMut.mutateAsync(); } catch { /* ignore */ }
    clearSession();
    navigate('/agent/login');
  };

  const navContent = (
    <>
      <div>
        <div className={`px-2 py-3 mb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
          <div className="font-bold text-base tracking-tight text-blue-500">JUST Tours · B2B</div>
          <div className={`text-xs truncate mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{user?.name}</div>
        </div>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isDark
                        ? 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className={`pt-3 mt-4 border-t space-y-1 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
        <button
          type="button"
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition cursor-pointer ${
            isDark ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-500 hover:bg-rose-500/10 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Mobile Header */}
      <header className={`md:hidden flex items-center justify-between px-4 py-3 border-b ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="font-bold text-base text-blue-500">JUST Tours · B2B</div>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle Menu"
          className="p-2 rounded-lg border border-slate-700/40"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className={`md:hidden p-4 border-b flex flex-col justify-between ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          {navContent}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className={`hidden md:flex w-64 shrink-0 border-r p-4 flex-col justify-between ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        {navContent}
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
