import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface ReceiptAllocationRecord {
  id: string;
  receipt_id: string;
  invoice_id: string;
  allocated_amount: string;
  invoice?: { id: string; invoice_no: string | null; grand_total: string };
}

export interface ReceiptRecord {
  id: string;
  receipt_no: string;
  receipt_date: string;
  party_type: string;
  party_id: string;
  party_name?: string | null;
  party_code?: string | null;
  party_archived?: boolean;
  party_missing?: boolean;
  booking_id: string | null;
  amount: string;
  unallocated_amount: string;
  mode: string;
  gateway_ref: string | null;
  is_advance: boolean;
  status: string;
  allocations: ReceiptAllocationRecord[];
  booking?: { id: string; booking_no: string; total?: string; advance_received?: string; balance?: string } | null;
}

export interface PaymentAllocationRecord {
  id: string;
  payment_id: string;
  purchase_invoice_id: string;
  allocated_amount: string;
  purchase_invoice?: { id: string; supplier_invoice_no: string; grand_total: string };
}

export interface PaymentRecord {
  id: string;
  payment_no: string;
  payment_date: string;
  vendor_id: string;
  amount: string;
  unallocated_amount: string;
  mode: string;
  reference: string | null;
  is_approved_advance: boolean;
  status: string;
  vendor?: { id: string; name: string; vendor_code: string };
  allocations?: PaymentAllocationRecord[];
}

export interface CreditDebitNoteRecord {
  id: string;
  note_no: string;
  note_type: string;
  note_date: string;
  party_type: string;
  party_id: string;
  party_name?: string | null;
  party_code?: string | null;
  original_invoice_id: string | null;
  original_purchase_invoice_id: string | null;
  reason: string;
  taxable_value: string;
  tax_amount: string;
  total: string;
  status: string;
  original_invoice?: { id: string; invoice_no: string | null } | null;
  original_purchase_invoice?: { id: string; supplier_invoice_no: string } | null;
}

export interface RefundRecord {
  id: string;
  booking_id: string;
  party_type: string;
  party_id: string;
  party_name?: string | null;
  party_code?: string | null;
  amount: string;
  reason: string;
  mode: string;
  status: string;
  requested_by: string;
  approved_by: string | null;
  booking?: { id: string; booking_no: string } | null;
}

export interface BankAccountRecord {
  id: string;
  account_id?: string | null;
  bank_name: string;
  account_name: string;
  masked_account_number: string;
  ifsc: string;
  opening_balance: string;
  status: string;
}

export interface BankMatchRecord {
  id: string;
  bank_transaction_id: string;
  journal_line_id: string;
  matched_amount: string;
  journal_line?: {
    id: string;
    debit: string;
    credit: string;
    account?: { id: string; account_code: string; name: string } | null;
    journal_entry?: { id: string; voucher_no: string | null; voucher_date: string } | null;
  } | null;
}

export interface BankTransactionRecord {
  id: string;
  bank_account_id: string;
  txn_date: string;
  narration: string;
  amount: string;
  matched_total?: string;
  remaining_amount?: string;
  direction: string;
  bank_ref: string | null;
  match_status: string;
  bank_account?: { id: string; bank_name: string; account_number_last4: string };
  matches?: BankMatchRecord[];
}

export interface AgeingRow {
  id?: string;
  invoice_id?: string;
  purchase_invoice_id?: string;
  invoice_no?: string | null;
  supplier_invoice_no?: string;
  invoice_date: string;
  due_date?: string;
  party_name?: string;
  vendor_name?: string;
  grand_total: string;
  open_balance: string;
  days_overdue: number;
  bucket: string;
}

export function useReceiptsQuery(page = 1) {
  return useQuery({
    queryKey: ['receipts', page],
    queryFn: () => apiRequest<PaginatedResponse<ReceiptRecord>>(`/receipts?page=${page}&page_size=25`),
  });
}

export function useCreateReceiptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      receipt_date: string;
      party_type: 'customer' | 'agent';
      party_id: string;
      booking_id?: string | null;
      amount: string;
      mode: string;
      bank_account_id?: string | null;
      gateway_ref?: string | null;
      is_advance?: boolean;
      allocations?: Array<{ invoice_id: string; amount: string }>;
    }) =>
      apiRequest<{ data: ReceiptRecord }>('/receipts', {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['receipts'] });
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['receivables-ageing'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['bank-book'] });
      qc.invalidateQueries({ queryKey: ['cash-book'] });
    },
  });
}

export function useAllocateReceiptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      receiptId,
      allocations,
    }: {
      receiptId: string;
      allocations: Array<{ invoice_id: string; amount: string }>;
    }) =>
      apiRequest<{ data: ReceiptRecord }>(`/receipts/${receiptId}/allocate`, {
        method: 'POST',
        body: JSON.stringify({ allocations }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['receipts'] });
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['receivables-ageing'] });
    },
  });
}

export function useUnallocateReceiptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ receiptId, allocationId }: { receiptId: string; allocationId: string }) =>
      apiRequest<{ data: ReceiptRecord }>(`/receipts/${receiptId}/unallocate`, {
        method: 'POST',
        body: JSON.stringify({ allocation_id: allocationId }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['receipts'] });
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: ['receivables-ageing'] });
    },
  });
}

