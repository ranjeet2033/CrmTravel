import { describe, it, expect, beforeEach } from 'vitest';
import { formatINR, formatDate } from '../utils/formatters';
import { useAuthStore } from '../store/authStore';

describe('JUST Tours CRM Foundation UI Helpers', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('formats INR with Indian grouping and 2 decimals', () => {
    expect(formatINR(100000)).toBe('₹1,00,000.00');
    expect(formatINR('2500000.5')).toBe('₹25,00,000.50');
    expect(formatINR(null)).toBe('₹0.00');
  });

  it('formats UTC dates to DD-MM-YYYY in Asia/Kolkata', () => {
    // 2026-04-01T20:00:00Z is 2026-04-02 01:30 IST
    expect(formatDate('2026-04-01T20:00:00Z')).toBe('02-04-2026');
    expect(formatDate('2026-04-01T20:00:00Z', true)).toBe('02-04-2026 01:30 IST');
    expect(formatDate(null)).toBe('—');
  });

  it('enforces deny-by-default and scope hierarchy in useAuthStore.can()', () => {
    const store = useAuthStore.getState();
    expect(store.can('users', 'view')).toBe(false);

    store.setSession('acc', 'ref', {
      id: 'u1',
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
        leads: { view: 'team', create: 'own' },
      },
    });

    const updated = useAuthStore.getState();
    expect(updated.can('leads', 'view')).toBe(true);
    expect(updated.can('leads', 'view', 'own')).toBe(true);
    expect(updated.can('leads', 'view', 'team')).toBe(true);
    expect(updated.can('leads', 'view', 'all')).toBe(false);
    expect(updated.can('users', 'view')).toBe(false);
  });
});
