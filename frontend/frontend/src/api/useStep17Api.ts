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

export function useB2cDashboardQuery() {
  return useQuery({
    queryKey: ['b2c-dashboard'],
    queryFn: () =>
      apiRequest<{
        data: {
          customer: { id: string; customer_code: string; name: string; email: string; mobile: string };
          enquiries_count: number;
          quotations_count: number;
          bookings_count: number;
          paid_total: string;
          open_tickets_count: number;
        };
      }>('/portal/customer/dashboard'),
  });
}

export function useB2cProfileQuery() {
  return useQuery({
    queryKey: ['b2c-profile'],
    queryFn: () =>
      apiRequest<{
        data: {
          customer: { id: string; customer_code: string; name: string; email: string; mobile: string };
          travellers: Array<{ id: string; full_name: string; dob: string | null; nationality: string | null; masked_document_ref: string | null }>;
        };
      }>('/portal/customer/profile'),
  });
}

export function useAddB2cTravellerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      idempotencyKey,
      ...payload
    }: {
      full_name: string;
      dob?: string;
      nationality?: string;
      document_ref?: string;
      idempotencyKey?: string;
    }) =>
      apiRequest('/portal/customer/travellers', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-profile'] }),
  });
}

export function useB2cEnquiriesQuery() {
  return useQuery({
    queryKey: ['b2c-enquiries'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; lead_no: string; status: string; adults: number; travel_start: string | null; special_requirements: string | null }> }>('/portal/customer/enquiries'),
  });
}

export function useCreateB2cEnquiryMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      idempotencyKey,
      ...payload
    }: {
      adults: number;
      travel_start?: string;
      travel_end?: string;
      special_requirements?: string;
      idempotencyKey?: string;
    }) =>
      apiRequest('/portal/customer/enquiries', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['b2c-enquiries'] });
      qc.invalidateQueries({ queryKey: ['b2c-dashboard'] });
    },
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

export function useReviseB2cQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comments }: { id: string; comments: string }) =>
      apiRequest(`/portal/customer/quotations/${id}/request-revision`, { method: 'POST', body: JSON.stringify({ comments }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-quotations'] }),
  });
}

export function useConvertB2cBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ quotation_id, idempotencyKey }: { quotation_id: string; idempotencyKey?: string }) =>
      apiRequest('/portal/customer/bookings', {
        method: 'POST',
        body: JSON.stringify({ quotation_id }),
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['b2c-bookings'] });
      qc.invalidateQueries({ queryKey: ['b2c-quotations'] });
      qc.invalidateQueries({ queryKey: ['b2c-dashboard'] });
    },
  });
}

export function useB2cBookingsQuery() {
  return useQuery({
    queryKey: ['b2c-bookings'],
    queryFn: () =>
      apiRequest<{
        data: Array<{
          id: string;
          booking_no: string;
          total: string;
          balance: string;
          financial_status: string;
          operations_status: string;
          amendments?: Array<{
            id: string;
            amendment_no: number;
            reason: string;
            status?: string;
            approval_status?: string;
            created_at?: string | null;
          }>;
        }>;
      }>('/portal/customer/bookings'),
  });
}

export function useB2cAmendmentRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      bookingId,
      reason,
      travel_start,
      travel_end,
      idempotencyKey,
    }: {
      bookingId: string;
      reason: string;
      travel_start?: string;
      travel_end?: string;
      idempotencyKey?: string;
    }) =>
      apiRequest(`/portal/customer/bookings/${bookingId}/amendment-request`, {
        method: 'POST',
        body: JSON.stringify({
          reason,
          ...(travel_start ? { travel_start } : {}),
          ...(travel_end ? { travel_end } : {}),
        }),
        idempotencyKey,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-bookings'] }),
  });
}

export function useB2cPaymentsQuery(poll = false) {
  return useQuery({
    queryKey: ['b2c-payments'],
    queryFn: () =>
      apiRequest<{
        data: {
          test_mode: boolean;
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
    mutationFn: ({ idempotencyKey, ...payload }: { booking_id: string; amount: string; idempotencyKey?: string }) =>
      apiRequest<{ data: PaymentSessionRecord }>('/portal/customer/payments/session', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-payments'] }),
  });
}

export function useCancelPaymentSessionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) =>
      apiRequest<{ data: PaymentSessionRecord }>(`/portal/customer/payments/sessions/${sessionId}/cancel`, {
        method: 'POST',
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-payments'] }),
  });
}

export function useSimulateTestPaymentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sessionId, status }: { sessionId: string; status: 'successful' | 'failed' }) =>
      apiRequest<{ data: { session: PaymentSessionRecord; webhook_result: { session_status: string; receipt_id: string | null } } }>(
        `/portal/customer/payments/sessions/${sessionId}/simulate-test`,
        {
          method: 'POST',
          body: JSON.stringify({ status }),
        }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['b2c-payments'] });
      qc.invalidateQueries({ queryKey: ['b2c-bookings'] });
      qc.invalidateQueries({ queryKey: ['b2c-dashboard'] });
    },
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
    queryFn: () =>
      apiRequest<{
        data: Array<{
          id: string;
          ticket_no: string;
          subject: string;
          category: string;
          status: string;
          messages?: Array<{ id: string; sender_type: string; body: string }>;
        }>;
      }>('/portal/customer/support-tickets'),
  });
}

export function useReplyB2cTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body, idempotencyKey }: { id: string; body: string; idempotencyKey?: string }) =>
      apiRequest(`/portal/customer/support-tickets/${id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ body }),
        idempotencyKey,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-tickets'] }),
  });
}

export function useCreateB2cTicketMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      idempotencyKey,
      ...payload
    }: {
      subject: string;
      category: string;
      message: string;
      idempotencyKey?: string;
    }) =>
      apiRequest('/portal/customer/support-tickets', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['b2c-tickets'] });
      qc.invalidateQueries({ queryKey: ['b2c-dashboard'] });
    },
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
    mutationFn: ({
      idempotencyKey,
      ...payload
    }: {
      booking_id: string;
      rating: number;
      comment?: string;
      idempotencyKey?: string;
    }) =>
      apiRequest('/portal/customer/feedback', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['b2c-feedback'] }),
  });
}
