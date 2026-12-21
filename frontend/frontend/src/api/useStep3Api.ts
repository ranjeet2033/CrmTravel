import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface AgentRecord {
  id: string;
  agent_code: string;
  legal_name: string;
  trading_name: string;
  contact_name: string;
  mobile: string;
  email: string;
  address: string | null;
  city: string | null;
  state: string | null;
  pin: string | null;
  pan: string | null;
  gstin: string | null;
  category: 'retail' | 'corporate' | 'dmc' | 'consolidator';
  negotiated_rate: string;
  commission: string;
  credit_limit: string;
  credit_days: number;
  kyc_status: 'pending' | 'verified' | 'approved' | 'rejected';
  status: 'active' | 'inactive' | 'blocked';
  created_at: string;
  rates?: AgentRateRecord[];
  documents?: AgentDocumentRecord[];
  user_links?: Array<{
    id: string;
    portal_role: string;
    user?: { id: string; name: string; email: string; status: string };
  }>;
}

export interface AgentRateRecord {
  id: string;
  agent_id: string;
  rule: Record<string, string | number>;
  effective_from: string;
  effective_to: string | null;
}

export interface AgentDocumentRecord {
  id: string;
  type: string;
  verification_status: string;
  remarks: string | null;
  file?: { id: string; file_name: string; mime_type: string; size: number };
}

export interface AgentLedgerData {
  agent_id: string;
  agent_code: string;
  currency_code: string;
  opening_balance: string;
  invoices: Array<Record<string, string>>;
  receipts: Array<Record<string, string>>;
  credit_debit_notes: Array<Record<string, string>>;
  closing_balance: string;
}

export interface CustomerRecord {
  id: string;
  customer_code: string;
  name: string;
  mobile: string;
  email: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pin: string | null;
  pan: string | null;
  gstin: string | null;
  communication_channel: 'whatsapp' | 'email' | 'sms' | 'phone';
  status: 'active' | 'inactive';
  notes: string | null;
  created_at: string;
}

export interface TravellerRecord {
  id: string;
  customer_id: string;
  full_name: string;
  dob: string | null;
  nationality: string;
  document_ref_masked: string | null;
  document_expiry: string | null;
}

export interface CustomerDocumentRecord {
  id: string;
  type: string;
  expiry: string | null;
  file?: { id: string; file_name: string; mime_type: string; size: number };
}

export interface ConsentRecord {
  id: string;
  channel: string;
  purpose: string;
  status: string;
  source: string;
  captured_at: string;
}

export interface CustomerHistoryData {
  customer_id: string;
  enquiries: Array<Record<string, string>>;
  quotations: Array<Record<string, string>>;
  bookings: Array<Record<string, string>>;
  invoices: Array<Record<string, string>>;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

// Agents
export function useAgentsQuery(params: { search?: string; status?: string; kyc_status?: string; page?: number; page_size?: number; sort_by?: string; sort_dir?: string }, enabled = true) {
  return useQuery({
    queryKey: ['agents', params],
    queryFn: () => apiRequest<PaginatedResponse<AgentRecord>>(`/agents${qs(params)}`),
    enabled,
  });
}

export function useAgentDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['agents', id],
    queryFn: () => apiRequest<{ data: AgentRecord }>(`/agents/${id}`),
    enabled: Boolean(id),
  });
}

export function useAgentLedgerQuery(id: string | null) {
  return useQuery({
    queryKey: ['agents', id, 'ledger'],
    queryFn: () => apiRequest<{ data: AgentLedgerData }>(`/agents/${id}/ledger`),
    enabled: Boolean(id),
  });
}

export function useCreateAgentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<AgentRecord>) =>
      apiRequest<{ data: AgentRecord }>('/agents', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `agent-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['agents'] }),
  });
}

export function useUpdateAgentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<AgentRecord> }) =>
      apiRequest<{ data: AgentRecord }>(`/agents/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['agents'] });
      qc.invalidateQueries({ queryKey: ['agents', vars.id] });
    },
  });
}

export function useDeleteAgentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/agents/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: ['agents', id] });
      qc.invalidateQueries({ queryKey: ['agents'] });
    },
  });
}

