// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { api } from '../api/client';

afterEach(() => {
  localStorage.clear();
  api.setAuthToken(null);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(['quotation', 'invoice'] as const)('opens the authenticated %s print preview', async kind => {
  const preview = { document: document.implementation.createHTMLDocument(), closed: false };
  vi.spyOn(window, 'open').mockReturnValue(preview as unknown as Window);
  api.setAuthToken('test-session');
  localStorage.setItem('crm_workspace_id', 'workspace-1');
  const html = '<p>Print preview</p>';
  const fetchDocument = vi.fn().mockResolvedValue(new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=UTF-8' },
  }));
  vi.stubGlobal('fetch', fetchDocument);

  await api.openPrintPreview(kind, 42);

  expect(fetchDocument).toHaveBeenCalledWith(expect.stringMatching(
    new RegExp('/api/v1/crm/' + kind + 's/42/pdf$')
  ), expect.objectContaining({
    headers: expect.objectContaining({
      Authorization: 'Bearer test-session',
      'X-Workspace-Id': 'workspace-1',
      Accept: 'text/html',
    }),
  }));
  expect(preview.document.querySelector('iframe')?.srcdoc).toBe(html);
});
