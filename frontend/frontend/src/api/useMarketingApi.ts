import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface MarketingDashboardData {
  kpis: {
    month_label: string;
    month_campaigns: number;
    campaigns_growth_pct: number;
    month_leads: number;
    leads_growth_pct: number;
    month_messages_sent: number;
    messages_growth_pct: number;
    month_responses: number;
    responses_growth_pct: number;
    birthday_customers_count: number;
    anniversary_customers_count: number;
  };
  recent_campaigns: MarketingCampaignRecord[];
}

export interface ClientGroupRecord {
  id: string;
  name: string;
  description: string | null;
  status: 'active' | 'inactive';
  contacts_count?: number;
  created_at: string;
  creator?: { id: string; name: string } | null;
}

export interface ClientGroupContactRecord {
  id: string;
  client_group_id: string;
  customer_id: string | null;
  name: string;
  email: string | null;
  mobile: string | null;
  dob: string | null;
  marriage_anniversary: string | null;
}

export interface MarketingTemplateRecord {
  id: string;
  channel: 'email' | 'whatsapp';
  name: string;
  subject: string | null;
  body: string | null;
  whatsapp_formats: string[] | null;
  status: 'active' | 'inactive';
  created_at: string;
  creator?: { id: string; name: string } | null;
}

export interface MarketingCampaignRecord {
  id: string;
  title: string;
  channel: 'email' | 'whatsapp';
  campaign_type: 'general' | 'trip' | 'birthday' | 'anniversary';
  template_id: string | null;
  client_group_id: string | null;
  from_name: string | null;
  from_email: string | null;
  subject: string | null;
  body: string | null;
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  views_count: number;
  status: 'draft' | 'scheduled' | 'sent';
  scheduled_at: string | null;
  sent_at: string | null;
  created_at: string;
  template?: { id: string; name: string; channel: string } | null;
  client_group?: { id: string; name: string } | null;
  creator?: { id: string; name: string } | null;
}

export interface MarketingLandingPageRecord {
  id: string;
  name: string;
  slug: string;
  banner_heading: string;
  banner_subheading: string | null;
  main_heading: string | null;
  description: string | null;
  cta_text: string;
  package_ids: string[] | null;
  status: 'active' | 'draft';
  views_count: number;
  leads_count: number;
  created_at: string;
}

export function useMarketingDashboardQuery() {
  return useQuery({
    queryKey: ['marketing', 'dashboard'],
    queryFn: () => apiRequest<{ data: MarketingDashboardData }>('/marketing/dashboard'),
  });
}

export function useClientGroupsQuery(keyword?: string) {
  const qs = keyword ? `?keyword=${encodeURIComponent(keyword)}` : '';
  return useQuery({
    queryKey: ['marketing', 'client-groups', keyword],
    queryFn: () => apiRequest<{ data: ClientGroupRecord[] }>(`/marketing/client-groups${qs}`),
  });
}

export function useCreateClientGroupMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; description?: string; status?: 'active' | 'inactive' }) =>
      apiRequest<{ data: ClientGroupRecord }>('/marketing/client-groups', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketing', 'client-groups'] }),
  });
}

export function useDeleteClientGroupMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { deleted: boolean } }>(`/marketing/client-groups/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketing', 'client-groups'] }),
  });
}

export function useGroupContactsQuery(groupId: string | null, filter?: string) {
  const qs = filter ? `?filter=${encodeURIComponent(filter)}` : '';
  return useQuery({
    queryKey: ['marketing', 'group-contacts', groupId, filter],
    enabled: !!groupId,
    queryFn: () => apiRequest<{ data: ClientGroupContactRecord[] }>(`/marketing/client-groups/${groupId}/contacts${qs}`),
  });
}

export function useAddGroupContactMutation(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      email?: string;
      mobile?: string;
      dob?: string;
      marriage_anniversary?: string;
    }) =>
      apiRequest<{ data: ClientGroupContactRecord }>(`/marketing/client-groups/${groupId}/contacts`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['marketing', 'group-contacts', groupId] });
      qc.invalidateQueries({ queryKey: ['marketing', 'client-groups'] });
    },
  });
}

export function useSyncCustomersToGroupMutation(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiRequest<{ data: { added: number; total_contacts: number } }>(
        `/marketing/client-groups/${groupId}/sync-customers`,
        { method: 'POST', body: JSON.stringify({}) }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['marketing', 'group-contacts', groupId] });
      qc.invalidateQueries({ queryKey: ['marketing', 'client-groups'] });
    },
  });
}

export function useRemoveGroupContactMutation(groupId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) =>
      apiRequest<{ data: { deleted: boolean } }>(`/marketing/client-groups/${groupId}/contacts/${contactId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['marketing', 'group-contacts', groupId] });
      qc.invalidateQueries({ queryKey: ['marketing', 'client-groups'] });
    },
  });
}

