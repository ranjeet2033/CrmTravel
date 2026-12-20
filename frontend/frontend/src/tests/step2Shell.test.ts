import { describe, it, expect, beforeEach } from 'vitest';
import {
  LEAD_STATUSES,
  QUOTATION_STATUSES,
  BOOKING_FINANCIAL_STATUSES,
  BOOKING_OPERATIONS_STATUSES,
  RESERVATION_STATUSES,
  INVOICE_STATUSES,
  PAYMENT_STATUSES,
  getStatusMeta,
} from '../constants/statuses';
import { useAuthStore } from '../store/authStore';

describe('Step 2 Shell, Statuses & Permission Visibility (X-03, X-04)', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('covers all SRS 6.4 and Appendix A status categories in STATUS_REGISTRY', () => {
    const all = [
      ...LEAD_STATUSES,
      ...QUOTATION_STATUSES,
      ...BOOKING_FINANCIAL_STATUSES,
      ...BOOKING_OPERATIONS_STATUSES,
      ...RESERVATION_STATUSES,
      ...INVOICE_STATUSES,
      ...PAYMENT_STATUSES,
    ];
    all.forEach((s) => {
      const meta = getStatusMeta(s);
      expect(meta.value).toBe(s);
      expect(meta.label.length).toBeGreaterThan(0);
    });
  });

  it('X-03: hides navigation modules and financial widgets without permission', () => {
    useAuthStore.getState().setSession('acc', 'ref', {
      id: 'u-sales',
      company_id: 'c1',
      name: 'Sales Exec',
      email: 'sales@justtours.in',
      mobile: null,
      status: 'active',
      mfa_enabled: false,
      last_login_at: null,
      roles: [{ id: 'r1', name: 'Sales Executive', slug: 'sales_executive', is_primary: true }],
      employee: null,
      permissions: {
        dashboard: { view: 'own' },
        leads: { view: 'own', create: 'own' },
        quotations: { view: 'own' },
        bookings: { view: 'own' },
      },
    });

    const can = useAuthStore.getState().can;
    // Permitted nav items
    expect(can('dashboard', 'view')).toBe(true);
    expect(can('leads', 'view')).toBe(true);
    expect(can('quotations', 'view')).toBe(true);
    expect(can('bookings', 'view')).toBe(true);

    // Hidden nav items without permission
    expect(can('users', 'view')).toBe(false);
    expect(can('roles', 'view')).toBe(false);
    expect(can('audit_logs', 'view')).toBe(false);
    expect(can('invoices', 'view')).toBe(false);
    expect(can('reports', 'view')).toBe(false);
  });

  it('X-04: theme and fontScale toggle cleanly in auth store', () => {
    const store = useAuthStore.getState();
    expect(store.theme).toBe('dark');
    expect(store.fontScale).toBe('normal');
    store.setTheme('light');
    store.setFontScale('large');
    expect(useAuthStore.getState().theme).toBe('light');
    expect(useAuthStore.getState().fontScale).toBe('large');
    store.setFontScale('xlarge');
    expect(useAuthStore.getState().fontScale).toBe('xlarge');
    store.setTheme('dark');
    store.setFontScale('normal');
    expect(useAuthStore.getState().theme).toBe('dark');
    expect(useAuthStore.getState().fontScale).toBe('normal');
  });
});
