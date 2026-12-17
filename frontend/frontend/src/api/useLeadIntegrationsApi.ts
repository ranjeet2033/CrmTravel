import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface LeadIntegrationsConfig {
  meta: {
    enabled: boolean;
    has_verify_token: boolean;
    verify_token_preview: string;
    has_app_secret: boolean;
    has_page_access_token: boolean;
  };
  google_ads: {
    enabled: boolean;
    has_google_key: boolean;
    google_key_preview: string;
  };
  justdial: {
    enabled: boolean;
    has_api_key: boolean;
    api_key_preview: string;
  };
  generic: {
    enabled: boolean;
    has_webhook_secret: boolean;
    webhook_secret_preview: string;
  };
  assignment_mode: 'unassigned' | 'fixed_user' | 'round_robin';
  auto_assign_user_id: string | null;
}

export interface LeadIntegrationsSettingsResponse {
  config: LeadIntegrationsConfig;
  webhook_urls: {
    meta: string;
    google_ads: string;
    justdial: string;
    generic: string;
    traveltriangle: string;
    indiamart: string;
  };
  assignable_users: Array<{ id: string; name: string; email: string }>;
}

export interface LeadWebhookLogRecord {
  id: string;
  provider: string;
  external_lead_id: string | null;
  lead_id: string | null;
  status: 'processed' | 'duplicate' | 'ignored' | 'failed';
  http_status: number;
  error_message: string | null;
  ip_address: string | null;
  created_at: string;
  lead?: {
    id: string;
    lead_no: string;
    contact_name: string;
    mobile: string;
    status: string;
  } | null;
}

export function useLeadIntegrationsSettingsQuery() {
  return useQuery({
    queryKey: ['lead-integrations', 'settings'],
    queryFn: () => apiRequest<{ data: LeadIntegrationsSettingsResponse }>('/lead-integrations/settings'),
  });
}

export function useUpdateLeadIntegrationsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      meta?: {
        enabled?: boolean;
        verify_token?: string;
        app_secret?: string;
        page_access_token?: string;
      };
      google_ads?: {
        enabled?: boolean;
        google_key?: string;
      };
      justdial?: {
        enabled?: boolean;
        api_key?: string;
      };
      generic?: {
        enabled?: boolean;
        webhook_secret?: string;
      };
      assignment_mode?: 'unassigned' | 'fixed_user' | 'round_robin';
      auto_assign_user_id?: string | null;
    }) =>
      apiRequest<{ data: LeadIntegrationsConfig }>('/lead-integrations/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lead-integrations', 'settings'] });
    },
  });
}

export function useLeadWebhookLogsQuery(provider?: string, status?: string, page = 1) {
  const sp = new URLSearchParams();
  if (provider) sp.set('provider', provider);
  if (status) sp.set('status', status);
  sp.set('page', String(page));
  sp.set('page_size', '15');
  return useQuery({
    queryKey: ['lead-integrations', 'logs', provider, status, page],
    queryFn: () => apiRequest<PaginatedResponse<LeadWebhookLogRecord>>(`/lead-integrations/logs?${sp.toString()}`),
  });
}

export function useTestLeadCaptureMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      provider: 'google_ads' | 'meta' | 'justdial' | 'traveltriangle' | 'indiamart' | 'generic';
      contact_name?: string;
      mobile?: string;
      destination?: string;
    }) =>
      apiRequest<{ data: { lead_no: string; provider: string } }>('/lead-integrations/test', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['lead-integrations', 'logs'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}
