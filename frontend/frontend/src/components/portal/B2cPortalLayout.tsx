import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquarePlus,
  FileCheck,
  Briefcase,
  CreditCard,
  FileText,
  LifeBuoy,
  Star,
  UserCheck,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useLogoutMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';

const NAV = [
  { to: '/customer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/customer/enquiries', label: 'Enquiries', icon: MessageSquarePlus },
  { to: '/customer/quotations', label: 'Quotations', icon: FileCheck },
  { to: '/customer/bookings', label: 'My Bookings', icon: Briefcase },
  { to: '/customer/payments', label: 'Payments', icon: CreditCard },
  { to: '/customer/documents', label: 'Documents', icon: FileText },
  { to: '/customer/support', label: 'Support', icon: LifeBuoy },
  { to: '/customer/feedback', label: 'Feedback', icon: Star },
  { to: '/customer/profile', label: 'Profile & Travellers', icon: UserCheck },
];

export default function B2cPortalLayout() {
  const { theme, setTheme, user, clearSession } = useAuthStore();
  const logoutMut = useLogoutMutation();
  const navigate = useNavigate();
  const location = useLocation();
  const isDark = theme === 'dark';

  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  // Close mobile drawer automatically after navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Keyboard support: Escape closes mobile drawer and restores focus to menu toggle
  useEffect(() => {
    if (!mobileOpen) return;
    closeButtonRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    setMobileOpen(false);
    try {
      await logoutMut.mutateAsync();
    } catch {
      /* ignore logout errors on client */
    }
    clearSession();
    navigate('/customer/login');
  };

  const renderNavLinks = (onItemSelect?: () => void) => (
    <nav className="space-y-1" aria-label="Customer portal navigation">
      {NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => onItemSelect?.()}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : isDark
                  ? 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  const renderFooterActions = () => (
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
        <LogOut className="w-4 h-4 shrink-0" /> Logout
      </button>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Mobile Header (< 768px) */}
      <header
        className={`md:hidden sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3 border-b ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div className="min-w-0">
          <div className="font-bold text-base text-blue-500 leading-tight">JUST Tours · Guest</div>
          {user?.name && (
            <div className={`text-xs truncate ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{user.name}</div>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`p-2 rounded-lg border cursor-pointer ${
              isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="b2c-mobile-drawer"
            className={`p-2 rounded-lg border cursor-pointer ${
              isDark ? 'border-slate-700 text-slate-200 hover:bg-slate-800' : 'border-slate-300 text-slate-800 hover:bg-slate-100'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer (< 768px) */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            aria-hidden="true"
            onClick={() => {
              setMobileOpen(false);
              menuButtonRef.current?.focus();
            }}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
          />
          <div
            id="b2c-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Customer Portal Menu"
            className={`relative z-10 w-72 max-w-[85vw] h-full border-r p-4 flex flex-col justify-between overflow-y-auto shadow-2xl ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div>
              <div className={`flex items-center justify-between gap-2 px-2 py-2.5 mb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
                <div className="min-w-0">
                  <div className="font-bold text-base text-blue-500 truncate">JUST Tours · Guest</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.name}</div>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    menuButtonRef.current?.focus();
                  }}
                  aria-label="Close navigation menu"
                  className={`p-1.5 rounded-lg border cursor-pointer ${
                    isDark ? 'border-slate-700 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
            {renderFooterActions()}
          </div>
        </div>
      )}

      {/* Desktop Sidebar (>= 768px) */}
      <aside className={`hidden md:flex w-60 shrink-0 border-r p-4 flex-col justify-between ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div>
          <div className={`px-2 py-3 mb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="font-bold text-base text-blue-500">JUST Tours · Guest</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.name}</div>
          </div>
          {renderNavLinks()}
        </div>
        {renderFooterActions()}
      </aside>

      <main className="flex-1 min-w-0 p-4 md:p-6 overflow-x-auto">
        <div className="w-full max-w-6xl mx-auto min-w-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
