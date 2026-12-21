import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export type AiDocType =
  | 'travel_itinerary'
  | 'tour_quotation'
  | 'hotel_tariff'
  | 'travel_enquiry'
  | 'flight_ticket'
  | 'other';

export interface AiGroundingMatch {
  extracted_name: string;
  match_status: 'matched' | 'uncertain' | 'unmatched';
  matched_id: string | null;
  candidate_id: string | null;
  candidate_name: string | null;
  similarity_percent?: number;
  type?: string;
}

export interface AiExtractedDay {
  day_no: number;
  day_date?: string | null;
  destination?: string | null;
  title?: string | null;
  description?: string | null;
  sightseeing?: string | null;
  activities?: string[] | string | null;
  meals?: string | null;
  transport?: string | null;
  hotel?: string | null;
  notes?: string | null;
}

export interface AiExtractedHotel {
  name?: string | null;
  destination?: string | null;
  room_category?: string | null;
  meal_plan?: string | null;
  check_in?: string | null;
  check_out?: string | null;
  nights?: number | null;
  rooms?: number | null;
  unit_rate?: number | null;
}

export interface AiExtractedTransport {
  mode?: string | null;
  vehicle_type?: string | null;
  description?: string | null;
  unit_rate?: number | null;
}

export interface AiExtractedActivity {
  name?: string | null;
  destination?: string | null;
  unit_rate?: number | null;
}

export interface AiExtractedDocument {
  doc_type: AiDocType;
  package_name: string | null;
  customer: {
    name: string | null;
    mobile: string | null;
    email: string | null;
    city: string | null;
  };
  travel_start: string | null;
  travel_end: string | null;
  duration_days: number | null;
  duration_nights: number | null;
  travellers: {
    adults: number | null;
    children: number | null;
    infants: number | null;
  };
  destinations: string[];
  days: AiExtractedDay[];
  hotels: AiExtractedHotel[];
  transportation: AiExtractedTransport[];
  activities: AiExtractedActivity[];
  inclusions: string[];
  exclusions: string[];
  pricing: {
    package_cost: number | null;
    currency: string | null;
    gst_percent: number | null;
    gst_amount: number | null;
    tcs_percent: number | null;
    tcs_amount: number | null;
    grand_total: number | null;
  };
  terms_and_conditions: string | null;
  provenance: {
    found: string[];
    inferred: string[];
    missing: string[];
  };
  grounding?: {
    destinations: AiGroundingMatch[];
    hotels: AiGroundingMatch[];
    services: AiGroundingMatch[];
  };
}

export interface AiDocumentJobRecord {
  id: string;
  company_id: string;
  file_id: string;
  created_by: string;
  status: 'uploaded' | 'queued' | 'processing' | 'extracted' | 'committed' | 'failed';
  provider: string | null;
  model: string | null;
  doc_type: AiDocType | null;
  extracted_json: AiExtractedDocument | null;
  warnings_json: string[] | null;
  error_message: string | null;
  committed_quotation_id: string | null;
  committed_package_id: string | null;
  processed_at: string | null;
  committed_at: string | null;
  created_at: string;
  updated_at: string;
  file?: {
    id: string;
    file_name: string;
    mime_type: string;
    size: number;
    download_url?: string | null;
  } | null;
  creator?: { id: string; name: string } | null;
  committed_quotation?: { id: string; quotation_no: string; status: string; grand_total?: string } | null;
  committed_package?: { id: string; package_code: string; name: string; status: string } | null;
}

