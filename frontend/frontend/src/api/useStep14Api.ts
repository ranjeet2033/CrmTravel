import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface MessageTemplateRecord {
  id: string;
  channel: string;
  template_name: string;
  subject: string | null;
  body: string;
  provider_template_id: string | null;
  status: string;
}

export interface MessageRecord {
  id: string;
  message_id: string;
  recipient: string;
  channel: string;
  template_id: string | null;
  body: string;
  related_type: string | null;
  related_id: string | null;
  scheduled_at: string | null;
  provider_id: string | null;
  status: string;
  error: string | null;
  attempts: number;
  created_at: string;
  template?: { id: string; template_name: string; channel: string } | null;
}

export interface ConsentRecord {
  id: string;
  subject_type: string;
  subject_id: string;
  channel: string;
  purpose: string;
  status: string;
  opt_in: boolean;
  channel_preference: string | null;
  source: string;
  captured_at: string;
}

export interface IntegrationHealthData {
  adapters: Array<{ provider: string; status: string; mode: string }>;
  failed_messages_count: number;
  queued_messages_count: number;
  processed_webhooks_count: number;
}

export function useMessagesQuery(status?: string, channel?: string, page = 1) {
  const sp = new URLSearchParams();
  if (status) sp.set('status', status);
  if (channel) sp.set('channel', channel);
  sp.set('page', String(page));
  sp.set('page_size', '25');
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return useQuery({
    queryKey: ['messages', status, channel, page],
    queryFn: () => apiRequest<PaginatedResponse<MessageRecord>>(`/messages${qs}`),
  });
}

export function useSendMessageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      recipient: string;
      channel: 'email' | 'whatsapp' | 'sms' | 'push';
      template_id?: string | null;
      subject?: string | null;
      body?: string;
      variables?: Record<string, string>;
      related_type?: string | null;
      related_id?: string | null;
      scheduled_at?: string | null;
    }) => apiRequest<{ data: MessageRecord }>('/messages', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
      qc.invalidateQueries({ queryKey: ['integration-health'] });
    },
  });
}

export function useRetryMessageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ data: MessageRecord }>(`/messages/${id}/retry`, { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['messages'] });
      qc.invalidateQueries({ queryKey: ['integration-health'] });
    },
  });
}

export function useMessageTemplatesQuery() {
  return useQuery({
    queryKey: ['message-templates'],
    queryFn: () => apiRequest<{ data: MessageTemplateRecord[] }>('/message-templates'),
  });
}

export function useCreateTemplateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      channel: string;
      template_name: string;
      subject?: string | null;
      body: string;
      provider_template_id?: string | null;
    }) => apiRequest<{ data: MessageTemplateRecord }>('/message-templates', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['message-templates'] }),
  });
}

export function useUpdateTemplateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: {
      id: string;
      subject?: string | null;
      body?: string;
      provider_template_id?: string | null;
      status?: 'active' | 'draft' | 'archived';
    }) => apiRequest<{ data: MessageTemplateRecord }>(`/message-templates/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['message-templates'] }),
  });
}

export function useConsentsQuery() {
  return useQuery({
    queryKey: ['consents'],
    queryFn: () => apiRequest<{ data: ConsentRecord[] }>('/consents'),
  });
}

export function useSaveConsentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      subject_type: 'customer' | 'lead' | 'agent';
      subject_id: string;
      channel: 'email' | 'whatsapp' | 'sms' | 'all';
      purpose: string;
      opt_in: boolean;
      source: string;
    }) => apiRequest<{ data: ConsentRecord }>('/consents', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['consents'] }),
  });
}

export function useIntegrationHealthQuery() {
  return useQuery({
    queryKey: ['integration-health'],
    queryFn: () => apiRequest<{ data: IntegrationHealthData }>('/integrations/health'),
  });
}

export interface IntegrationSettingsData {
  email: {
    mailer: 'log' | 'smtp';
    host: string;
    port: string;
    encryption: 'tls' | 'ssl' | 'none';
    username: string;
    has_password: boolean;
    from_address: string;
    from_name: string;
  };
  whatsapp: {
    provider: 'sandbox' | 'meta_cloud' | 'interakt' | 'gupshup';
    phone_number_id: string;
    business_account_id: string;
    has_api_token: boolean;
  };
  sms: {
    provider: 'sandbox' | 'msg91' | 'twilio';
    sender_id: string;
    has_api_key: boolean;
  };
  webhook: {
    has_secret: boolean;
  };
}

export function useIntegrationSettingsQuery() {
  return useQuery({
    queryKey: ['integration-settings'],
    queryFn: () => apiRequest<{ data: IntegrationSettingsData }>('/integrations/settings'),
  });
}

export function useUpdateIntegrationSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      email: {
        mailer: 'log' | 'smtp';
        host?: string;
        port?: string;
        encryption?: 'tls' | 'ssl' | 'none';
        username?: string;
        password?: string;
        from_address?: string;
        from_name?: string;
      };
      whatsapp: {
        provider: 'sandbox' | 'meta_cloud' | 'interakt' | 'gupshup';
        phone_number_id?: string;
        business_account_id?: string;
        api_token?: string;
      };
      sms: {
        provider: 'sandbox' | 'msg91' | 'twilio';
        sender_id?: string;
        api_key?: string;
      };
      webhook: {
        secret?: string;
      };
    }) =>
      apiRequest<{ data: IntegrationSettingsData }>('/integrations/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['integration-settings'] }),
  });
}

export function useTestEmailSettingsMutation() {
  return useMutation({
    mutationFn: (to_email: string) =>
      apiRequest<{ data: { message: string; mailer: string } }>('/integrations/settings/test-email', {
        method: 'POST',
        body: JSON.stringify({ to_email }),
      }),
  });
}
