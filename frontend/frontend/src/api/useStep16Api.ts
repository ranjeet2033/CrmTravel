import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface B2bDashboardData {
  agent: {
    id: string;
    agent_code: string;
    trading_name: string;
    credit_limit: string;
    credit_days: number;
    kyc_status: string;
  };
  enquiries_count: number;
  pending_quotations_count: number;
  bookings_count: number;
  open_invoices_count: number;
  ledger_exposure: string;
}

export interface PortalQuotation {
  id: string;
  quotation_no: string;
  revision_no: number;
  issue_date: string;
  valid_until: string;
  travel_start?: string | null;
  travel_end?: string | null;
  status: string;
  grand_total: string;
  terms: string | null;
  items?: Array<{
    id: string;
    service_type: string;
    description: string;
    qty: string;
    unit_rate: string;
    total: string;
  }>;
}

export interface PortalBooking {
  id: string;
  booking_no: string;
  booking_date: string;
  travel_start: string | null;
  travel_end: string | null;
  total: string;
  advance_received?: string;
  balance: string;
  financial_status: string;
  operations_status: string;
  services?: Array<{
    id: string;
    service_type: string;
    description: string;
    selling_value: string;
  }>;
}

export interface B2bProfileData {
  agent: {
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
    category: string | null;
    credit_limit: string;
    credit_days: number;
    kyc_status: string;
    status: string;
  };
  rates: Array<{ id: string; rule: string; effective_from: string; effective_to: string | null }>;
  documents: Array<{ id: string; type: string; verification_status: string; file_name: string; download_url: string | null }>;
}

export interface B2bInvoice {
  id: string;
  invoice_no: string;
  invoice_date: string;
  due_date: string | null;
  place_of_supply: string | null;
  taxable_total: string;
  tax_total: string;
  grand_total: string;
  status: string;
}

export interface PortalDocument {
  id: string;
  category: string;
  name: string;
  download_url: string;
  expires_in_seconds: number;
}

export interface SupportTicketRecord {
  id: string;
  ticket_no: string;
  requester_type: string;
  subject: string;
  category: string;
  status: string;
  assigned_to: string | null;
  assignee?: { id: string; name: string } | null;
  created_at: string;
  messages: Array<{ id: string; sender_type: string; body: string; created_at: string }>;
}

export const UNLINKED_AGENT_MESSAGE =
  'Your B2B agent account is not linked to an active travel agency. Please contact your administrator to complete account linking.';

export function useB2bDashboardQuery() {
  return useQuery({
    queryKey: ['b2b-dashboard'],
    queryFn: () => apiRequest<{ data: B2bDashboardData }>('/portal/agent/dashboard'),
    retry: (failureCount, err) => ((err as { status?: number })?.status === 403 ? false : failureCount < 2),
  });
}

export function useB2bEnquiriesQuery() {
  return useQuery({
    queryKey: ['b2b-enquiries'],
    queryFn: () =>
      apiRequest<{
        data: Array<{
          id: string;
          lead_no: string;
          contact_name: string;
          mobile: string;
          email?: string | null;
          status: string;
          travel_start: string | null;
          travel_end?: string | null;
          adults: number;
          children?: number;
          budget?: string | null;
          special_requirements?: string | null;
        }>;
      }>('/portal/agent/enquiries'),
  });
}

export function useCreateB2bEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      contact_name: string;
      mobile: string;
      email?: string;
      travel_start?: string;
      travel_end?: string;
      adults: number;
      children?: number;
      infants?: number;
      budget?: number;
      special_requirements?: string;
    }) =>
      apiRequest('/portal/agent/enquiries', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2b-enquiries'] }),
  });
}

export function useB2bQuotationsQuery() {
  return useQuery({
    queryKey: ['b2b-quotations'],
    queryFn: () => apiRequest<{ data: PortalQuotation[] }>('/portal/agent/quotations'),
  });
}

export function useAcceptB2bQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/portal/agent/quotations/${id}/accept`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2b-quotations'] }),
  });
}

export function useReviseB2bQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comments }: { id: string; comments: string }) =>
      apiRequest(`/portal/agent/quotations/${id}/request-revision`, { method: 'POST', body: JSON.stringify({ comments }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2b-quotations'] }),
  });
}

export function useConvertB2bBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (quotation_id: string) =>
      apiRequest('/portal/agent/bookings', { method: 'POST', body: JSON.stringify({ quotation_id }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['b2b-bookings'] });
      qc.invalidateQueries({ queryKey: ['b2b-quotations'] });
    },
  });
}

export function useB2bBookingsQuery() {
  return useQuery({
    queryKey: ['b2b-bookings'],
    queryFn: () => apiRequest<{ data: PortalBooking[] }>('/portal/agent/bookings'),
  });
}

export function useB2bPaymentsQuery() {
  return useQuery({
    queryKey: ['b2b-payments'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; receipt_no: string; receipt_date: string; amount: string; mode: string; status: string }> }>('/portal/agent/payments'),
  });
}

export function useB2bLedgerQuery() {
  return useQuery({
    queryKey: ['b2b-ledger'],
    queryFn: () =>
      apiRequest<{
        data: {
          agent_code: string;
          closing_balance: string;
          ageing: Record<string, string>;
          invoices: Array<{ id: string; invoice_no: string; invoice_date: string; grand_total: string; status: string }>;
          receipts: Array<{ id: string; receipt_no: string; receipt_date: string; amount: string }>;
        };
      }>('/portal/agent/ledger'),
  });
}

export function useB2bProfileQuery() {
  return useQuery({
    queryKey: ['b2b-profile'],
    queryFn: () => apiRequest<{ data: B2bProfileData }>('/portal/agent/profile'),
    retry: (failureCount, err) => ((err as { status?: number })?.status === 403 ? false : failureCount < 2),
  });
}

export function useB2bInvoicesQuery() {
  return useQuery({
    queryKey: ['b2b-invoices'],
    queryFn: () => apiRequest<{ data: B2bInvoice[] }>('/portal/agent/invoices'),
  });
}

export function useB2bDocumentsQuery() {
  return useQuery({
    queryKey: ['b2b-documents'],
    queryFn: () => apiRequest<{ data: PortalDocument[] }>('/portal/agent/documents'),
  });
}

export function useB2bTicketsQuery() {
  return useQuery({
    queryKey: ['b2b-tickets'],
    queryFn: () => apiRequest<{ data: SupportTicketRecord[] }>('/portal/agent/support-tickets'),
  });
}

export function useCreateB2bTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { subject: string; category: string; message: string }) =>
      apiRequest('/portal/agent/support-tickets', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2b-tickets'] }),
  });
}

export function useReplyB2bTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      apiRequest(`/portal/agent/support-tickets/${id}/messages`, { method: 'POST', body: JSON.stringify({ body }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2b-tickets'] }),
  });
}

export function useStaffTicketsQuery() {
  return useQuery({
    queryKey: ['staff-support-tickets'],
    queryFn: () => apiRequest<{ data: SupportTicketRecord[] }>('/support-tickets'),
  });
}

export function useStaffTicketAssignMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, assigned_to }: { id: string; assigned_to: string }) =>
      apiRequest(`/support-tickets/${id}/assign`, { method: 'POST', body: JSON.stringify({ assigned_to }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['staff-support-tickets'] }),
  });
}

export function useStaffTicketReplyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: string }) =>
      apiRequest(`/support-tickets/${id}/reply`, { method: 'POST', body: JSON.stringify({ body }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['staff-support-tickets'] }),
  });
}

export function useStaffTicketCloseMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/support-tickets/${id}/close`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['staff-support-tickets'] }),
  });
}
