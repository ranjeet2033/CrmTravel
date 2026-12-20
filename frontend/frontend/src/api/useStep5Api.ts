import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';
import { MessageRecord } from './useStep14Api';

export interface LeadNoteRecord {
  id: string;
  lead_id: string;
  author_id: string | null;
  body: string;
  created_at: string;
  author?: { id: string; name: string } | null;
}

export interface LeadQuotationSummary {
  id: string;
  lead_id: string | null;
  quotation_no: string;
  revision_no: number;
  package_id: string | null;
  status: string;
  issue_date?: string;
  valid_until: string;
  travel_start?: string | null;
  travel_end?: string | null;
  subtotal?: string;
  discount_total?: string;
  taxable_total?: string;
  tax_total?: string;
  grand_total: string;
  terms?: string | null;
  inclusions?: string | null;
  exclusions?: string | null;
  package?: { id: string; package_code?: string; name: string; duration_nights?: number; duration_days?: number } | null;
  items?: Array<{
    id: string;
    service_type: string;
    description: string;
    qty: string;
    unit_rate: string;
    discount: string;
    taxable_value: string;
    tax_amount: string;
    total: string;
  }>;
}

export interface LeadBookingSummary {
  id: string;
  booking_no: string;
  booking_type: 'B2B' | 'B2C';
  quotation_id: string | null;
  booking_date: string;
  travel_start: string | null;
  travel_end: string | null;
  selling_value: string;
  discount: string;
  tax: string;
  total: string;
  advance_required: string;
  advance_received: string;
  balance: string;
  financial_status: string;
  operations_status: string;
  services?: Array<{ id: string; service_type: string; description: string; cost: string; selling_value: string }>;
  travellers?: Array<{ id: string; full_name: string; dob: string | null; nationality: string; document_ref_masked: string | null }>;
  vouchers?: Array<{
    id: string;
    voucher_no: string;
    voucher_type: string;
    status: string;
    issued_at: string | null;
    reservation?: {
      id: string;
      confirmation_no?: string | null;
      check_in?: string | null;
      check_out?: string | null;
      rooms?: number;
      room_type?: string | null;
      hotel?: { id: string; name: string; address?: string | null } | null;
      supplier?: { id: string; name: string; mobile?: string | null } | null;
    } | null;
  }>;
  invoices?: Array<{
    id: string;
    invoice_no: string | null;
    invoice_type?: string;
    invoice_date: string;
    due_date?: string | null;
    place_of_supply?: string;
    taxable_total?: string;
    tax_total?: string;
    grand_total: string;
    status: string;
    items?: Array<{
      id: string;
      description: string;
      sac: string;
      qty: string;
      rate?: string;
      taxable_value: string;
      cgst: string;
      sgst: string;
      igst: string;
      total: string;
    }>;
  }>;
  receipts?: Array<{ id: string; receipt_no: string; receipt_date: string; amount: string; mode: string; status: string }>;
  reservations?: Array<{
    id: string;
    room_type?: string | null;
    check_in?: string;
    check_out?: string;
    confirmation_no: string | null;
    status: string;
    vendor?: { id: string; name: string } | null;
    hotel?: { id: string; name: string } | null;
  }>;
  expenses?: Array<{ id: string; expense_type: string; amount: string; itc_review_status?: string }>;
}

export interface LeadRecord {
  id: string;
  lead_no: string;
  lead_type: 'B2B' | 'B2C';
  agent_id: string | null;
  customer_id: string | null;
  source_id: string | null;
  campaign: string | null;
  salutation: string | null;
  contact_name: string;
  mobile: string;
  email: string | null;
  destination_name: string | null;
  travel_month: string | null;
  travel_start: string | null;
  travel_end: string | null;
  adults: number;
  children: number;
  infants: number;
  rooms: number | null;
  hotel_category: string | null;
  transport: string | null;
  service_type: string | null;
  budget: string | null;
  special_requirements: string | null;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: string;
  owner_user_id: string | null;
  team: string | null;
  next_followup_at: string | null;
  lost_reason: string | null;
  version: number;
  created_at: string;
  updated_at?: string;
  owner?: { id: string; name: string; email: string } | null;
  source?: { id: string; name: string } | null;
  agent?: {
    id: string;
    agent_code?: string;
    legal_name?: string;
    trading_name: string;
    contact_name?: string;
    mobile?: string;
    email?: string | null;
    gstin?: string | null;
    credit_limit?: string;
    credit_days?: number;
    status?: string;
  } | null;
  customer?: { id: string; customer_code?: string; name: string; mobile?: string; email?: string | null } | null;
  destinations?: { id: string; name: string }[];
  quotations?: LeadQuotationSummary[];
  notes?: LeadNoteRecord[];
  followups?: FollowupRecord[];
}

