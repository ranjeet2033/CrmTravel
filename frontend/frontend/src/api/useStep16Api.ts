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
  status: string;
  grand_total: string;
  terms: string | null;
}

export interface PortalBooking {
  id: string;
  booking_no: string;
  booking_date: string;
  travel_start: string | null;
  travel_end: string | null;
  total: string;
  balance: string;
  financial_status: string;
  operations_status: string;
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
  created_at: string;
  messages: Array<{ id: string; sender_type: string; body: string; created_at: string }>;
}

export function useB2bDashboardQuery() {
  return useQuery({
    queryKey: ['b2b-dashboard'],
    queryFn: () => apiRequest<{ data: B2bDashboardData }>('/portal/agent/dashboard'),
  });
}

export function useB2bEnquiriesQuery() {
  return useQuery({
    queryKey: ['b2b-enquiries'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; lead_no: string; contact_name: string; status: string; travel_start: string | null; adults: number }> }>('/portal/agent/enquiries'),
  });
}

export function useCreateB2bEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { contact_name: string; mobile: string; email?: string; travel_start?: string; travel_end?: string; adults: number; special_requirements?: string }) =>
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

export function useStaffTicketsQuery() {
  return useQuery({
    queryKey: ['staff-support-tickets'],
    queryFn: () => apiRequest<{ data: SupportTicketRecord[] }>('/support-tickets'),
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
