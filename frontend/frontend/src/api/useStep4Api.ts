import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface VendorRecord {
  id: string;
  vendor_code: string;
  name: string;
  category: 'hotel' | 'transport' | 'airline' | 'dmc' | 'activity' | 'guide';
  contact: string;
  mobile: string;
  email: string | null;
  address: string | null;
  gstin: string | null;
  pan: string | null;
  bank_ref_masked: string | null;
  ifsc_masked: string | null;
  payment_terms: string | null;
  kyc_status: 'pending' | 'verified' | 'approved';
  status: 'active' | 'inactive' | 'blocked';
  created_at: string;
}

export interface VendorRateRecord {
  id: string;
  service: string;
  rate: string;
  effective_from: string;
  effective_to: string | null;
}

export interface VendorBankChangeRecord {
  id: string;
  old_bank_masked: string | null;
  new_bank_masked: string;
  old_ifsc: string | null;
  new_ifsc: string;
  requested_by: string;
  verified_by: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface VendorPerformanceRecord {
  id: string;
  service_confirmations: number;
  incidents: number;
  rating: string;
  notes: string | null;
  created_at: string;
}

export interface VendorDetailRecord extends VendorRecord {
  rates: VendorRateRecord[];
  bank_changes: VendorBankChangeRecord[];
  performances: VendorPerformanceRecord[];
}

export interface DestinationRecord {
  id: string;
  parent_destination_id: string | null;
  name: string;
  state_country_label: string;
  is_active: boolean;
}

export interface HotelRecord {
  id: string;
  vendor_id: string;
  destination_id: string | null;
  name: string;
  category: string;
  address: string | null;
  contact: string | null;
  vendor?: { id: string; name: string };
  destination?: { id: string; name: string };
}

export interface VehicleRecord {
  id: string;
  vendor_id: string;
  category: string;
  registration_no: string;
  capacity: number;
  status: string;
  vendor?: { id: string; name: string };
}

export interface DriverRecord {
  id: string;
  vendor_id: string;
  name: string;
  mobile: string;
  licence_ref_masked: string | null;
  licence_expiry: string;
  status: string;
  vendor?: { id: string; name: string };
}

export interface LeadSourceRecord {
  id: string;
  name: string;
  is_active: boolean;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export function useVendorsQuery(params: { search?: string; category?: string; status?: string; page?: number; page_size?: number; sort_by?: string; sort_dir?: string }) {
  return useQuery({
    queryKey: ['vendors', params],
    queryFn: () => apiRequest<PaginatedResponse<VendorRecord>>(`/vendors${qs(params)}`),
  });
}

export function useVendorDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['vendors', id],
    queryFn: () => apiRequest<{ data: VendorDetailRecord }>(`/vendors/${id}`),
    enabled: Boolean(id),
  });
}

export function useVendorLedgerQuery(id: string | null) {
  return useQuery({
    queryKey: ['vendors', id, 'ledger'],
    queryFn: () =>
      apiRequest<{
        data: {
          vendor_code: string;
          opening_balance: string;
          closing_balance: string;
          bills?: Array<Record<string, unknown>>;
          payments?: Array<Record<string, unknown>>;
        };
      }>(`/vendors/${id}/ledger`),
    enabled: Boolean(id),
  });
}

export function useCreateVendorMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, string | null | undefined>) =>
      apiRequest<{ data: VendorRecord }>('/vendors', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `vendor-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vendors'] }),
  });
}

export function useUpdateVendorMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, string | null | undefined> }) =>
      apiRequest<{ data: VendorRecord }>(`/vendors/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['vendors'] });
      qc.invalidateQueries({ queryKey: ['vendors', vars.id] });
    },
  });
}

export function useDeleteVendorMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/vendors/${id}`, { method: 'DELETE' }),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: ['vendors', id] });
      qc.invalidateQueries({ queryKey: ['vendors'] });
    },
  });
}

export function useVendorActionMutation(action: 'verify' | 'approve') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/vendors/${id}/${action}`, { method: 'POST' }),
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ['vendors'] });
      qc.invalidateQueries({ queryKey: ['vendors', id] });
    },
  });
}

export function useAddVendorRateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { service: string; rate: string; effective_from: string; effective_to?: string } }) =>
      apiRequest(`/vendors/${id}/rates`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['vendors', vars.id] }),
  });
}

export function useRequestVendorBankChangeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, new_bank_ref, new_ifsc }: { id: string; new_bank_ref: string; new_ifsc: string }) =>
      apiRequest(`/vendors/${id}/bank-change`, {
        method: 'POST',
        body: JSON.stringify({ new_bank_ref, new_ifsc }),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['vendors', vars.id] }),
  });
}

export function useVerifyVendorBankChangeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, changeId }: { id: string; changeId: string }) =>
      apiRequest(`/vendors/${id}/bank-change/${changeId}/verify`, { method: 'POST' }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['vendors', vars.id] }),
  });
}

export function useRevealVendorBankMutation() {
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { bank_ref: string | null; ifsc: string | null } }>(`/vendors/${id}/reveal-bank`),
  });
}

export function useAddVendorPerformanceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { service_confirmations: number; incidents: number; rating: number; notes?: string } }) =>
      apiRequest(`/vendors/${id}/performance`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['vendors', vars.id] }),
  });
}

// Supply Masters
export function useDestinationsQuery(enabled = true) {
  return useQuery({
    queryKey: ['destinations'],
    queryFn: () => apiRequest<{ data: DestinationRecord[] }>('/destinations'),
    enabled,
  });
}

export function useCreateDestinationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { parent_destination_id?: string | null; name: string; state_country_label: string }) =>
      apiRequest('/destinations', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['destinations'] }),
  });
}

export function useDeleteDestinationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/destinations/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['destinations'] }),
  });
}

export function useHotelsQuery() {
  return useQuery({
    queryKey: ['hotels'],
    queryFn: () => apiRequest<{ data: HotelRecord[] }>('/hotels'),
  });
}

export function useCreateHotelMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { vendor_id: string; destination_id?: string | null; name: string; category: string; address?: string; contact?: string }) =>
      apiRequest('/hotels', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['hotels'] }),
  });
}

export function useVehiclesQuery() {
  return useQuery({
    queryKey: ['vehicles'],
    queryFn: () => apiRequest<{ data: VehicleRecord[] }>('/vehicles'),
  });
}

export function useCreateVehicleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { vendor_id: string; category: string; registration_no: string; capacity: number }) =>
      apiRequest('/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['vehicles'] }),
  });
}

export function useDriversQuery(enabled = true) {
  return useQuery({
    queryKey: ['drivers'],
    queryFn: () => apiRequest<{ data: DriverRecord[] }>('/drivers'),
    enabled,
  });
}

export function useCreateDriverMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { vendor_id: string; name: string; mobile: string; licence_ref: string; licence_expiry: string }) =>
      apiRequest('/drivers', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['drivers'] }),
  });
}

export function useRevealDriverLicenceMutation() {
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ data: { licence_ref: string } }>(`/drivers/${id}/reveal`),
  });
}

export function useLeadSourcesQuery() {
  return useQuery({
    queryKey: ['lead-sources'],
    queryFn: () => apiRequest<{ data: LeadSourceRecord[] }>('/lead-sources'),
  });
}

export function useCreateLeadSourceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => apiRequest('/lead-sources', { method: 'POST', body: JSON.stringify({ name }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['lead-sources'] }),
  });
}
