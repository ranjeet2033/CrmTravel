import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatINR, formatDate, formatRoomAllocation, formatRoomRequirement, normalizeLeadType } from '../utils/formatters';
import { buildGuestMailTemplate, GUEST_MAIL_PRESETS } from '../utils/guestMailTemplates';
import { amountInWordsINR, toPdfCompanyMeta } from '../utils/pdfDocuments';
import { useAuthStore } from '../store/authStore';
import { apiRequest } from '../api/justToursClient';
import { queryClient } from '../lib/queryClient';

describe('JUST Tours CRM Foundation UI Helpers', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('refreshes an expired session on the first profile request', async () => {
    const user = { id: 'staff', company_id: 'company' } as NonNullable<ReturnType<typeof useAuthStore.getState>['user']>;
    useAuthStore.getState().setSession('old', 'refresh', user);
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ data: { access_token: 'new', refresh_token: 'rotated', user } }))
      .mockResolvedValueOnce(Response.json({ data: user }));
    vi.stubGlobal('fetch', fetchMock);
    expect(await apiRequest('/auth/me')).toEqual({ data: user });
    expect(fetchMock.mock.calls[2][1].headers.get('Authorization')).toBe('Bearer new');
  });

  it('discards cached CRM records on sign-out', () => {
    queryClient.setQueryData(['leads'], ['previous account']);
    useAuthStore.getState().clearSession();
    expect(queryClient.getQueryData(['leads'])).toBeUndefined();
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
    expect(normalizeLeadType('b2c')).toBe('B2C');
    expect(normalizeLeadType('b2b')).toBe('B2B');
    expect(normalizeLeadType('Client (B2C Direct)')).toBe('B2C');
    expect(normalizeLeadType(null)).toBe('B2C');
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

  it('builds guest mail presets and resolves live company PDF metadata', () => {
    expect(GUEST_MAIL_PRESETS).toHaveLength(4);
    const proposalMail = buildGuestMailTemplate('proposal', {
      guestName: 'Sidrat',
      companyName: 'Himalaya Holidays',
      destination: 'Kashmir',
      quotationNo: 'QT-2026-009',
      quotationTotal: 45000,
    });
    expect(proposalMail.subject).toContain('Kashmir');
    expect(proposalMail.subject).toContain('Himalaya Holidays');
    expect(proposalMail.body).toContain('Dear Sidrat');
    expect(proposalMail.body).toContain('₹45,000.00');

    const meta = toPdfCompanyMeta({
      trade_name: 'Sain Travels',
      legal_name: 'Sain Travels Pvt Ltd',
      gstin: '27AAACS1234F1Z5',
      state_code: '27',
      address: 'MG Road, Mumbai',
      bank_details: { bank_name: 'SBI', account_number: '99887766', ifsc: 'SBIN0001234' },
    });
    expect(meta.name).toBe('Sain Travels');
    expect(meta.bank_details?.ifsc).toBe('SBIN0001234');
    expect(amountInWordsINR(45000)).toBe('INR Forty Five Thousand Only');
  });

  it('formats room requirements for query, packages, and quotations', () => {
    expect(formatRoomRequirement(2, 0)).toBe('1 Room');
    expect(formatRoomRequirement(3, 1)).toBe('1 Room + 1 Extra Bed + 1 Child with sharing');
    expect(formatRoomRequirement(4, 0)).toBe('2 Rooms');
    expect(formatRoomRequirement(4, 2)).toBe('2 Rooms + 2 Children with sharing');
    expect(formatRoomRequirement(3, 2, 2)).toBe('2 Rooms + 1 Child with sharing');
    expect(formatRoomRequirement(2, 2, 2)).toBe('2 Rooms');
    expect(formatRoomAllocation(1, 1, 1)).toBe('1 Room + 1 Extra Bed + 1 Child with sharing');
  });
});