export function usePaymentsQuery(page = 1) {
  return useQuery({
    queryKey: ['payments', page],
    queryFn: () => apiRequest<PaginatedResponse<PaymentRecord>>(`/payments?page=${page}&page_size=25`),
  });
}

export function useCreatePaymentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      payment_date: string;
      vendor_id: string;
      amount: string;
      mode: string;
      bank_account_id?: string | null;
      reference?: string | null;
      is_approved_advance?: boolean;
      allocations?: Array<{ purchase_invoice_id: string; amount: string }>;
    }) =>
      apiRequest<{ data: PaymentRecord }>('/payments', {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      qc.invalidateQueries({ queryKey: ['purchase-invoices'] });
      qc.invalidateQueries({ queryKey: ['payables-ageing'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['bank-book'] });
      qc.invalidateQueries({ queryKey: ['cash-book'] });
    },
  });
}

export function useAllocatePaymentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      paymentId,
      allocations,
    }: {
      paymentId: string;
      allocations: Array<{ purchase_invoice_id: string; amount: string }>;
    }) =>
      apiRequest<{ data: PaymentRecord }>(`/payments/${paymentId}/allocate`, {
        method: 'POST',
        body: JSON.stringify({ allocations }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
      qc.invalidateQueries({ queryKey: ['purchase-invoices'] });
      qc.invalidateQueries({ queryKey: ['payables-ageing'] });
    },
  });
}

export function useCreditDebitNotesQuery() {
  return useQuery({
    queryKey: ['credit-debit-notes'],
    queryFn: () => apiRequest<{ data: CreditDebitNoteRecord[] }>('/credit-debit-notes'),
  });
}

export function useCreateCreditNoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      original_invoice_id: string;
      note_date: string;
      taxable_value: string;
      reason: string;
    }) =>
      apiRequest<{ data: CreditDebitNoteRecord }>('/credit-notes', {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['credit-debit-notes'] });
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['receivables-ageing'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
    },
  });
}

export function useCreateDebitNoteMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      original_purchase_invoice_id: string;
      note_date: string;
      taxable_value: string;
      reason: string;
    }) =>
      apiRequest<{ data: CreditDebitNoteRecord }>('/debit-notes', {
        method: 'POST',
        headers: { 'Idempotency-Key': crypto.randomUUID() },
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['credit-debit-notes'] });
      qc.invalidateQueries({ queryKey: ['purchase-invoices'] });
      qc.invalidateQueries({ queryKey: ['payables-ageing'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
    },
  });
}

export function useRefundsQuery() {
  return useQuery({
    queryKey: ['refunds'],
    queryFn: () => apiRequest<{ data: RefundRecord[] }>('/refunds'),
  });
}

export function useCreateRefundMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      booking_id: string;
      amount: string;
      reason: string;
      mode?: 'bank_transfer' | 'upi' | 'cheque';
      bank_account_id?: string | null;
    }) =>
      apiRequest<{ data: RefundRecord }>('/refunds', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['refunds'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useApproveRefundMutation(action: 'approve' | 'reject') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ data: RefundRecord }>(`/refunds/${id}/${action}`, { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['refunds'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
    },
  });
}

export function useBankAccountsQuery() {
  return useQuery({
    queryKey: ['bank-accounts'],
    queryFn: () => apiRequest<{ data: BankAccountRecord[] }>('/bank-accounts'),
  });
}

export function useCreateBankAccountMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      bank_name: string;
      account_name: string;
      account_number: string;
      ifsc: string;
      opening_balance: string;
    }) => apiRequest<{ data: BankAccountRecord }>('/bank-accounts', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bank-accounts'] }),
  });
}

export function useBankTransactionsQuery() {
  return useQuery({
    queryKey: ['bank-transactions'],
    queryFn: () => apiRequest<{ data: BankTransactionRecord[] }>('/bank-transactions'),
  });
}

export function useImportBankTransactionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { bank_account_id: string; csv: string }) =>
      apiRequest<{ data: BankTransactionRecord[] }>('/bank-transactions/import', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bank-transactions'] }),
  });
}

export function useMatchBankTransactionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { bank_transaction_id: string; journal_line_id: string; matched_amount: string }) =>
      apiRequest('/bank-matches', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bank-transactions'] }),
  });
}

export function useUnmatchBankTransactionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (matchId: string) => apiRequest(`/bank-matches/${matchId}/unmatch`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bank-transactions'] }),
  });
}

export function useReceivablesAgeingQuery() {
  return useQuery({
    queryKey: ['receivables-ageing'],
    queryFn: () => apiRequest<{ data: AgeingRow[] }>('/reports/receivables-ageing'),
  });
}

export function usePayablesAgeingQuery() {
  return useQuery({
    queryKey: ['payables-ageing'],
    queryFn: () => apiRequest<{ data: AgeingRow[] }>('/reports/payables-ageing'),
  });
}

export function useDeleteReceiptMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/receipts/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['receipts'] });
    },
  });
}

export function useDeletePaymentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/payments/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] });
    },
  });
}
