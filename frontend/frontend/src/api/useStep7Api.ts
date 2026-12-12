import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface QuotationItemRecord {
  id?: string;
  service_type: string;
  description: string;
  qty: string;
  unit_rate: string;
  discount: string;
  taxable_value?: string;
  tax_code_id?: string | null;
  tax_amount: string;
  total?: string;
  cost_snapshot?: string;
}

export interface QuotationRecord {
  id: string;
  quotation_no: string;
  revision_no: number;
  lead_id: string | null;
  customer_id: string | null;
  agent_id: string | null;
  package_id: string | null;
  issue_date: string;
  valid_until: string;
  status: string;
  travel_start: string | null;
  travel_end: string | null;
  subtotal: string;
  discount_total: string;
  taxable_total: string;
  tax_total: string;
  grand_total: string;
  terms: string | null;
  inclusions: string | null;
  exclusions: string | null;
  cancellation_policy: string | null;
  prepared_by: string;
  approver_id: string | null;
  accepted_at: string | null;
  created_at: string;
  lead?: { id: string; lead_no: string; contact_name: string } | null;
  customer?: { id: string; name: string } | null;
  agent?: { id: string; trading_name: string } | null;
  preparer?: { id: string; name: string } | null;
}

export interface QuotationDetailRecord extends QuotationRecord {
  items: QuotationItemRecord[];
}

export interface QuotationRevisionSummary {
  id: string;
  quotation_no: string;
  revision_no: number;
  status: string;
  grand_total: string;
  created_at: string;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export function useQuotationsQuery(params: { search?: string; status?: string; page?: number; page_size?: number }) {
  return useQuery({
    queryKey: ['quotations', params],
    queryFn: () => apiRequest<PaginatedResponse<QuotationRecord>>(`/quotations${qs(params)}`),
  });
}

export function useQuotationDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['quotations', id],
    queryFn: () =>
      apiRequest<{
        data: QuotationDetailRecord;
        meta: { revisions: QuotationRevisionSummary[]; requires_approval: boolean };
      }>(`/quotations/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreateQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: QuotationDetailRecord }>('/quotations', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `quote-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quotations'] }),
  });
}

export function useCalculateQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, items }: { id: string; items?: QuotationItemRecord[] }) =>
      apiRequest(`/quotations/${id}/calculate`, {
        method: 'POST',
        body: JSON.stringify(items ? { items } : {}),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
    },
  });
}

export function useQuotationActionMutation(action: 'submit-approval' | 'approve' | 'reject-approval' | 'revise' | 'withdraw' | 'accept') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, remarks }: { id: string; remarks?: string }) =>
      apiRequest<{ data: QuotationRecord }>(`/quotations/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify(remarks ? { remarks } : {}),
        idempotencyKey: `q-${action}-${crypto.randomUUID()}`,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
    },
  });
}

export function useSendQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, channel }: { id: string; channel: 'email' | 'whatsapp' }) =>
      apiRequest(`/quotations/${id}/send`, {
        method: 'POST',
        body: JSON.stringify({ channel }),
        idempotencyKey: `q-send-${crypto.randomUUID()}`,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
    },
  });
}
