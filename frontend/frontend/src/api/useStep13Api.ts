import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface ReportDefinitionRecord {
  id: string;
  key: string;
  name: string;
  category: string;
  calculation_definition: string;
}

export interface SavedReportRecord {
  id: string;
  report_key: string;
  name: string;
  filters_json: Record<string, string>;
}

export interface ReportDataPayload {
  report_key: string;
  rows: Array<Record<string, string | number | null>>;
  summary: Record<string, string | number | null>;
}

export function useReportDefinitionsQuery() {
  return useQuery({
    queryKey: ['report-definitions'],
    queryFn: () => apiRequest<{ data: ReportDefinitionRecord[]; revenue_basis: string }>('/reports/definitions'),
  });
}

export function useSavedReportsQuery() {
  return useQuery({
    queryKey: ['saved-reports'],
    queryFn: () => apiRequest<{ data: SavedReportRecord[] }>('/reports/saved'),
  });
}

export function useSaveReportMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { report_key: string; name: string; filters_json: Record<string, string> }) =>
      apiRequest<{ data: SavedReportRecord }>('/reports/saved', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saved-reports'] }),
  });
}

export function useReportQuery(key: string, params: { from?: string; to?: string; booking_type?: string; status?: string }) {
  const sp = new URLSearchParams();
  if (params.from) sp.set('from', params.from);
  if (params.to) sp.set('to', params.to);
  if (params.booking_type) sp.set('booking_type', params.booking_type);
  if (params.status) sp.set('status', params.status);
  const qs = sp.toString() ? `?${sp.toString()}` : '';

  return useQuery({
    queryKey: ['report', key, params],
    queryFn: () => apiRequest<{ data: ReportDataPayload }>(`/reports/${key}${qs}`),
    enabled: Boolean(key),
  });
}
