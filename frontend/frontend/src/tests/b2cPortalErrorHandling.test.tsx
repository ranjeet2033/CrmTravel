// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  B2cBookingsPage,
  B2cEnquiriesPage,
  B2cPaymentsPage,
  B2cProfilePage,
  B2cSupportPage,
} from '../components/portal/B2cPortalPages';
import { useAuthStore } from '../store/authStore';

// React 19 testing flag for act()
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function flushPromises() {
  return new Promise<void>((resolve) => setTimeout(resolve, 0));
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, val: string) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : el instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : HTMLInputElement.prototype;
  const desc = Object.getOwnPropertyDescriptor(proto, 'value');
  desc?.set?.call(el, val);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function renderWithProviders(ui: React.ReactElement) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  act(() => {
    root.render(
      <QueryClientProvider client={qc}>
        <MemoryRouter>{ui}</MemoryRouter>
      </QueryClientProvider>
    );
  });
  return { container, root, qc };
}

describe('Customer Portal Form Error Handling & Retry Idempotency (Step 2)', () => {
  let unhandledErrors: unknown[] = [];
  const onUnhandled = (e: PromiseRejectionEvent) => {
    e.preventDefault();
    unhandledErrors.push(e.reason);
  };

  beforeEach(() => {
    unhandledErrors = [];
    window.addEventListener('unhandledrejection', onUnhandled);
    useAuthStore.getState().setSession('cust-token', 'cust-refresh', {
      id: 'u-cust',
      company_id: 'comp-1',
      name: 'Riya Sharma',
      email: 'customer@justtours.in',
      mobile: '9876543215',
      status: 'active',
      mfa_enabled: false,
      last_login_at: null,
      roles: [{ id: 'r-b2c', name: 'B2C Customer', slug: 'b2c_customer', is_primary: true }],
      employee: null,
      permissions: {},
    });
  });

  afterEach(async () => {
    await act(async () => { await flushPromises(); });
    window.removeEventListener('unhandledrejection', onUnhandled);
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
    act(() => { useAuthStore.getState().clearSession(); });
  });

  it('recovers from simulated 422 and network failure on B2cProfilePage and reuses Idempotency-Key safely on retry', async () => {
    let postCall = 0;
    const sentKeys: string[] = [];
    let travellers: Array<{ id: string; full_name: string; dob: null; nationality: string; masked_document_ref: null }> = [];

    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();
      if (url.endsWith('/portal/customer/profile') && method === 'GET') {
        return Response.json({
          data: {
            customer: { id: 'c1', customer_code: 'CUST-DEMO-01', name: 'Riya Sharma', email: 'customer@justtours.in', mobile: '9876543215' },
            travellers,
          },
        });
      }
      if (url.endsWith('/portal/customer/travellers') && method === 'POST') {
        postCall++;
        const headers = new Headers(init?.headers);
        sentKeys.push(headers.get('Idempotency-Key') || '');
        if (postCall === 1) {
          return Response.json(
            {
              message: 'The full name field must not be greater than 120 characters.',
              field_errors: { full_name: ['The full name field must not be greater than 120 characters.'] },
            },
            { status: 422 }
          );
        }
        if (postCall === 2) {
          throw new TypeError('Failed to fetch');
        }
        const payload = JSON.parse(String(init?.body || '{}'));
        const created = { id: 'trav-1', full_name: payload.full_name, dob: null, nationality: payload.nationality || 'Indian', masked_document_ref: null };
        travellers = [created];
        return Response.json({ data: created }, { status: 201 });
      }
      return Response.json({ data: [] });
    });
    vi.stubGlobal('fetch', fetchMock);

    const { container, root } = renderWithProviders(<B2cProfilePage />);
    await act(async () => { await flushPromises(); });

    const nameInput = container.querySelector('#traveller-full-name') as HTMLInputElement;
    const form = container.querySelector('form') as HTMLFormElement;
    expect(nameInput).toBeTruthy();

    // 1. 121-char local validation prevents invalid POST and preserves input
    await act(async () => {
      setNativeValue(nameInput, 'Z'.repeat(121));
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('120');
    expect(nameInput.value).toHaveLength(121);
    expect(postCall).toBe(0);

    // 2. Simulated 422 server failure shows readable error & preserves entered name
    const valid120 = 'A'.repeat(120);
    await act(async () => {
      setNativeValue(nameInput, valid120);
    });
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('120 characters');
    expect(container.querySelector('#traveller-full-name-error')?.textContent).toContain('120 characters');
    expect(nameInput.value).toBe(valid120);

    // 3. Simulated network failure preserves input & retains Idempotency-Key for next retry
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(container.querySelector('[role="alert"]')?.textContent).toContain('Network error — could not connect to the server');
    expect(nameInput.value).toBe(valid120);

    // 4. Retry succeeds using same Idempotency-Key as transient failure and creates single record
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(postCall).toBe(3);
    expect(sentKeys[1]).toBeTruthy();
    expect(sentKeys[2]).toBe(sentKeys[1]);
    expect(container.textContent).toContain(valid120);
    expect(nameInput.value).toBe('');
    expect(unhandledErrors).toEqual([]);

    act(() => root.unmount());
  });

  it('recovers cleanly on enquiry, payment, amendment, and support forms without unhandled rejections', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method || 'GET').toUpperCase();
      if (url.endsWith('/portal/customer/bookings') && method === 'GET') {
        return Response.json({
          data: [{ id: 'bk-1', booking_no: 'JT/BK/DEMO/0001', total: '31500.00', balance: '21500.00', financial_status: 'partially_paid', operations_status: 'confirmed', amendments: [] }],
        });
      }
      if (url.endsWith('/portal/customer/payments') && method === 'GET') {
        return Response.json({ data: { sessions: [], receipts: [] } });
      }
      if (url.endsWith('/portal/customer/support-tickets') && method === 'GET') {
        return Response.json({ data: [] });
      }
      if (url.endsWith('/portal/customer/enquiries') && method === 'GET') {
        return Response.json({ data: [] });
      }
      return Response.json({ message: 'Simulated server validation error' }, { status: 422 });
    }));

    // Enquiry simulated 422 preserves entered requirement
    const enq = renderWithProviders(<B2cEnquiriesPage />);
    await act(async () => { await flushPromises(); });
    const reqInput = enq.container.querySelector('input[placeholder*="Destination"]') as HTMLInputElement;
    const enqForm = enq.container.querySelector('form') as HTMLFormElement;
    await act(async () => { setNativeValue(reqInput, 'Shimla 4N'); });
    await act(async () => {
      enqForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(enq.container.querySelector('[role="alert"]')?.textContent).toContain('Simulated server validation error');
    expect(reqInput.value).toBe('Shimla 4N');
    act(() => enq.root.unmount());

    // Payments blocks over-balance client-side cleanly
    const pay = renderWithProviders(<B2cPaymentsPage />);
    for (let i = 0; i < 10 && !pay.container.querySelector('option[value="bk-1"]'); i++) {
      await act(async () => { await flushPromises(); });
    }
    const sel = pay.container.querySelector('select[aria-label="Select booking"]') as HTMLSelectElement;
    const amt = pay.container.querySelector('input[aria-label="Payment amount"]') as HTMLInputElement;
    const payForm = pay.container.querySelector('form') as HTMLFormElement;
    await act(async () => {
      setNativeValue(sel, 'bk-1');
      setNativeValue(amt, '999999');
    });
    await act(async () => {
      payForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(pay.container.querySelector('[role="alert"]')?.textContent).toContain('cannot exceed the outstanding booking balance');
    expect(amt.value).toBe('999999');
    act(() => pay.root.unmount());

    // Bookings amendment validates reason note and recovers on 422
    const bk = renderWithProviders(<B2cBookingsPage />);
    let openAmendBtn: HTMLButtonElement | undefined;
    for (let i = 0; i < 10 && !openAmendBtn; i++) {
      await act(async () => { await flushPromises(); });
      openAmendBtn = Array.from(bk.container.querySelectorAll('button')).find((b) => b.textContent?.includes('Request Amendment'));
    }
    await act(async () => { openAmendBtn!.click(); });
    const reasonTa = bk.container.querySelector('#amend-reason-bk-1') as HTMLTextAreaElement;
    const submitAmendBtn = Array.from(bk.container.querySelectorAll('button')).find((b) => b.textContent?.includes('Submit Amendment'))!;
    await act(async () => { submitAmendBtn.click(); });
    expect(bk.container.querySelector('[role="alert"]')?.textContent).toContain('at least 3 characters');
    await act(async () => { setNativeValue(reasonTa, 'Change dates to May'); });
    await act(async () => {
      submitAmendBtn.click();
      await flushPromises();
    });
    expect(bk.container.querySelector('[role="alert"]')?.textContent).toContain('Simulated server validation error');
    expect(reasonTa.value).toBe('Change dates to May');
    act(() => bk.root.unmount());

    // Support ticket simulated 422 preserves fields
    const sup = renderWithProviders(<B2cSupportPage />);
    await act(async () => { await flushPromises(); });
    const subInput = sup.container.querySelector('input[placeholder="Subject"]') as HTMLInputElement;
    const msgTa = sup.container.querySelector('textarea[placeholder="Message"]') as HTMLTextAreaElement;
    const supForm = sup.container.querySelector('form') as HTMLFormElement;
    await act(async () => {
      setNativeValue(subInput, 'Ticket Subject Test');
      setNativeValue(msgTa, 'Detailed support issue text');
    });
    await act(async () => {
      supForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await flushPromises();
    });
    expect(sup.container.querySelector('[role="alert"]')?.textContent).toContain('Simulated server validation error');
    expect(subInput.value).toBe('Ticket Subject Test');
    expect(msgTa.value).toBe('Detailed support issue text');
    act(() => sup.root.unmount());

    expect(unhandledErrors).toEqual([]);
  });
});
