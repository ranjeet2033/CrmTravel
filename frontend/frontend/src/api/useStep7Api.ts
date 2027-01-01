import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface QuotationDayRecord {
  id?: string;
  quotation_id?: string;
  day_no: number;
  day_date: string | null;
  destination_name: string | null;
  title: string | null;
  description: string | null;
}

export interface QuotationItemRecord {
  id?: string;
  day_no?: number;
  event_date?: string | null;
  hotel_option?: number;
  vendor_id?: string | null;
  hotel_id?: string | null;
  vendor_rate_id?: string | null;
  service_type: string;
  description: string;
  qty: string;
  rooms?: number;
  nights?: number;
  net_cost?: string;
  room_rate?: string;
  extra_persons?: number;
  adult_count?: number;
  extra_person_rate?: string;
  children_no_bed?: number;
  child_count?: number;
  child_without_bed_rate?: string;
  child_rate?: string;
  markup_percent?: string;
  unit_rate: string;
  discount: string;
  taxable_value?: string;
  tax_code_id?: string | null;
  tax_amount: string;
  total?: string;
  cost_snapshot?: string;
  meal_plan?: string | null;
  room_type?: string | null;
  vehicle_category?: string | null;
  season_name?: string | null;
  star_rating?: number | null;
  check_in?: string | null;
  check_out?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  notes?: string | null;
  vendor?: { id: string; name: string } | null;
  hotel?: { id: string; name: string; category?: string } | null;
}

export interface QuotationOptionSummary {
  net_total: string;
  subtotal: string;
  taxable_total: string;
  tax_total: string;
  grand_total: string;
}

export interface PricingSummaryMeta extends QuotationOptionSummary {
  options: {
    1: QuotationOptionSummary | null;
    2: QuotationOptionSummary | null;
    3: QuotationOptionSummary | null;
  };
}

export interface ItineraryLibraryRecord {
  id: string;
  source: 'library' | 'hotel_master' | 'vehicle_master';
  section_type: string;
  destination_name: string | null;
  title: string;
  description: string | null;
  default_net_cost: string;
  default_markup_percent: string;
  meal_plan: string | null;
  room_type: string | null;
  star_rating: number | null;
}

export interface QuotationRecord {
  id: string;
  quotation_no: string;
  revision_no: number;
  lead_id: string | null;
  customer_id: string | null;
  agent_id: string | null;
  package_id: string | null;
  title?: string | null;
  destinations_route?: string | null;
  cover_photo_url?: string | null;
  pax_snapshot?: string | null;
  issue_date: string;
  valid_until: string;
  status: string;
  travel_start: string | null;
  travel_end: string | null;
  pricing_mode?: 'total' | 'per_traveller';
  gst_mode?: 'on_total' | 'on_markup';
  base_markup_percent?: string;
  extra_markup?: string;
  cgst_percent?: string;
  sgst_percent?: string;
  igst_percent?: string;
  tcs_percent?: string;
  currency?: string;
  selected_option?: number;
  early_bird_offer?: string | null;
  subtotal: string;
  discount_total: string;
  taxable_total: string;
  tax_total: string;
  grand_total: string;
  terms: string | null;
  inclusions: string | null;
  exclusions: string | null;
  cancellation_policy: string | null;
  prepared_by: string;
  approver_id: string | null;
  accepted_at: string | null;
  created_at: string;
  lead?: {
    id: string;
    lead_no: string;
    lead_type?: string;
    contact_name: string;
    salutation?: string | null;
    mobile?: string;
    email?: string | null;
    destination_name?: string | null;
    adults?: number;
    children?: number;
    infants?: number;
    agent?: { id: string; agent_code: string; trading_name: string; legal_name: string; gstin?: string | null } | null;
  } | null;
  customer?: { id: string; name: string; mobile?: string; email?: string | null } | null;
  agent?: { id: string; trading_name: string; agent_code?: string; legal_name?: string } | null;
  package?: { id: string; package_code: string; name: string; duration_nights: number; duration_days: number } | null;
  preparer?: { id: string; name: string } | null;
}

export interface QuotationDetailRecord extends QuotationRecord {
  days?: QuotationDayRecord[];
  items: QuotationItemRecord[];
}

export interface QuotationRevisionSummary {
  id: string;
  quotation_no: string;
  revision_no: number;
  status: string;
  grand_total: string;
  created_at: string;
}

