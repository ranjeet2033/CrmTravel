import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface TaxCodeRecord {
  id: string;
  code: string;
  sac: string;
  rate: string;
  component_rule: string;
  supply_category: string;
  effective_from: string;
  effective_to: string | null;
  ca_approved: boolean;
  is_active: boolean;
}

export interface InvoiceItemRecord {
  id: string;
  description: string;
  sac: string;
  qty: string;
  rate: string;
  taxable_value: string;
  tax_code_id: string;
  cgst: string;
  sgst: string;
  igst: string;
  cess: string;
  total: string;
}

export interface SalesInvoiceRecord {
  id: string;
  invoice_no: string | null;
  invoice_type: string;
  invoice_date: string;
  due_date: string | null;
  customer_id: string | null;
  agent_id: string | null;
  booking_id: string | null;
  place_of_supply: string;
  taxable_total: string;
  tax_total: string;
  grand_total: string;
  status: string;
  journal_entry_id: string | null;
  posted_at: string | null;
  allocated_total?: string;
  open_balance?: string;
  customer?: { id: string; name: string } | null;
  agent?: { id: string; trading_name: string } | null;
  booking?: { id: string; booking_no: string; total?: string; tax?: string; selling_value?: string } | null;
  items: InvoiceItemRecord[];
}

export interface BookingInvoicePrefillItem {
  description: string;
  qty: string;
  rate: string;
  tax_code_id: string;
  tax_inclusive: boolean;
  implied_rate: string | null;
  source_tax_amount: string | null;
  resolution: 'exact_tax_code' | 'matched_rate' | 'zero_tax' | 'ambiguous' | 'unresolved';
  resolution_note: string;
  candidate_tax_code_ids: string[];
}

export interface BookingInvoicePrefillData {
  booking_id: string;
  booking_no: string;
  booking_type: string;
  customer_id: string | null;
  agent_id: string | null;
  party_name: string | null;
  company_state_code: string;
  place_of_supply: string;
  tax_treatment: 'intra_state' | 'inter_state';
  booking_selling_value: string;
  booking_discount: string;
  booking_tax: string;
  booking_total: string;
  existing_invoiced_total: string;
  existing_draft_total: string;
  remaining_to_invoice: string;
  unresolved_line_count: number;
  warnings: string[];
  items: BookingInvoicePrefillItem[];
}

export interface PurchaseInvoiceItemRecord {
  id: string;
  description: string;
  taxable_value: string;
  tax_code_id: string;
  cgst: string;
  sgst: string;
  igst: string;
  total: string;
}

export interface PurchaseInvoiceRecord {
  id: string;
  vendor_id: string;
  supplier_invoice_no: string;
  invoice_date: string;
  taxable_total: string;
  tax_total: string;
  grand_total: string;
  itc_status: string;
  status: string;
  journal_entry_id: string | null;
  vendor?: { id: string; name: string; gstin: string | null } | null;
  items: PurchaseInvoiceItemRecord[];
}

export interface TaxTransactionRecord {
  id: string;
  source_type: string;
  source_id: string;
  tax_code_id: string;
  taxable_value: string;
  cgst: string;
  sgst: string;
  igst: string;
  cess: string;
  itc_eligible: boolean;
  reversal_amount: string;
  created_at: string;
  tax_code?: { id: string; code: string; sac: string; rate: string } | null;
}

export interface GstRegisterResponse {
  transactions: TaxTransactionRecord[];
  output_tax_total: string;
  eligible_itc_total: string;
  net_gst_payable: string;
}

export function useTaxCodesQuery() {
  return useQuery({
    queryKey: ['tax-codes'],
    queryFn: () => apiRequest<{ data: TaxCodeRecord[] }>('/tax-codes'),
  });
}

export function useCreateTaxCodeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      code: string;
      sac: string;
      rate: string;
      supply_category: string;
      effective_from: string;
      effective_to?: string | null;
      ca_approved?: boolean;
    }) => apiRequest<{ data: TaxCodeRecord }>('/tax-codes', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tax-codes'] }),
  });
}