export function useMarketingTemplatesQuery(channel?: 'email' | 'whatsapp', keyword?: string) {
  const sp = new URLSearchParams();
  if (channel) sp.set('channel', channel);
  if (keyword) sp.set('keyword', keyword);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return useQuery({
    queryKey: ['marketing', 'templates', channel, keyword],
    queryFn: () => apiRequest<{ data: MarketingTemplateRecord[] }>(`/marketing/templates${qs}`),
  });
}

export function useCreateMarketingTemplateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      channel: 'email' | 'whatsapp';
      name: string;
      subject?: string;
      body?: string;
      whatsapp_formats?: string[];
    }) =>
      apiRequest<{ data: MarketingTemplateRecord }>('/marketing/templates', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketing', 'templates'] }),
  });
}

export function useDeleteMarketingTemplateMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { deleted: boolean } }>(`/marketing/templates/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketing', 'templates'] }),
  });
}

export function useMarketingCampaignsQuery(keyword?: string) {
  const qs = keyword ? `?keyword=${encodeURIComponent(keyword)}` : '';
  return useQuery({
    queryKey: ['marketing', 'campaigns', keyword],
    queryFn: () => apiRequest<{ data: MarketingCampaignRecord[] }>(`/marketing/campaigns${qs}`),
  });
}

export function useCreateMarketingCampaignMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      title: string;
      channel: 'email' | 'whatsapp';
      campaign_type: 'general' | 'trip' | 'birthday' | 'anniversary';
      template_id?: string | null;
      client_group_id?: string | null;
      from_name?: string;
      from_email?: string;
      subject?: string;
      body?: string;
      scheduled_at?: string | null;
    }) =>
      apiRequest<{ data: MarketingCampaignRecord }>('/marketing/campaigns', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['marketing', 'campaigns'] });
      qc.invalidateQueries({ queryKey: ['marketing', 'dashboard'] });
    },
  });
}

export function useTestMarketingCampaignMutation() {
  return useMutation({
    mutationFn: ({ id, recipient }: { id: string; recipient: string }) =>
      apiRequest<{ data: { message_id: string; status: string } }>(`/marketing/campaigns/${id}/test`, {
        method: 'POST',
        body: JSON.stringify({ recipient }),
      }),
  });
}

export function useLaunchMarketingCampaignMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: MarketingCampaignRecord }>(`/marketing/campaigns/${id}/launch`, {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['marketing', 'campaigns'] });
      qc.invalidateQueries({ queryKey: ['marketing', 'dashboard'] });
    },
  });
}

export function useDeleteMarketingCampaignMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { deleted: boolean } }>(`/marketing/campaigns/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['marketing', 'campaigns'] });
      qc.invalidateQueries({ queryKey: ['marketing', 'dashboard'] });
    },
  });
}

export function useLandingPagesQuery(keyword?: string) {
  const qs = keyword ? `?keyword=${encodeURIComponent(keyword)}` : '';
  return useQuery({
    queryKey: ['marketing', 'landing-pages', keyword],
    queryFn: () => apiRequest<{ data: MarketingLandingPageRecord[] }>(`/marketing/landing-pages${qs}`),
  });
}

export function useCreateLandingPageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      slug?: string;
      banner_heading: string;
      banner_subheading?: string;
      main_heading?: string;
      description?: string;
      cta_text?: string;
      package_ids?: string[];
      status?: 'active' | 'draft';
    }) =>
      apiRequest<{ data: MarketingLandingPageRecord }>('/marketing/landing-pages', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketing', 'landing-pages'] }),
  });
}

export function useDeleteLandingPageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { deleted: boolean } }>(`/marketing/landing-pages/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['marketing', 'landing-pages'] }),
  });
}