function qs(params: Record<string, string | number | undefined>): string {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export function useQuotationsQuery(params: { search?: string; status?: string; page?: number; page_size?: number }) {
  return useQuery({
    queryKey: ['quotations', params],
    queryFn: () => apiRequest<PaginatedResponse<QuotationRecord>>(`/quotations${qs(params)}`),
  });
}

export function useQuotationDetailQuery(id: string | null) {
  return useQuery({
    queryKey: ['quotations', id],
    queryFn: () =>
      apiRequest<{
        data: QuotationDetailRecord;
        meta: {
          revisions: QuotationRevisionSummary[];
          requires_approval: boolean;
          pricing_summary?: PricingSummaryMeta;
        };
      }>(`/quotations/${id}`),
    enabled: Boolean(id),
  });
}

export function useItineraryLibraryQuery(sectionType?: string, search?: string) {
  return useQuery({
    queryKey: ['itinerary-library', sectionType ?? '', search ?? ''],
    queryFn: () =>
      apiRequest<{ data: ItineraryLibraryRecord[] }>(
        `/itinerary-library${qs({ section_type: sectionType, search })}`
      ),
  });
}

export function useCreateQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: QuotationDetailRecord }>('/quotations', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `quote-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['quotations'] }),
  });
}

export function useCalculateQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, items }: { id: string; items?: QuotationItemRecord[] }) =>
      apiRequest(`/quotations/${id}/calculate`, {
        method: 'POST',
        body: JSON.stringify(items ? { items } : {}),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
    },
  });
}

export function useQuotationActionMutation(action: 'submit-approval' | 'approve' | 'reject-approval' | 'revise' | 'withdraw' | 'accept') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, remarks }: { id: string; remarks?: string }) =>
      apiRequest<{ data: QuotationRecord }>(`/quotations/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify(remarks ? { remarks } : {}),
        idempotencyKey: `q-${action}-${crypto.randomUUID()}`,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
    },
  });
}

export function useSendQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, channel }: { id: string; channel: 'email' | 'whatsapp' }) =>
      apiRequest(`/quotations/${id}/send`, {
        method: 'POST',
        body: JSON.stringify({ channel }),
        idempotencyKey: `q-send-${crypto.randomUUID()}`,
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useUpdateQuotationBuilderMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        title?: string | null;
        destinations_route?: string | null;
        cover_photo_url?: string | null;
        travel_start?: string | null;
        travel_end?: string | null;
        terms?: string | null;
        inclusions?: string | null;
        exclusions?: string | null;
        cancellation_policy?: string | null;
        early_bird_offer?: string | null;
        days?: QuotationDayRecord[];
      };
    }) =>
      apiRequest<{ data: QuotationDetailRecord }>(`/quotations/${id}/builder`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useInsertPackageIntoQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, package_id, mode = 'replace' }: { id: string; package_id: string; mode?: 'replace' | 'append' }) =>
      apiRequest<{ data: QuotationDetailRecord }>(`/quotations/${id}/insert-package`, {
        method: 'POST',
        body: JSON.stringify({ package_id, mode }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useAddQuotationItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<QuotationItemRecord> & { service_type: string; description: string } }) =>
      apiRequest<{ data: QuotationItemRecord; meta?: { pricing_summary?: PricingSummaryMeta } }>(`/quotations/${id}/items`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useUpdateQuotationItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      quotationId,
      itemId,
      payload,
    }: {
      quotationId: string;
      itemId: string;
      payload: Partial<QuotationItemRecord>;
    }) =>
      apiRequest<{ data: QuotationItemRecord; meta?: { pricing_summary?: PricingSummaryMeta } }>(`/quotation-items/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.quotationId] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useDeleteQuotationItemMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId }: { quotationId: string; itemId: string }) =>
      apiRequest<{ data: { deleted: boolean } }>(`/quotation-items/${itemId}`, {
        method: 'DELETE',
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.quotationId] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useUpdateQuotationPricingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        pricing_mode?: 'total' | 'per_traveller';
        gst_mode?: 'on_total' | 'on_markup';
        base_markup_percent?: number;
        extra_markup?: number;
        discount_total?: number;
        cgst_percent?: number;
        sgst_percent?: number;
        igst_percent?: number;
        tcs_percent?: number;
        currency?: string;
        selected_option?: number;
        early_bird_offer?: string | null;
      };
    }) =>
      apiRequest<{ data: QuotationDetailRecord; meta: { pricing_summary: PricingSummaryMeta } }>(
        `/quotations/${id}/pricing`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        }
      ),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['quotations', vars.id] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useDeleteQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/quotations/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['quotations'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}