export interface AiItineraryPreview {
  job_id: string;
  status: string;
  doc_type: string | null;
  package_name: string | null;
  duration_days: number | null;
  duration_nights: number | null;
  travel_start: string | null;
  travel_end: string | null;
  travellers: { adults: number | null; children: number | null; infants: number | null };
  customer: AiExtractedDocument['customer'] | null;
  days: AiExtractedDay[];
  hotels: AiExtractedHotel[];
  transportation: AiExtractedTransport[];
  activities: AiExtractedActivity[];
  inclusions: string[];
  exclusions: string[];
  pricing: AiExtractedDocument['pricing'] | null;
  terms_and_conditions: string | null;
  provenance: AiExtractedDocument['provenance'];
  grounding: NonNullable<AiExtractedDocument['grounding']>;
  needs_human_review_count: number;
  warnings: string[];
}

export function useAiDocumentsQuery(params: { page?: number; page_size?: number; status?: string; doc_type?: string } = {}) {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.page_size) qs.set('page_size', String(params.page_size));
  if (params.status) qs.set('status', params.status);
  if (params.doc_type) qs.set('doc_type', params.doc_type);
  const queryStr = qs.toString();

  return useQuery({
    queryKey: ['ai-documents', params],
    queryFn: () =>
      apiRequest<PaginatedResponse<AiDocumentJobRecord>>(`/ai/documents${queryStr ? `?${queryStr}` : ''}`),
  });
}

export function useAiDocumentDetailQuery(jobId: string | null) {
  return useQuery({
    queryKey: ['ai-document', jobId],
    queryFn: () => apiRequest<{ data: AiDocumentJobRecord }>(`/ai/documents/${jobId}`),
    enabled: Boolean(jobId),
    refetchInterval: (query) => {
      const status = query.state.data?.data?.status;
      return status === 'queued' || status === 'processing' ? 3000 : false;
    },
  });
}

export function useAnalyzeAiDocumentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, docType }: { file: File; docType?: AiDocType | '' }) => {
      const fd = new FormData();
      fd.append('file', file);
      if (docType) fd.append('doc_type', docType);
      return apiRequest<{ data: AiDocumentJobRecord }>('/ai/documents/analyze', {
        method: 'POST',
        body: fd,
        idempotencyKey: `ai-doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ai-documents'] });
    },
  });
}

export function useUploadAiDocumentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file, docType }: { file: File; docType?: AiDocType | '' }) => {
      const fd = new FormData();
      fd.append('file', file);
      if (docType) fd.append('doc_type', docType);
      return apiRequest<{ data: AiDocumentJobRecord }>('/ai/documents/upload', {
        method: 'POST',
        body: fd,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ai-documents'] });
    },
  });
}

export function useReanalyzeAiDocumentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, provider }: { jobId: string; provider?: 'gemini' | 'openai' | 'anthropic' }) =>
      apiRequest<{ data: AiDocumentJobRecord }>(`/ai/documents/${jobId}/analyze`, {
        method: 'POST',
        body: JSON.stringify(provider ? { provider } : {}),
      }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-documents'] });
      qc.invalidateQueries({ queryKey: ['ai-document', vars.jobId] });
    },
  });
}

export function useUpdateAiDocumentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ jobId, payload }: { jobId: string; payload: Partial<AiExtractedDocument> }) =>
      apiRequest<{ data: AiDocumentJobRecord }>(`/ai/documents/${jobId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-documents'] });
      qc.invalidateQueries({ queryKey: ['ai-document', vars.jobId] });
    },
  });
}

export function useCommitAiDocumentQuotationMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      jobId,
      payload,
    }: {
      jobId: string;
      payload: {
        mode: 'new_draft' | 'append_draft';
        quotation_id?: string;
        lead_id?: string;
        customer_id?: string;
        agent_id?: string;
        title?: string;
        valid_until?: string;
      };
    }) =>
      apiRequest<{ data: { id: string; quotation_no: string; status: string; grand_total: string } }>(
        `/ai/documents/${jobId}/commit-quotation`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
          idempotencyKey: `ai-doc-qt-${jobId}-${Date.now()}`,
        }
      ),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-documents'] });
      qc.invalidateQueries({ queryKey: ['ai-document', vars.jobId] });
      qc.invalidateQueries({ queryKey: ['quotations'] });
    },
  });
}

export function useCommitAiDocumentPackageMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      jobId,
      payload,
    }: {
      jobId: string;
      payload: {
        package_code?: string;
        name?: string;
        category: 'domestic' | 'international';
        duration_days?: number;
        duration_nights?: number;
        meal_plan?: 'EP' | 'CP' | 'MAP' | 'AP';
      };
    }) =>
      apiRequest<{ data: { id: string; package_code: string; name: string; status: string } }>(
        `/ai/documents/${jobId}/commit-package`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
          idempotencyKey: `ai-doc-pkg-${jobId}-${Date.now()}`,
        }
      ),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-documents'] });
      qc.invalidateQueries({ queryKey: ['ai-document', vars.jobId] });
      qc.invalidateQueries({ queryKey: ['packages'] });
    },
  });
}

// =========================================================================
// Phase 6 & 7: AI Business Card Scanner & Lead Capture
// =========================================================================

export interface AiCardExtractedData {
  company_name: string | null;
  contact_person: string | null;
  designation: string | null;
  mobile: string | null;
  mobile_normalized?: string | null;
  mobile_is_indian_valid?: boolean;
  alt_mobile: string | null;
  alt_mobile_normalized?: string | null;
  email: string | null;
  email_normalized?: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  gstin: string | null;
  services: string[];
  social_handles: Record<string, string | null | undefined>;
  suggested_lead_type: 'B2B' | 'B2C';
  is_blurry_or_unreadable: boolean;
  confidence: Record<string, string>;
  warnings: string[];
}

export interface AiCardDuplicateMatches {
  leads: Array<{
    id: string;
    lead_no: string;
    lead_type: string;
    contact_name: string;
    mobile: string | null;
    email: string | null;
    status: string;
    match_reasons: string[];
  }>;
  customers: Array<{
    id: string;
    customer_code: string;
    name: string;
    mobile: string | null;
    email: string | null;
    gstin: string | null;
    city: string | null;
    status: string;
    match_reasons: string[];
  }>;
  agents: Array<{
    id: string;
    agent_code: string;
    trading_name: string;
    legal_name: string | null;
    contact_name: string | null;
    mobile: string | null;
    email: string | null;
    gstin: string | null;
    status: string;
    match_reasons: string[];
  }>;
  total_matches: number;
}

export interface AiBusinessCardScanRecord {
  id: string;
  company_id: string;
  file_id: string;
  created_by: string;
  status: 'uploaded' | 'processing' | 'extracted' | 'committed' | 'discarded' | 'failed';
  provider: string | null;
  model: string | null;
  extracted_json: AiCardExtractedData | null;
  duplicate_matches_json: AiCardDuplicateMatches | null;
  committed_lead_id: string | null;
  committed_customer_id: string | null;
  committed_agent_id: string | null;
  error_message: string | null;
  processed_at: string | null;
  committed_at: string | null;
  created_at: string;
  updated_at: string;
  file?: {
    id: string;
    file_name: string;
    mime_type: string;
    size: number;
    download_url?: string | null;
  } | null;
  creator?: { id: string; name: string } | null;
  committed_lead?: { id: string; lead_no: string; contact_name: string; status: string } | null;
  committed_customer?: { id: string; customer_code: string; name: string } | null;
  committed_agent?: { id: string; agent_code: string; trading_name: string } | null;
}

export function useAiCardScansQuery(params: { page?: number; page_size?: number; status?: string } = {}) {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.page_size) qs.set('page_size', String(params.page_size));
  if (params.status) qs.set('status', params.status);
  const queryStr = qs.toString();

  return useQuery({
    queryKey: ['ai-business-cards', params],
    queryFn: () =>
      apiRequest<PaginatedResponse<AiBusinessCardScanRecord>>(
        `/ai/business-cards${queryStr ? `?${queryStr}` : ''}`
      ),
  });
}