export function useAgentActionMutation(action: 'verify' | 'approve' | 'reject' | 'block') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, remarks }: { id: string; remarks?: string }) =>
      apiRequest<{ data: AgentRecord }>(`/agents/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify(remarks ? { remarks } : {}),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['agents'] });
      qc.invalidateQueries({ queryKey: ['agents', vars.id] });
    },
  });
}

export function useCreateAgentLoginMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { email?: string; password: string; portal_role?: string } }) =>
      apiRequest(`/agents/${id}/create-login`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['agents', vars.id] }),
  });
}

export function useLinkAgentUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { user_id: string; portal_role?: string } }) =>
      apiRequest(`/agents/${id}/link-user`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['agents', vars.id] }),
  });
}

export function useUnlinkAgentUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ agentId, linkId }: { agentId: string; linkId: string }) =>
      apiRequest(`/agents/${agentId}/user-links/${linkId}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['agents', vars.agentId] }),
  });
}

export function useAddAgentRateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { rule: Record<string, string | number>; effective_from: string; effective_to?: string } }) =>
      apiRequest(`/agents/${id}/rates`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['agents', vars.id] }),
  });
}

export function useAddAgentDocumentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { file_id: string; type: string; remarks?: string } }) =>
      apiRequest(`/agents/${id}/documents`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['agents', vars.id] }),
  });
}

// Customers & Travellers
export function useCustomersQuery(params: { search?: string; status?: string; page?: number; page_size?: number; sort_by?: string; sort_dir?: string }) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn: () => apiRequest<PaginatedResponse<CustomerRecord>>(`/customers${qs(params)}`),
  });
}

export function useCreateCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CustomerRecord>) =>
      apiRequest<{ data: CustomerRecord }>('/customers', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `cust-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customers'] }),
  });
}

export function useUpdateCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CustomerRecord> }) =>
      apiRequest<{ data: CustomerRecord }>(`/customers/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['customers'] }),
  });
}

export function useDeleteCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/customers/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: ['customers', id] });
      qc.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useCustomerTravellersQuery(customerId: string | null) {
  return useQuery({
    queryKey: ['customers', customerId, 'travellers'],
    queryFn: () => apiRequest<{ data: TravellerRecord[] }>(`/customers/${customerId}/travellers`),
    enabled: Boolean(customerId),
  });
}

export function useAddTravellerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ customerId, payload }: { customerId: string; payload: { full_name: string; dob?: string; nationality?: string; document_ref?: string; document_expiry?: string } }) =>
      apiRequest<{ data: TravellerRecord }>(`/customers/${customerId}/travellers`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['customers', vars.customerId, 'travellers'] }),
  });
}

export function useRevealTravellerMutation() {
  return useMutation({
    mutationFn: ({ customerId, travellerId }: { customerId: string; travellerId: string }) =>
      apiRequest<{ data: { traveller_id: string; document_ref: string | null } }>(
        `/customers/${customerId}/travellers/${travellerId}/reveal`
      ),
  });
}

export function useCustomerDocumentsQuery(customerId: string | null) {
  return useQuery({
    queryKey: ['customers', customerId, 'documents'],
    queryFn: () => apiRequest<{ data: CustomerDocumentRecord[] }>(`/customers/${customerId}/documents`),
    enabled: Boolean(customerId),
  });
}

export function useAddCustomerDocumentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ customerId, payload }: { customerId: string; payload: { file_id: string; type: string; expiry?: string } }) =>
      apiRequest(`/customers/${customerId}/documents`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['customers', vars.customerId, 'documents'] }),
  });
}

export function useCustomerConsentsQuery(customerId: string | null) {
  return useQuery({
    queryKey: ['customers', customerId, 'consents'],
    queryFn: () => apiRequest<{ data: ConsentRecord[] }>(`/customers/${customerId}/consents`),
    enabled: Boolean(customerId),
  });
}

export function useAddConsentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ customerId, payload }: { customerId: string; payload: { channel: string; purpose: string; status: string; source: string } }) =>
      apiRequest(`/customers/${customerId}/consents`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['customers', vars.customerId, 'consents'] }),
  });
}

export function useCustomerHistoryQuery(customerId: string | null) {
  return useQuery({
    queryKey: ['customers', customerId, 'history'],
    queryFn: () => apiRequest<{ data: CustomerHistoryData }>(`/customers/${customerId}/history`),
    enabled: Boolean(customerId),
  });
}

export function useSendCustomerMessageMutation() {
  return useMutation({
    mutationFn: ({ customerId, channel, message }: { customerId: string; channel: string; message: string }) =>
      apiRequest<{ data: { status: string; todo: string } }>(`/customers/${customerId}/send-message`, {
        method: 'POST',
        body: JSON.stringify({ channel, message }),
      }),
  });
}