export interface LeadIndexResponse extends PaginatedResponse<LeadRecord> {
  meta: PaginatedResponse<LeadRecord>['meta'] & {
    total_all?: number;
    status_counts?: Record<string, number>;
  };
}

export interface FollowupRecord {
  id: string;
  lead_id: string;
  due_at: string;
  channel: 'phone' | 'whatsapp' | 'email' | 'meeting';
  notes: string | null;
  outcome: string | null;
  completed_at: string | null;
  owner?: { id: string; name: string };
}

export interface LeadActivityRecord {
  id: string;
  type: string;
  description: string;
  occurred_at: string;
  actor?: { id: string; name: string } | null;
}

export interface LeadDetailRecord extends LeadRecord {
  followups: FollowupRecord[];
  activities: LeadActivityRecord[];
  notes: LeadNoteRecord[];
  quotations: LeadQuotationSummary[];
  bookings: LeadBookingSummary[];
  assignments?: Array<{ id: string; assigned_at: string; reason: string | null; assignee?: { id: string; name: string } | null }>;
}

export interface LeadDetailResponse {
  data: LeadDetailRecord;
  meta?: {
    messages: MessageRecord[];
  };
}

export interface DuplicateLeadMatch {
  id: string;
  lead_no: string;
  contact_name: string;
  mobile: string;
  email: string | null;
  status: string;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export function useLeadsQuery(params: {
  search?: string;
  lead_type?: string;
  status?: string;
  owner_user_id?: string;
  source_id?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_dir?: string;
}) {
  return useQuery({
    queryKey: ['leads', params],
    queryFn: () => apiRequest<LeadIndexResponse>(`/leads${qs(params)}`),
  });
}

export function useLeadDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['leads', id],
    queryFn: () => apiRequest<LeadDetailResponse>(`/leads/${id}`),
    enabled: Boolean(id),
  });
}

export function useLeadDuplicatesQuery(mobile: string, email: string) {
  return useQuery({
    queryKey: ['lead-duplicates', mobile, email],
    queryFn: () => apiRequest<{ data: DuplicateLeadMatch[] }>(`/leads/duplicates${qs({ mobile, email })}`),
    enabled: mobile.trim().length >= 10 || email.includes('@'),
  });
}

export function useCreateLeadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: LeadRecord; meta: { duplicate_warning: boolean; duplicates: DuplicateLeadMatch[] } }>('/leads', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `lead-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });
}

export function useUpdateLeadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: LeadRecord }>(`/leads/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}

export function useAssignLeadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, assigned_user_id, reason }: { id: string; assigned_user_id: string; reason?: string }) =>
      apiRequest(`/leads/${id}/assign`, {
        method: 'POST',
        body: JSON.stringify({ assigned_user_id, reason }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}

export function useAddFollowupMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { due_at: string; channel: string; notes?: string } }) =>
      apiRequest(`/leads/${id}/followups`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}

export function useCompleteFollowupMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ followupId, outcome }: { followupId: string; outcome: string }) =>
      apiRequest(`/followups/${followupId}/complete`, {
        method: 'PATCH',
        body: JSON.stringify({ outcome }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });
}

export function useConvertLeadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/leads/${id}/convert`, { method: 'POST' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', id] });
    },
  });
}

export function useMarkLeadLostMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, lost_reason }: { id: string; lost_reason: string }) =>
      apiRequest(`/leads/${id}/mark-lost`, {
        method: 'POST',
        body: JSON.stringify({ lost_reason }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}

export function useAddLeadNoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      apiRequest<{ data: LeadNoteRecord }>(`/leads/${id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ body }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}

export function useUpdateLeadStatusMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) =>
      apiRequest<{ data: LeadRecord }>(`/leads/${id}/status`, {
        method: 'POST',
        body: JSON.stringify({ status, note }),
      }),
    onSuccess: (res, vars) => {
      qc.setQueryData<LeadDetailResponse>(['leads', vars.id], (old) =>
        old
          ? {
              ...old,
              data: {
                ...old.data,
                status: res.data.status,
                version: res.data.version,
                lost_reason: res.data.lost_reason,
                updated_at: res.data.updated_at,
              },
            }
          : old
      );
      qc.invalidateQueries({ queryKey: ['leads'] });
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}

export function useBulkAssignLeadsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { lead_ids: string[]; assigned_user_id: string; reason?: string }) =>
      apiRequest<{ data: { updated: number } }>('/leads/bulk-assign', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });
}

export function useBulkDeleteLeadsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (lead_ids: string[]) =>
      apiRequest<{ data: { deleted: number } }>('/leads/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ lead_ids }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leads'] }),
  });
}

export function useSendSupplierEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { vendor_ids: string[]; subject: string; body: string } }) =>
      apiRequest<{ data: { sent_count: number; message_ids: string[] } }>(`/leads/${id}/send-supplier-enquiry`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['leads', vars.id] });
    },
  });
}