export function useAiCardScanDetailQuery(scanId: string | null) {
  return useQuery({
    queryKey: ['ai-business-card', scanId],
    queryFn: () => apiRequest<{ data: AiBusinessCardScanRecord }>(`/ai/business-cards/${scanId}`),
    enabled: Boolean(scanId),
  });
}

export function useScanBusinessCardMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ file }: { file: File }) => {
      const fd = new FormData();
      fd.append('file', file);
      return apiRequest<{ data: AiBusinessCardScanRecord }>('/ai/business-cards/scan', {
        method: 'POST',
        body: fd,
        idempotencyKey: `ai-card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ai-business-cards'] });
    },
  });
}

export function useUpdateCardScanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ scanId, payload }: { scanId: string; payload: Partial<AiCardExtractedData> }) =>
      apiRequest<{ data: AiBusinessCardScanRecord }>(`/ai/business-cards/${scanId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-business-cards'] });
      qc.invalidateQueries({ queryKey: ['ai-business-card', vars.scanId] });
    },
  });
}

export function useCheckCardDuplicatesMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      scanId,
      payload,
    }: {
      scanId: string;
      payload: Partial<Pick<AiCardExtractedData, 'mobile' | 'alt_mobile' | 'email' | 'company_name' | 'contact_person' | 'gstin'>>;
    }) =>
      apiRequest<{ data: AiCardDuplicateMatches }>(`/ai/business-cards/${scanId}/check-duplicates`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-business-card', vars.scanId] });
    },
  });
}

export function useCommitCardLeadMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      scanId,
      payload,
    }: {
      scanId: string;
      payload: {
        lead_type: 'B2B' | 'B2C';
        agent_id?: string;
        customer_id?: string;
        contact_name: string;
        mobile: string;
        email?: string;
        destination_name?: string;
        priority?: 'low' | 'medium' | 'high' | 'urgent';
        confirm_duplicate?: boolean;
      };
    }) =>
      apiRequest<{ data: { id: string; lead_no: string; contact_name: string; status: string } }>(
        `/ai/business-cards/${scanId}/commit-lead`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
          idempotencyKey: `ai-card-lead-${scanId}-${Date.now()}`,
        }
      ),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-business-cards'] });
      qc.invalidateQueries({ queryKey: ['ai-business-card', vars.scanId] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useLinkCardCustomerMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      scanId,
      payload,
    }: {
      scanId: string;
      payload: {
        customer_id: string;
        confirm_update?: boolean;
        update_fields?: Record<string, string | null>;
        create_lead?: boolean;
        mobile?: string;
        destination_name?: string;
      };
    }) =>
      apiRequest<{ data: { scan: AiBusinessCardScanRecord; customer: { id: string; name: string }; lead?: { id: string; lead_no: string } | null } }>(
        `/ai/business-cards/${scanId}/link-customer`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
          idempotencyKey: `ai-card-cust-${scanId}-${Date.now()}`,
        }
      ),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-business-cards'] });
      qc.invalidateQueries({ queryKey: ['ai-business-card', vars.scanId] });
      qc.invalidateQueries({ queryKey: ['customers'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useLinkCardAgentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      scanId,
      payload,
    }: {
      scanId: string;
      payload: {
        agent_id: string;
        confirm_update?: boolean;
        update_fields?: Record<string, string | null>;
        create_lead?: boolean;
        mobile?: string;
        destination_name?: string;
      };
    }) =>
      apiRequest<{ data: { scan: AiBusinessCardScanRecord; agent: { id: string; trading_name: string }; lead?: { id: string; lead_no: string } | null } }>(
        `/ai/business-cards/${scanId}/link-agent`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
          idempotencyKey: `ai-card-agt-${scanId}-${Date.now()}`,
        }
      ),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['ai-business-cards'] });
      qc.invalidateQueries({ queryKey: ['ai-business-card', vars.scanId] });
      qc.invalidateQueries({ queryKey: ['agents'] });
      qc.invalidateQueries({ queryKey: ['leads'] });
    },
  });
}

