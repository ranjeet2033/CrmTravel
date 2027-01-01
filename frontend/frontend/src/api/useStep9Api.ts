import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface ReservationRecord {
  id: string;
  booking_id: string;
  room_type: string | null;
  check_in: string;
  check_out: string;
  rooms: number;
  confirmation_no: string | null;
  status: string;
  booking?: { id: string; booking_no: string };
  supplier?: { id: string; name: string };
  hotel?: { id: string; name: string };
}

export interface TransportAssignmentRecord {
  id: string;
  booking_id: string;
  vehicle_category: string;
  pickup: string;
  drop: string;
  start_at: string;
  end_at: string;
  agreed_cost: string;
  booking?: { id: string; booking_no: string };
  driver?: { id: string; name: string; mobile: string };
  vehicle?: { id: string; registration_no: string; category: string };
}

export interface OperationTaskRecord {
  id: string;
  booking_id: string;
  task: string;
  due_at: string | null;
  priority: string;
  status: string;
  notes: string | null;
  booking?: { id: string; booking_no: string };
  assignee?: { id: string; name: string };
}

export interface VoucherRecord {
  id: string;
  booking_id: string;
  reservation_id?: string | null;
  voucher_no: string;
  voucher_type: string;
  issued_at: string;
  status: string;
  booking?: {
    id: string;
    booking_no: string;
    booking_type?: string;
    travel_start?: string | null;
    travel_end?: string | null;
    pax?: { adults?: number; children?: number; infants?: number } | null;
    customer?: { id: string; name: string; mobile?: string | null } | null;
    agent?: { id: string; trading_name: string } | null;
    travellers?: Array<{ id: string; full_name: string; nationality: string; document_ref_masked: string | null }>;
    services?: Array<{ id: string; service_type: string; description: string }>;
  } | null;
  reservation?: {
    id: string;
    confirmation_no: string | null;
    check_in: string | null;
    check_out: string | null;
    rooms?: number;
    room_type?: string | null;
    hotel?: { id: string; name: string; address?: string | null; category?: string | null } | null;
    supplier?: { id: string; name: string; mobile?: string | null } | null;
  } | null;
}

export interface BookingExpenseRecord {
  id: string;
  booking_id: string | null;
  overhead_account: string | null;
  expense_type: string;
  amount: string;
  itc_review_status: string;
  booking?: { id: string; booking_no: string };
  vendor?: { id: string; name: string };
}

export function useReservationsQuery() {
  return useQuery({
    queryKey: ['reservations'],
    queryFn: () => apiRequest<{ data: ReservationRecord[] }>('/reservations'),
  });
}

export function useCreateReservationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload: Record<string, unknown> }) =>
      apiRequest(`/bookings/${bookingId}/reservations`, { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reservations'] }),
  });
}

export function useConfirmReservationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, confirmation_no }: { id: string; confirmation_no: string }) =>
      apiRequest(`/reservations/${id}/confirm`, { method: 'POST', body: JSON.stringify({ confirmation_no }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useRejectReservationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/reservations/${id}/reject`, { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useCancelReservationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/reservations/${id}/cancel`, { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reservations'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useTransportAssignmentsQuery() {
  return useQuery({
    queryKey: ['transport-assignments'],
    queryFn: () => apiRequest<{ data: TransportAssignmentRecord[] }>('/transport-assignments'),
  });
}

export function useAssignTransportMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: TransportAssignmentRecord; meta: { has_conflict: boolean; conflicts: TransportAssignmentRecord[] } }>(
        `/bookings/${bookingId}/transport`,
        { method: 'POST', body: JSON.stringify(payload) }
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['transport-assignments'] }),
  });
}

export function useOperationTasksQuery() {
  return useQuery({
    queryKey: ['operation-tasks'],
    queryFn: () => apiRequest<{ data: OperationTaskRecord[] }>('/operation-tasks'),
  });
}

export function useCreateOperationTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest('/operation-tasks', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['operation-tasks'] }),
  });
}

export function useUpdateOperationTaskMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/operation-tasks/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['operation-tasks'] }),
  });
}

export function useVouchersQuery() {
  return useQuery({
    queryKey: ['vouchers'],
    queryFn: () => apiRequest<{ data: VoucherRecord[] }>('/vouchers'),
  });
}

export function useGenerateVoucherMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, voucher_type }: { bookingId: string; voucher_type: string }) =>
      apiRequest<{ data: VoucherRecord }>(`/bookings/${bookingId}/vouchers`, {
        method: 'POST',
        body: JSON.stringify({ voucher_type }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vouchers'] }),
  });
}

export function useBookingExpensesQuery() {
  return useQuery({
    queryKey: ['booking-expenses'],
    queryFn: () => apiRequest<{ data: BookingExpenseRecord[] }>('/booking-expenses'),
  });
}

export function useCreateBookingExpenseMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, payload }: { bookingId: string; payload: Record<string, unknown> }) =>
      apiRequest(`/bookings/${bookingId}/expenses`, { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['booking-expenses'] }),
  });
}

export function useCompleteTourMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ bookingId, remarks }: { bookingId: string; remarks?: string }) =>
      apiRequest(`/bookings/${bookingId}/complete`, { method: 'POST', body: JSON.stringify({ remarks }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}
