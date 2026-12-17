import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface WebsiteSettingsData {
  company_name: string;
  logo_url: string;
  favicon_url: string;
  contact_phone: string;
  contact_email: string;
  whatsapp_number: string;
  query_email: string;
  contact_address: string;
  meta_title: string;
  meta_keywords: string;
  meta_description: string;
  header_script: string;
  footer_script: string;
  facebook_url: string;
  instagram_url: string;
  youtube_url: string;
}

export interface WebsiteCmsPageRecord {
  id: string;
  name: string;
  slug: string;
  page_type: 'header' | 'footer' | 'page';
  photo_url: string | null;
  content: string | null;
  meta_title: string | null;
  meta_description: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface WebsiteBannerRecord {
  id: string;
  name: string;
  subtitle: string | null;
  photo_url: string | null;
  cta_link: string | null;
  sort_order: number;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface WebsiteDestinationRecord {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  photo_url: string | null;
  description: string | null;
  is_featured: boolean;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface WebsiteBlogRecord {
  id: string;
  name: string;
  slug: string;
  photo_url: string | null;
  excerpt: string | null;
  content: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface WebsiteGalleryPhotoRecord {
  id: string;
  title: string;
  category: string | null;
  photo_url: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface WebsiteTestimonialRecord {
  id: string;
  name: string;
  destination: string | null;
  photo_url: string | null;
  rating: number;
  quote: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface WebsitePackageThemeRecord {
  id: string;
  name: string;
  photo_url: string | null;
  description: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

export function useWebsiteSettingsQuery() {
  return useQuery({
    queryKey: ['website', 'settings'],
    queryFn: () => apiRequest<{ data: WebsiteSettingsData }>('/website/settings'),
  });
}

export function useUpdateWebsiteSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: WebsiteSettingsData) =>
      apiRequest<{ data: WebsiteSettingsData }>('/website/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['website', 'settings'] }),
  });
}

export function useWebsiteListQuery<T>(resource: string, keyword?: string) {
  const qs = keyword ? `?keyword=${encodeURIComponent(keyword)}` : '';
  return useQuery({
    queryKey: ['website', resource, keyword],
    queryFn: () => apiRequest<{ data: T[] }>(`/website/${resource}${qs}`),
  });
}

export function useCreateWebsiteItemMutation<TPayload extends Record<string, unknown>>(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: TPayload) =>
      apiRequest<{ data: unknown }>(`/website/${resource}`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['website', resource] }),
  });
}

export function useUpdateWebsiteItemMutation<TPayload extends Record<string, unknown>>(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: TPayload }) =>
      apiRequest<{ data: unknown }>(`/website/${resource}/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['website', resource] }),
  });
}

export function useDeleteWebsiteItemMutation(resource: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { deleted: boolean } }>(`/website/${resource}/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['website', resource] }),
  });
}
