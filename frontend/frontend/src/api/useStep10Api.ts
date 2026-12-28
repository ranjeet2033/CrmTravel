import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, PaginatedResponse } from './justToursClient';

export interface AccountRecord {
  id: string;
  account_code: string;
  name: string;
  parent_id: string | null;
  account_type: string;
  normal_balance: string;
  is_control: boolean;
  is_provisional: boolean;
  approval_status: string;
  is_active: boolean;
}

export interface AccountingPeriodRecord {
  id: string;
  name: string;
  period_start: string;
  period_end: string;
  is_locked: boolean;
}

export interface FinancialYearRecord {
  id: string;
  code: string;
  start_date: string;
  end_date: string;
  status: string;
  periods: AccountingPeriodRecord[];
}

export interface JournalLineRecord {
  id?: string;
  account_id: string;
  debit: string;
  credit: string;
  account?: { id: string; account_code: string; name: string };
}

export interface JournalEntryRecord {
  id: string;
  voucher_no: string | null;
  voucher_type: string;
  voucher_date: string;
  narration: string;
  status: string;
  reversal_of: string | null;
  lines: JournalLineRecord[];
  creator?: { id: string; name: string };
  poster?: { id: string; name: string } | null;
}

export interface LedgerRow {
  id: string;
  voucher_no: string;
  voucher_date: string;
  narration: string;
  account_code: string;
  account_name: string;
  party_type?: string | null;
  party_name?: string | null;
  debit: string;
  credit: string;
}

export interface TrialBalanceRow {
  id?: string;
  account_id: string;
  account_code: string;
  account_name: string;
  account_type: string;
  debit: string;
  credit: string;
}

export function useAccountsQuery() {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: () => apiRequest<{ data: AccountRecord[] }>('/accounts'),
  });
}

export function useCreateAccountMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      account_code: string;
      name: string;
      parent_id?: string | null;
      account_type: 'asset' | 'liability' | 'equity' | 'income' | 'expense';
      normal_balance: 'debit' | 'credit';
    }) =>
      apiRequest<{ data: AccountRecord }>('/accounts', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['accounts'] }),
  });
}

export function useFinancialYearsQuery() {
  return useQuery({
    queryKey: ['financial-years'],
    queryFn: () => apiRequest<{ data: FinancialYearRecord[] }>('/financial-years'),
  });
}

export function useCloseFinancialYearMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: FinancialYearRecord }>(`/financial-years/${id}/close`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['financial-years'] }),
  });
}

export function useTogglePeriodLockMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, lock }: { id: string; lock: boolean }) =>
      apiRequest(`/accounting-periods/${id}/${lock ? 'lock' : 'unlock'}`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['financial-years'] }),
  });
}

export function useJournalEntriesQuery(page = 1) {
  return useQuery({
    queryKey: ['journal-entries', page],
    queryFn: () => apiRequest<PaginatedResponse<JournalEntryRecord>>(`/journal-entries?page=${page}`),
  });
}

export function useCreateJournalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: JournalEntryRecord }>('/journal-entries', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `je-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['journal-entries'] }),
  });
}

export function usePostJournalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/journal-entries/${id}/post`, {
        method: 'POST',
        idempotencyKey: `je-post-${id}`,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journal-entries'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['cash-book'] });
      qc.invalidateQueries({ queryKey: ['bank-book'] });
    },
  });
}

export function useReverseJournalMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiRequest(`/journal-entries/${id}/reverse`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
        idempotencyKey: `je-rev-${id}`,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['journal-entries'] });
      qc.invalidateQueries({ queryKey: ['trial-balance'] });
      qc.invalidateQueries({ queryKey: ['ledger'] });
      qc.invalidateQueries({ queryKey: ['cash-book'] });
      qc.invalidateQueries({ queryKey: ['bank-book'] });
    },
  });
}

export function useLedgerQuery(accountId?: string) {
  return useQuery({
    queryKey: ['ledger', accountId],
    queryFn: () => apiRequest<{ data: LedgerRow[] }>(`/reports/ledger${accountId ? `?account_id=${accountId}` : ''}`),
  });
}

export function useTrialBalanceQuery() {
  return useQuery({
    queryKey: ['trial-balance'],
    queryFn: () =>
      apiRequest<{
        data: { rows: TrialBalanceRow[]; total_debit: string; total_credit: string; is_balanced: boolean };
      }>('/reports/trial-balance'),
  });
}

export function useCashBookQuery() {
  return useQuery({
    queryKey: ['cash-book'],
    queryFn: () => apiRequest<{ data: LedgerRow[] }>('/reports/cash-book'),
  });
}

export function useBankBookQuery() {
  return useQuery({
    queryKey: ['bank-book'],
    queryFn: () => apiRequest<{ data: LedgerRow[] }>('/reports/bank-book'),
  });
}
