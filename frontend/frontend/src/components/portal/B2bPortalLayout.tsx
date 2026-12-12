import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ListChecks,
  FileCheck,
  Briefcase,
  CreditCard,
  BookOpen,
  FileText,
  LifeBuoy,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const NAV_ITEMS = [
  { to: '/agent/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/agent/enquiries/new', label: 'New Enquiry', icon: PlusCircle },
  { to: '/agent/enquiries', label: 'My Enquiries', icon: ListChecks },
  { to: '/agent/quotations', label: 'My Quotations', icon: FileCheck },
  { to: '/agent/bookings', label: 'My Bookings', icon: Briefcase },
  { to: '/agent/payments', label: 'Payments', icon: CreditCard },
  { to: '/agent/ledger', label: 'Ledger & Ageing', icon: BookOpen },
  { to: '/agent/documents', label: 'Documents', icon: FileText },
  { to: '/agent/support', label: 'Support', icon: LifeBuoy },
];

export default function B2bPortalLayout() {
  const { theme, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const isDark = theme === 'dark';

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <aside className={`w-64 shrink-0 border-r p-4 flex flex-col justify-between ${isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div>
          <div className="px-2 py-3 mb-4 border-b border-slate-800">
            <div className="font-bold text-base tracking-tight text-blue-500">JUST Tours · B2B</div>
            <div className="text-xs text-slate-400 truncate">{user?.name}</div>
          </div>
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                      isActive ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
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
          onClick={() => {
            logout();
            navigate('/agent/login');
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-rose-400 hover:bg-rose-950/30"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </aside>

      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
