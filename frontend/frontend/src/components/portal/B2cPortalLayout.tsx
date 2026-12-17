import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MessageSquarePlus, FileCheck, Briefcase, CreditCard, FileText, LifeBuoy, Star, UserCheck, LogOut } from 'lucide-react';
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
  const { theme, user, clearSession } = useAuthStore();
  const logoutMut = useLogoutMutation();
  const navigate = useNavigate();
  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <aside className={`w-60 shrink-0 border-r p-4 flex flex-col justify-between ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div>
          <div className={`px-2 py-3 mb-4 border-b ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <div className="font-bold text-base text-blue-500">JUST Tours · Guest</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.name}</div>
          </div>
          <nav className="space-y-1">
            {NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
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
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
        <button
          type="button"
          onClick={async () => {
            try { await logoutMut.mutateAsync(); } catch { /* ignore */ }
            clearSession();
            navigate('/customer/login');
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-400 cursor-pointer"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>
      <main className="flex-1 p-6 overflow-auto"><Outlet /></main>
    </div>
  );
}