export function useDiscardCardScanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (scanId: string) =>
      apiRequest<{ data: AiBusinessCardScanRecord }>(`/ai/business-cards/${scanId}/discard`, {
        method: 'POST',
      }),
    onSuccess: (_res, scanId) => {
      qc.invalidateQueries({ queryKey: ['ai-business-cards'] });
      qc.invalidateQueries({ queryKey: ['ai-business-card', scanId] });
    },
  });
}

// =========================================================================
// Phase 8: AI Provider Settings & Usage Telemetry
// =========================================================================

export type AiProviderKey = 'gemini' | 'openai' | 'anthropic';

export interface AiProviderConfigItem {
  provider: AiProviderKey;
  model: string;
  has_api_key: boolean;
  api_key_masked: string | null;
  pricing: {
    input_per_1m_usd: number | null;
    output_per_1m_usd: number | null;
  };
}

export interface AiSettingsRecord {
  enabled: boolean;
  features: {
    document_analyzer: boolean;
    card_scanner: boolean;
  };
  active_provider: AiProviderKey;
  is_configured: boolean;
  execution_mode: 'sync' | 'queue';
  timeout_seconds: number;
  max_retries: number;
  limits: {
    daily_requests: number;
    monthly_requests: number;
  };
  providers: Record<AiProviderKey, AiProviderConfigItem>;
}

export interface AiSettingsUpdatePayload {
  enabled?: boolean;
  features?: {
    document_analyzer?: boolean;
    card_scanner?: boolean;
  };
  active_provider?: AiProviderKey;
  execution_mode?: 'sync' | 'queue';
  timeout_seconds?: number;
  max_retries?: number;
  limits?: {
    daily_requests?: number;
    monthly_requests?: number;
  };
  providers?: Partial<
    Record<
      AiProviderKey,
      {
        model?: string | null;
        api_key?: string | null;
        clear_api_key?: boolean;
        pricing?: {
          input_per_1m_usd?: number | null;
          output_per_1m_usd?: number | null;
        };
      }
    >
  >;
}

export interface AiUsageSummary {
  period: string;
  today_requests: number;
  month_requests: number;
  success_requests: number;
  failed_requests: number;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  estimated_cost_usd: string | null;
  avg_latency_ms: number;
  recent_logs: Array<{
    id: string;
    feature: string;
    provider: string;
    model: string | null;
    total_tokens: number;
    estimated_cost_usd: string | null;
    latency_ms: number;
    status: string;
    error_code: string | null;
    created_at: string;
    user?: { id: string; name: string } | null;
  }>;
}

export function useAiSettingsQuery(enabled = true) {
  return useQuery({
    queryKey: ['ai-settings'],
    queryFn: () => apiRequest<{ data: AiSettingsRecord }>('/ai/settings'),
    enabled,
  });
}

export function useUpdateAiSettingsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: AiSettingsUpdatePayload) =>
      apiRequest<{ data: AiSettingsRecord }>('/ai/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ai-settings'] });
    },
  });
}

export function useTestAiConnectionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (provider?: AiProviderKey) =>
      apiRequest<{
        data: {
          ok: boolean;
          provider: string;
          model: string;
          latency_ms: number;
          input_tokens: number;
          output_tokens: number;
          total_tokens: number;
        };
      }>('/ai/settings/test', {
        method: 'POST',
        body: JSON.stringify(provider ? { provider } : {}),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ai-usage'] });
    },
  });
}

export function useAiUsageQuery(limit = 15) {
  return useQuery({
    queryKey: ['ai-usage', limit],
    queryFn: () => apiRequest<{ data: AiUsageSummary }>(`/ai/usage?limit=${limit}`),
  });
}
