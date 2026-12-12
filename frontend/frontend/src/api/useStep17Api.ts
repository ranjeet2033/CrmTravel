import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface PaymentSessionRecord {
  id: string;
  order_ref: string;
  booking_id: string;
  amount: string;
  currency: string;
  provider: string;
  status: string;
  checkout_url: string;
  receipt_id: string | null;
  created_at: string;
}

export interface FeedbackRecord {
  id: string;
  booking_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export function useB2cEnquiriesQuery() {
  return useQuery({
    queryKey: ['b2c-enquiries'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; lead_no: string; status: string; adults: number; travel_start: string | null }> }>('/portal/customer/enquiries'),
  });
}

export function useCreateB2cEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { adults: number; travel_start?: string; travel_end?: string; special_requirements?: string }) =>
      apiRequest('/portal/customer/enquiries', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-enquiries'] }),
  });
}

export function useB2cQuotationsQuery() {
  return useQuery({
    queryKey: ['b2c-quotations'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; quotation_no: string; revision_no: number; valid_until: string; status: string; grand_total: string }> }>('/portal/customer/quotations'),
  });
}

export function useAcceptB2cQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/portal/customer/quotations/${id}/accept`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-quotations'] }),
  });
}

export function useConvertB2cBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (quotation_id: string) =>
      apiRequest('/portal/customer/bookings', { method: 'POST', body: JSON.stringify({ quotation_id }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['b2c-bookings'] });
      qc.invalidateQueries({ queryKey: ['b2c-quotations'] });
    },
  });
}

export function useB2cBookingsQuery() {
  return useQuery({
    queryKey: ['b2c-bookings'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; booking_no: string; total: string; balance: string; financial_status: string; operations_status: string }> }>('/portal/customer/bookings'),
  });
}

export function useB2cAmendmentRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, reason }: { bookingId: string; reason: string }) =>
      apiRequest(`/portal/customer/bookings/${bookingId}/amendment-request`, { method: 'POST', body: JSON.stringify({ reason }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-bookings'] }),
  });
}

export function useB2cPaymentsQuery(poll = false) {
  return useQuery({
    queryKey: ['b2c-payments'],
    queryFn: () =>
      apiRequest<{
        data: {
          sessions: PaymentSessionRecord[];
          receipts: Array<{ id: string; receipt_no: string; receipt_date: string; amount: string; mode: string }>;
        };
      }>('/portal/customer/payments'),
    refetchInterval: poll ? 4000 : false,
  });
}

export function useCreatePaymentSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { booking_id: string; amount: string }) =>
      apiRequest<{ data: PaymentSessionRecord }>('/portal/customer/payments/session', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-payments'] }),
  });
}

export function useB2cDocumentsQuery() {
  return useQuery({
    queryKey: ['b2c-documents'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; category: string; name: string; download_url: string }> }>('/portal/customer/documents'),
  });
}

export function useB2cTicketsQuery() {
  return useQuery({
    queryKey: ['b2c-tickets'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; ticket_no: string; subject: string; status: string }> }>('/portal/customer/support-tickets'),
  });
}

export function useCreateB2cTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { subject: string; category: string; message: string }) =>
      apiRequest('/portal/customer/support-tickets', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-tickets'] }),
  });
}

export function useB2cFeedbackQuery() {
  return useQuery({
    queryKey: ['b2c-feedback'],
    queryFn: () => apiRequest<{ data: FeedbackRecord[] }>('/portal/customer/feedback'),
  });
}

export function useCreateB2cFeedbackMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { booking_id: string; rating: number; comment?: string }) =>
      apiRequest('/portal/customer/feedback', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-feedback'] }),
  });
}
