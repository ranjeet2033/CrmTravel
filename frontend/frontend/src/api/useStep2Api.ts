import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';
import { DateRangePreset } from '../components/common/DateRangeFilter';

export interface NotificationItem {
  id: string;
  company_id: string;
  recipient_user_id: string;
  channel: string;
  title: string;
  message: string | null;
  related_type: string | null;
  related_id: string | null;
  status: string;
  scheduled_at: string | null;
  read_at: string | null;
  created_at: string;
}

export interface NotificationsResponse extends PaginatedResponse<NotificationItem> {
  meta: PaginatedResponse<NotificationItem>['meta'] & {
    unread_count: number;
  };
}

export interface SearchEntityStub {
  id: string;
  title?: string;
  name?: string;
  code?: string;
}

export interface GlobalSearchResponse {
  query: string;
  leads: SearchEntityStub[];
  agents: SearchEntityStub[];
  customers: SearchEntityStub[];
  bookings: SearchEntityStub[];
}

export interface DashboardWidget {
  key: string;
  label: string;
  count?: number;
  amount_inr?: string;
  delta_percent?: number;
  margin_percent?: string;
  drilldown: string;
}

export interface DashboardSummaryResponse {
  range: DateRangePreset;
  from_utc: string;
  to_utc: string;
  revenue_basis?: string;
  has_financial_access: boolean;
  widgets: Record<string, DashboardWidget>;
}

export function useNotificationsQuery(unreadOnly = false) {
  return useQuery({
    queryKey: ['notifications', unreadOnly],
    queryFn: () =>
      apiRequest<NotificationsResponse>(
        `/notifications${unreadOnly ? '?unread_only=1' : ''}`
      ),
    refetchInterval: 30000,
  });
}

export function useMarkNotificationReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: NotificationItem }>(`/notifications/${id}/read`, {
        method: 'PATCH',
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useMarkAllNotificationsReadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<{ data: { marked_count: number } }>('/notifications/mark-all-read', {
        method: 'POST',
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useGlobalSearchQuery(q: string) {
  return useQuery({
    queryKey: ['global-search', q],
    queryFn: () =>
      apiRequest<{ data: GlobalSearchResponse }>(
        `/search?q=${encodeURIComponent(q)}`
      ),
    enabled: q.trim().length >= 2,
  });
}

export function useDashboardSummaryQuery(
  range: DateRangePreset,
  from: string,
  to: string
) {
  const params = new URLSearchParams({ range });
  if (range === 'custom' && from) params.set('from', from);
  if (range === 'custom' && to) params.set('to', to);

  return useQuery({
    queryKey: ['dashboard-summary', range, from, to],
    queryFn: () =>
      apiRequest<{ data: DashboardSummaryResponse }>(
        `/dashboard/summary?${params.toString()}`
      ),
  });
}
