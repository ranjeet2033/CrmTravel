import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface BookingRecord {
  id: string;
  booking_no: string;
  booking_type: 'B2B' | 'B2C';
  lead_id: string | null;
  quotation_id: string | null;
  accepted_revision: number | null;
  customer_id: string | null;
  agent_id: string | null;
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
  credit_approved_by: string | null;
  financial_status: string;
  operations_status: string;
  special_instructions: string | null;
  version: number;
  created_at: string;
  customer?: { id: string; name: string } | null;
  agent?: { id: string; trading_name: string } | null;
  lead?: { id: string; contact_name: string } | null;
  quotation?: { id: string; quotation_no: string; revision_no: number } | null;
  financial_summary?: BookingFinancialSummary;
}

export interface BookingFinancialSummary {
  booking_total: string;
  invoiced_total: string;
  draft_invoiced_total: string;
  received_total: string;
  allocated_total: string;
  unapplied_total: string;
  invoice_open_balance: string;
  booking_balance: string;
  booking_vs_invoice_variance: string;
  received_beyond_booking: string;
  excess_credit_beyond_target: string;
  reconciliation_status: 'reconciled' | 'partial' | 'over_invoiced' | 'over_received' | 'unallocated_credit' | 'awaiting_payment';
  explanation: string;
  variance_sources: Array<{
    invoice_id: string;
    invoice_no: string;
    invoice_type: string;
    status: string;
    taxable_total: string;
    tax_total: string;
    grand_total: string;
    allocated_amount: string;
    open_balance: string;
  }>;
}

export interface BookingDetailRecord extends BookingRecord {
  travellers: Array<{ id: string; full_name: string; nationality: string; document_ref_masked: string | null }>;
  services: Array<{ id: string; service_type: string; description: string; cost: string; selling_value: string; supplier?: { id: string; name: string } | null }>;
  amendments: Array<{ id: string; amendment_no: number; reason: string; old_values: Record<string, unknown>; new_values: Record<string, unknown>; amount_delta: string; approval_status: string }>;
  cancellation: { id: string; reason: string; cancelled_at: string; charges: string; refund_due: string; status: string } | null;
  payment_schedules: Array<{ id: string; due_date: string; amount: string; status: string }>;
  status_history: Array<{ id: string; status_type: string; from_status: string | null; to_status: string; remarks: string | null; occurred_at: string }>;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export function useBookingsQuery(params: { search?: string; financial_status?: string; operations_status?: string; page?: number; page_size?: number }) {
  return useQuery({
    queryKey: ['bookings', params],
    queryFn: () => apiRequest<PaginatedResponse<BookingRecord>>(`/bookings${qs(params)}`),
  });
}

export function useBookingDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['bookings', id],
    queryFn: () => apiRequest<{ data: BookingDetailRecord }>(`/bookings/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreateBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: BookingRecord }>('/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `bk-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useBookingActionMutation(action: 'confirm' | 'approve-credit' | 'complete' | 'send-confirmation' | 'generate-documents' | 'generate-invoice') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data?: { documents?: string[]; status?: string } }>(`/bookings/${id}/${action}`, { method: 'POST' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['bookings', id] });
    },
  });
}

export function useAddBookingAmendmentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { reason: string; new_values: Record<string, unknown>; amount_delta: string } }) =>
      apiRequest(`/bookings/${id}/amendments`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['bookings', vars.id] }),
  });
}

export function useAmendmentActionMutation(action: 'approve' | 'reject') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (amendmentId: string) =>
      apiRequest(`/booking-amendments/${amendmentId}/${action}`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useCancelBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason, charges }: { id: string; reason: string; charges: string }) =>
      apiRequest(`/bookings/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason, charges }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['bookings', vars.id] });
    },
  });
}

export function useSavePaymentScheduleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      items,
      mode = 'append',
    }: {
      id: string;
      items: Array<{ due_date: string; amount: string }>;
      mode?: 'replace' | 'append';
    }) =>
      apiRequest(`/bookings/${id}/payment-schedule`, {
        method: 'POST',
        body: JSON.stringify({ mode, items }),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['bookings', vars.id] }),
  });
}

export function useDeletePaymentScheduleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, scheduleId }: { bookingId: string; scheduleId: string }) =>
      apiRequest(`/bookings/${bookingId}/payment-schedule/${scheduleId}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['bookings', vars.bookingId] }),
  });
}

export function useAddBookingTravellerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      bookingId,
      payload,
    }: {
      bookingId: string;
      payload: { full_name: string; dob?: string; nationality?: string; document_ref_masked?: string };
    }) =>
      apiRequest(`/bookings/${bookingId}/travellers`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['bookings', vars.bookingId] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useDeleteBookingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/bookings/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}