export function useUpdateTaxCodeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { ca_approved?: boolean; effective_to?: string | null; is_active?: boolean } }) =>
      apiRequest<{ data: TaxCodeRecord }>(`/tax-codes/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tax-codes'] }),
  });
}

export function useInvoicesQuery(page = 1) {
  return useQuery({
    queryKey: ['invoices', page],
    queryFn: () => apiRequest<PaginatedResponse<SalesInvoiceRecord>>(`/invoices?page=${page}&page_size=25`),
  });
}

export function useCreateInvoiceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      invoice_type?: 'tax_invoice' | 'bill_of_supply' | 'non_gst' | 'credit_note';
      invoice_date: string;
      due_date?: string;
      customer_id?: string | null;
      agent_id?: string | null;
      booking_id?: string | null;
      place_of_supply: string;
      allow_booking_variance?: boolean;
      variance_reason?: string;
      items: Array<{ description: string; qty: string; rate: string; tax_code_id?: string; tax_inclusive?: boolean }>;
    }) =>
      apiRequest<{ data: SalesInvoiceRecord }>('/invoices', {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invoices'] }),
  });
}

export function useValidateInvoiceMutation() {
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: { valid: boolean; errors: string[] } }>(`/invoices/${id}/validate`, { method: 'POST' }),
  });
}

export function usePostInvoiceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (arg: string | { id: string; allow_booking_variance?: boolean; variance_reason?: string }) => {
      const id = typeof arg === 'string' ? arg : arg.id;
      const body = typeof arg === 'string' ? undefined : JSON.stringify({ allow_booking_variance: arg.allow_booking_variance, variance_reason: arg.variance_reason });
      return apiRequest<{ data: SalesInvoiceRecord }>(`/invoices/${id}/post`, {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        ...(body ? { body } : {}),
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['gst-register'] });
      qc.invalidateQueries({ queryKey: ['gstr1-working'] });
      qc.invalidateQueries({ queryKey: ['journal-entries'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['receivables-ageing'] });
    },
  });
}

export function usePurchaseInvoicesQuery() {
  return useQuery({
    queryKey: ['purchase-invoices'],
    queryFn: () => apiRequest<{ data: PurchaseInvoiceRecord[] }>('/purchase-invoices'),
  });
}

export function useCreatePurchaseInvoiceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      vendor_id: string;
      supplier_invoice_no: string;
      invoice_date: string;
      place_of_supply?: string;
      is_non_gst?: boolean;
      items: Array<{ description: string; taxable_value: string; tax_code_id?: string }>;
    }) =>
      apiRequest<{ data: PurchaseInvoiceRecord }>('/purchase-invoices', {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['purchase-invoices'] }),
  });
}

export function useItcReviewMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, itc_status }: { id: string; itc_status: 'eligible' | 'ineligible' }) =>
      apiRequest<{ data: PurchaseInvoiceRecord }>(`/purchase-invoices/${id}/itc-review`, {
        method: 'POST',
        body: JSON.stringify({ itc_status }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['purchase-invoices'] }),
  });
}

export function usePostPurchaseInvoiceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: PurchaseInvoiceRecord }>(`/purchase-invoices/${id}/post`, {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['purchase-invoices'] });
      qc.invalidateQueries({ queryKey: ['gst-register'] });
      qc.invalidateQueries({ queryKey: ['gstr1-working'] });
      qc.invalidateQueries({ queryKey: ['journal-entries'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
    },
  });
}

export function useGstRegisterQuery() {
  return useQuery({
    queryKey: ['gst-register'],
    queryFn: () => apiRequest<{ data: GstRegisterResponse }>('/reports/gst-register'),
  });
}

export function useGstr1WorkingQuery() {
  return useQuery({
    queryKey: ['gstr1-working'],
    queryFn: () => apiRequest<{ data: TaxTransactionRecord[] }>('/reports/gstr1-working'),
  });
}

export function useDeleteInvoiceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/invoices/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

export function useDeletePurchaseInvoiceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/purchase-invoices/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['purchase-invoices'] });
    },
  });
}
