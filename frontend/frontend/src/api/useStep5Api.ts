import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface LeadRecord {
  id: string;
  lead_no: string;
  lead_type: 'B2B' | 'B2C';
  agent_id: string | null;
  customer_id: string | null;
  source_id: string | null;
  campaign: string | null;
  contact_name: string;
  mobile: string;
  email: string | null;
  travel_start: string | null;
  travel_end: string | null;
  adults: number;
  children: number;
  infants: number;
  rooms: number | null;
  hotel_category: string | null;
  transport: string | null;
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
  owner?: { id: string; name: string; email: string } | null;
  source?: { id: string; name: string } | null;
  agent?: { id: string; agent_code?: string; trading_name: string } | null;
  customer?: { id: string; customer_code?: string; name: string } | null;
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
    queryFn: () => apiRequest<PaginatedResponse<LeadRecord>>(`/leads${qs(params)}`),
  });
}

export function useLeadDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['leads', id],
    queryFn: () => apiRequest<{ data: LeadDetailRecord }>(`/leads/${id}`),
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
