import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface SubscriptionPlanRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_monthly: string | number;
  price_yearly: string | number;
  trial_days: number;
  max_users: number;
  max_leads_per_month: number;
  modules: string[] | null;
  is_active: boolean;
  sort_order: number;
}

export interface SaasGatewayConfig {
  razorpay: {
    enabled: boolean;
    mode: 'test' | 'live';
    key_id: string;
    has_key_secret: boolean;
    has_webhook_secret: boolean;
  };
  cashfree: {
    enabled: boolean;
    mode: 'sandbox' | 'production';
    app_id: string;
    has_secret_key: boolean;
  };
}

export interface SaasTenantRecord {
  id: string;
  legal_name: string;
  trade_name: string;
  subscription_status: string;
  trial_ends_at: string | null;
  is_active: boolean;
  current_plan: string;
  plan_id: string | null;
  ends_at: string | null;
  created_at: string;
}

export interface SubscriptionPaymentRecord {
  id: string;
  company_id: string;
  plan_id: string;
  billing_cycle: string;
  gateway: string;
  order_id: string | null;
  payment_id: string | null;
  amount: string | number;
  currency: string;
  status: string;
  paid_at: string | null;
  created_at: string;
  plan?: { id: string; name: string } | null;
  company?: { id: string; legal_name: string; trade_name: string } | null;
}

export interface BillingOverviewData {
  company: {
    id: string;
    name: string;
    subscription_status: string;
    trial_ends_at: string | null;
  };
  subscription: {
    id: string;
    plan_id: string;
    billing_cycle: string;
    status: string;
    starts_at: string | null;
    ends_at: string | null;
    plan?: SubscriptionPlanRecord | null;
  } | null;
  usage: {
    users_count: number;
    max_users: number;
    leads_this_month: number;
    max_leads_per_month: number;
  };
  payments: SubscriptionPaymentRecord[];
  gateways: {
    razorpay_enabled: boolean;
    cashfree_enabled: boolean;
  };
}

export function usePublicPlansQuery() {
  return useQuery({
    queryKey: ['saas', 'public-plans'],
    queryFn: () => apiRequest<{ data: SubscriptionPlanRecord[] }>('/saas/plans'),
  });
}

export function useBillingOverviewQuery() {
  return useQuery({
    queryKey: ['billing', 'overview'],
    queryFn: () => apiRequest<{ data: BillingOverviewData }>('/billing/overview'),
  });
}

export function useCreateCheckoutMutation() {
  return useMutation({
    mutationFn: (payload: { plan_id: string; billing_cycle: 'monthly' | 'yearly'; gateway: 'razorpay' | 'cashfree' }) =>
      apiRequest<{
        data: {
          gateway: 'razorpay' | 'cashfree';
          order_id: string;
          amount: number;
          amount_paise?: number;
          currency: string;
          key_id?: string;
          payment_session_id?: string;
          mode?: string;
          company_name?: string;
          plan_name: string;
        };
      }>('/billing/checkout', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

export function useVerifyRazorpayMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
      apiRequest<{ data: SubscriptionPaymentRecord }>('/billing/verify-razorpay', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['billing', 'overview'] });
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

export function useVerifyCashfreeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { order_id: string; payment_id?: string }) =>
      apiRequest<{ data: SubscriptionPaymentRecord }>('/billing/verify-cashfree', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['billing', 'overview'] });
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

// ==================== SUPER ADMIN ====================

export function useAdminPlansQuery() {
  return useQuery({
    queryKey: ['saas-admin', 'plans'],
    queryFn: () => apiRequest<{ data: SubscriptionPlanRecord[] }>('/saas-admin/plans'),
  });
}

export function useCreatePlanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<SubscriptionPlanRecord>) =>
      apiRequest<{ data: SubscriptionPlanRecord }>('/saas-admin/plans', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['saas-admin', 'plans'] });
      qc.invalidateQueries({ queryKey: ['saas', 'public-plans'] });
    },
  });
}

export function useUpdatePlanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<SubscriptionPlanRecord> }) =>
      apiRequest<{ data: SubscriptionPlanRecord }>(`/saas-admin/plans/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['saas-admin', 'plans'] });
      qc.invalidateQueries({ queryKey: ['saas', 'public-plans'] });
      qc.invalidateQueries({ queryKey: ['billing', 'overview'] });
    },
  });
}

export function useDeletePlanMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ data: { deleted: boolean } }>(`/saas-admin/plans/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saas-admin', 'plans'] }),
  });
}

export function useAdminTenantsQuery() {
  return useQuery({
    queryKey: ['saas-admin', 'tenants'],
    queryFn: () => apiRequest<{ data: SaasTenantRecord[] }>('/saas-admin/tenants'),
  });
}

export function useUpdateTenantMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        subscription_status?: string;
        is_active?: boolean;
        assign_plan_id?: string;
        extend_days?: number;
        grant_mode?: 'trial' | 'active';
      };
    }) =>
      apiRequest<{ data: SaasTenantRecord }>(`/saas-admin/tenants/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saas-admin', 'tenants'] }),
  });
}

export function useAdminGatewaysQuery() {
  return useQuery({
    queryKey: ['saas-admin', 'gateways'],
    queryFn: () => apiRequest<{ data: SaasGatewayConfig }>('/saas-admin/gateways'),
  });
}

export function useUpdateGatewaysMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: SaasGatewayConfig }>('/saas-admin/gateways', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['saas-admin', 'gateways'] }),
  });
}

export function useAdminPaymentsQuery() {
  return useQuery({
    queryKey: ['saas-admin', 'payments'],
    queryFn: () => apiRequest<{ data: SubscriptionPaymentRecord[] }>('/saas-admin/payments'),
  });
}
