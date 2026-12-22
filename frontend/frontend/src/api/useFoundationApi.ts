import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  apiRequest,
  ApprovalLimitRecord,
  AuditLogRecord,
  CompanyProfile,
  LoginResult,
  NumberSequenceRecord,
  PaginatedResponse,
  PermissionMatrixResponse,
  RoleRecord,
  SystemHealthData,
  UserRecord,
} from './justToursClient';
import { AuthUser } from '../store/authStore';

function buildQuery(params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== '') sp.set(k, String(v));
  });
  const s = sp.toString();
  return s ? `?${s}` : '';
}

// Auth
export function useLoginMutation() {
  return useMutation({
    mutationFn: (payload: { identifier: string; password: string }) =>
      apiRequest<{ data: LoginResult }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

export function useVerifyOtpMutation() {
  return useMutation({
    mutationFn: (payload: { challenge_id: string; code: string }) =>
      apiRequest<{ data: Extract<LoginResult, { requires_otp: false }> }>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (payload: { identifier: string }) =>
      apiRequest<{ data: { message: string; dev_reset_token?: string } }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (payload: { token: string; password: string; password_confirmation: string }) =>
      apiRequest<{ data: { message: string } }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

export function useLogoutMutation() {
  return useMutation({
    mutationFn: () => apiRequest('/auth/logout', { method: 'POST' }),
  });
}

export function useMeQuery(enabled = true) {
  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => apiRequest<{ data: AuthUser }>('/auth/me'),
    enabled,
  });
}

// Users (SCR-141)
export function useUsersQuery(params: { search?: string; status?: string; role_id?: string; page?: number; page_size?: number; sort_by?: string; sort_dir?: string }, enabled = true) {
  return useQuery({
    queryKey: ['users', params],
    queryFn: () => apiRequest<PaginatedResponse<UserRecord>>(`/users${buildQuery(params)}`),
    enabled,
  });
}

export function useCreateUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) =>
      apiRequest<{ data: UserRecord }>('/users', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `user-create-${crypto.randomUUID()}`,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

export function useUpdateUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      apiRequest<{ data: UserRecord }>(`/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

export function useDeactivateUserMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ data: UserRecord }>(`/users/${id}/deactivate`, { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

export function useAdminResetUserPasswordMutation() {
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      apiRequest(`/users/${id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ password }),
      }),
  });
}

export function useRevokeUserSessionsMutation() {
  return useMutation({
    mutationFn: (id: string) => apiRequest<{ data: { revoked_count: number } }>(`/users/${id}/revoke-sessions`, { method: 'POST' }),
  });
}

// Roles & Permissions (SCR-142, SCR-143)
export function useRolesQuery() {
  return useQuery({
    queryKey: ['roles'],
    queryFn: () => apiRequest<{ data: RoleRecord[] }>('/roles'),
  });
}

export function useRoleDetailQuery(roleId: string | null) {
  return useQuery({
    queryKey: ['roles', roleId],
    queryFn: () => apiRequest<{ data: RoleRecord }>(`/roles/${roleId}`),
    enabled: Boolean(roleId),
  });
}

export function useCreateRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; description?: string }) =>
      apiRequest<{ data: RoleRecord }>('/roles', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `role-create-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles'] }),
  });
}

export function useUpdateRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name, description }: { id: string; name: string; description?: string | null }) =>
      apiRequest<{ data: RoleRecord }>(`/roles/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, description }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      qc.invalidateQueries({ queryKey: ['roles', vars.id] });
    },
  });
}

export function useDeleteRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/roles/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['roles'] }),
  });
}

export function usePermissionsMatrixQuery() {
  return useQuery({
    queryKey: ['permissions'],
    queryFn: () => apiRequest<{ data: PermissionMatrixResponse }>('/permissions'),
  });
}

export function useSyncRolePermissionsMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, permissionIds }: { roleId: string; permissionIds: string[] }) =>
      apiRequest(`/roles/${roleId}/permissions`, {
        method: 'PUT',
        body: JSON.stringify({ permission_ids: permissionIds }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['roles'] });
      qc.invalidateQueries({ queryKey: ['roles', vars.roleId] });
      qc.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

// Company Profile (SCR-140)
export function useCompanyQuery(enabled = true) {
  return useQuery({
    queryKey: ['company'],
    queryFn: () => apiRequest<{ data: CompanyProfile }>('/company'),
    enabled,
  });
}

export function useUpdateCompanyMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Partial<CompanyProfile>) =>
      apiRequest<{ data: CompanyProfile }>('/company', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['company'] }),
  });
}

// Numbering (SCR-144)
export function useNumberingQuery() {
  return useQuery({
    queryKey: ['numbering'],
    queryFn: () => apiRequest<{ data: NumberSequenceRecord[] }>('/numbering'),
  });
}

export function useCreateNumberingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Omit<NumberSequenceRecord, 'id'>) =>
      apiRequest<{ data: NumberSequenceRecord }>('/numbering', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `num-create-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['numbering'] }),
  });
}

export function useUpdateNumberingMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Omit<NumberSequenceRecord, 'id'> }) =>
      apiRequest<{ data: NumberSequenceRecord }>(`/numbering/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['numbering'] }),
  });
}

// Approval Limits
export function useApprovalLimitsQuery() {
  return useQuery({
    queryKey: ['approval-limits'],
    queryFn: () => apiRequest<{ data: ApprovalLimitRecord[] }>('/approval-limits'),
  });
}

export function useCreateApprovalLimitMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: any) =>
      apiRequest<{ data: ApprovalLimitRecord }>('/approval-limits', {
        method: 'POST',
        body: JSON.stringify(payload),
        idempotencyKey: `limit-create-${crypto.randomUUID()}`,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-limits'] }),
  });
}

export function useUpdateApprovalLimitMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) =>
      apiRequest<{ data: ApprovalLimitRecord }>(`/approval-limits/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-limits'] }),
  });
}

export function useDeleteApprovalLimitMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/approval-limits/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['approval-limits'] }),
  });
}

// Audit Logs (SCR-148)
export function useAuditLogsQuery(params: { action?: string; entity_type?: string; search?: string; from?: string; to?: string; page?: number; page_size?: number }) {
  return useQuery({
    queryKey: ['audit-logs', params],
    queryFn: () => apiRequest<PaginatedResponse<AuditLogRecord>>(`/audit-logs${buildQuery(params)}`),
  });
}

// System Health (SCR-149)
export function useSystemHealthQuery() {
  return useQuery({
    queryKey: ['system-health'],
    queryFn: () => apiRequest<{ data: SystemHealthData }>('/system/health'),
    refetchInterval: 30000,
  });
}

// File Upload
export function useUploadFileMutation() {
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append('file', file);
      return apiRequest<{ data: { id: string; file_name: string; download_url: string } }>('/files', {
        method: 'POST',
        body: fd,
      });
    },
  });
}
