import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface PackageRecord {
  id: string;
  package_code: string;
  name: string;
  category: 'domestic' | 'international';
  duration_days: number;
  duration_nights: number;
  hotel_category: string | null;
  meal_plan: string | null;
  status: string;
  markup?: string;
  discount: string;
  commission?: string;
  selling_price: string;
  approval_status: string;
  days_count?: number;
  services_count?: number;
  destinations?: Array<{ id: string; name: string }>;
  created_at: string;
}

export interface PackageDayRecord {
  id: string;
  package_id: string;
  day_no: number;
  destination_id: string | null;
  hotel_id: string | null;
  title: string | null;
  sightseeing: string | null;
  activities: string | null;
  meals: string | null;
  transport: string | null;
  description: string | null;
  destination?: { id: string; name: string } | null;
  hotel?: { id: string; name: string } | null;
}

export interface PackageServiceRecord {
  id: string;
  service_type: string;
  vendor_id: string | null;
  hotel_id?: string | null;
  vendor_rate_id?: string | null;
  tax_code_id?: string | null;
  description: string;
  room_category?: string | null;
  meal_plan?: string | null;
  vehicle_category?: string | null;
  season_name?: string | null;
  quantity: string;
  unit: string;
  nights_days: number;
  extra_persons?: number;
  unit_cost: string;
  extra_person_rate?: string;
  children_no_bed?: number;
  child_count?: number;
  child_without_bed_rate?: string;
  child_rate?: string;
  taxable_treatment: string;
  total_cost: string;
  vendor?: { id: string; name: string } | null;
  hotel?: { id: string; name: string } | null;
}

export interface PackageTotals {
  base_cost?: string;
  markup?: string;
  discount: string;
  commission?: string;
  selling_price: string;
  gross_margin?: string;
  margin_percent?: string;
}

export interface PackageDetailRecord extends PackageRecord {
  days: PackageDayRecord[];
  services?: PackageServiceRecord[];
  totals?: PackageTotals;
}

export interface PackagePreviewData {
  id: string;
  package_code: string;
  name: string;
  category: string;
  duration_days: number;
  duration_nights: number;
  hotel_category: string | null;
  meal_plan: string | null;
  selling_price: string;
  days: PackageDayRecord[];
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export function usePackagesQuery(params: { search?: string; category?: string; status?: string; page?: number; page_size?: number }, enabled = true) {
  return useQuery({
    queryKey: ['packages', params],
    queryFn: () => apiRequest<PaginatedResponse<PackageRecord>>(`/packages${qs(params)}`),
    enabled,
  });
}

export function usePackageDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['packages', id],
    queryFn: () => apiRequest<{ data: PackageDetailRecord }>(`/packages/${id}`),
    enabled: Boolean(id),
  });
}

export function usePackagePreviewQuery(id: string | null) {
  return useQuery({
    queryKey: ['packages', id, 'preview'],
    queryFn: () => apiRequest<{ data: PackagePreviewData }>(`/packages/${id}/preview`),
    enabled: Boolean(id),
  });
}

export function useCreatePackageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: PackageRecord }>('/packages', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `pkg-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['packages'] }),
  });
}

export function useUpdatePackageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: PackageDetailRecord }>(`/packages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      qc.invalidateQueries({ queryKey: ['packages', vars.id] });
    },
  });
}

export function useAddPackageDayMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest(`/packages/${id}/days`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['packages', vars.id] }),
  });
}

export function useReorderPackageDaysMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, day_ids }: { id: string; day_ids: string[] }) =>
      apiRequest(`/packages/${id}/days/reorder`, {
        method: 'POST',
        body: JSON.stringify({ day_ids }),
      }),
    onSuccess: (_, vars) => qc.invalidateQueries({ queryKey: ['packages', vars.id] }),
  });
}

export function useAddPackageCostMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest(`/packages/${id}/costs`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      qc.invalidateQueries({ queryKey: ['packages', vars.id] });
    },
  });
}

export function useDeletePackageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/packages/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: ['packages', id] });
      qc.invalidateQueries({ queryKey: ['packages'], exact: false });
    },
  });
}

export function useUpdatePackageDayMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dayId, payload }: { packageId: string; dayId: string; payload: Record<string, unknown> }) =>
      apiRequest(`/package-days/${dayId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages', vars.packageId] });
      qc.invalidateQueries({ queryKey: ['packages', vars.packageId, 'preview'] });
    },
  });
}

export function useDeletePackageDayMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ dayId }: { packageId: string; dayId: string }) =>
      apiRequest(`/package-days/${dayId}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages', vars.packageId] });
      qc.invalidateQueries({ queryKey: ['packages', vars.packageId, 'preview'] });
    },
  });
}

export function useUpdatePackageCostMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ serviceId, payload }: { packageId: string; serviceId: string; payload: Record<string, unknown> }) =>
      apiRequest(`/package-costs/${serviceId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      qc.invalidateQueries({ queryKey: ['packages', vars.packageId] });
    },
  });
}

export function useDeletePackageCostMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ serviceId }: { packageId: string; serviceId: string }) =>
      apiRequest(`/package-costs/${serviceId}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      qc.invalidateQueries({ queryKey: ['packages', vars.packageId] });
    },
  });
}

export function useCalculatePackageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload?: { markup?: string; discount?: string; commission?: string } }) =>
      apiRequest<{ data: PackageTotals }>(`/packages/${id}/calculate`, {
        method: 'POST',
        body: JSON.stringify(payload || {}),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      qc.invalidateQueries({ queryKey: ['packages', vars.id] });
    },
  });
}

export function useClonePackageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, package_code, name }: { id: string; package_code: string; name?: string }) =>
      apiRequest(`/packages/${id}/clone`, {
        method: 'POST',
        body: JSON.stringify({ package_code, ...(name ? { name } : {}) }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['packages'] }),
  });
}
