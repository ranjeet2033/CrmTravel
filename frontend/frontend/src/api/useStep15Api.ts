import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface EmployeeRecord {
  id: string;
  user_id: string;
  employee_code: string;
  name: string;
  mobile: string;
  email: string;
  department: string | null;
  designation: string | null;
  team: string | null;
  joining_date: string | null;
  crm_role: string | null;
  restricted_personal_notes?: string | null;
  status: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  attendance_date: string;
  status: string;
  remarks: string | null;
  employee?: { id: string; employee_code: string; name: string };
}

export interface LeaveTypeRecord {
  id: string;
  code: string;
  name: string;
  annual_quota: number;
}

export interface LeaveRequestRecord {
  id: string;
  employee_id: string;
  leave_type_id: string;
  from_date: string;
  to_date: string;
  days_count: string;
  reason: string;
  status: string;
  employee?: { id: string; employee_code: string; name: string };
  leave_type?: { id: string; code: string; name: string };
}

export interface SalesTargetRecord {
  id: string;
  employee_id: string;
  period: string;
  target_type: string;
  target_value: string;
  achieved_value: string;
  employee?: { id: string; employee_code: string; name: string };
}

export interface EmployeePerformanceData {
  employee: { id: string; employee_code: string; name: string; crm_role: string | null };
  attribution_rule: string;
  snapshot: {
    period: string;
    leads_assigned: number;
    leads_converted: number;
    bookings_count: number;
    attributed_revenue: string;
  };
  targets: SalesTargetRecord[];
}

export function useEmployeesQuery() {
  return useQuery({
    queryKey: ['employees'],
    queryFn: () => apiRequest<{ data: EmployeeRecord[] }>('/employees'),
  });
}

export function useCreateEmployeeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      employee_code: string;
      name: string;
      email: string;
      mobile: string;
      department?: string;
      designation?: string;
      team?: string;
      crm_role: string;
      restricted_personal_notes?: string;
    }) => apiRequest<{ data: EmployeeRecord }>('/employees', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });
}

export function useAssignEmployeeRoleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, crm_role }: { id: string; crm_role: string }) =>
      apiRequest(`/employees/${id}/assign-role`, { method: 'POST', body: JSON.stringify({ crm_role }) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });
}

export function useUpdateEmployeeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: {
      id: string;
      name?: string;
      department?: string | null;
      designation?: string | null;
      team?: string | null;
      restricted_personal_notes?: string | null;
    }) => apiRequest<{ data: EmployeeRecord }>(`/employees/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });
}

export function useDeactivateEmployeeMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/employees/${id}/deactivate`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });
}

export function useAttendanceQuery() {
  return useQuery({
    queryKey: ['attendance'],
    queryFn: () => apiRequest<{ data: AttendanceRecord[] }>('/attendance'),
  });
}

export function useMarkAttendanceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { employee_id: string; attendance_date: string; status: string; remarks?: string }) =>
      apiRequest('/attendance', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance'] }),
  });
}

export function useLeaveTypesQuery() {
  return useQuery({
    queryKey: ['leave-types'],
    queryFn: () => apiRequest<{ data: LeaveTypeRecord[] }>('/leave-types'),
  });
}

export function useLeaveRequestsQuery() {
  return useQuery({
    queryKey: ['leave-requests'],
    queryFn: () => apiRequest<{ data: LeaveRequestRecord[] }>('/leave-requests'),
  });
}

export function useCreateLeaveRequestMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { employee_id: string; leave_type_id: string; from_date: string; to_date: string; reason: string }) =>
      apiRequest('/leave-requests', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leave-requests'] }),
  });
}

export function useLeaveActionMutation(action: 'approve' | 'reject') {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/leave-requests/${id}/${action}`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['leave-requests'] }),
  });
}

export function useSalesTargetsQuery() {
  return useQuery({
    queryKey: ['sales-targets'],
    queryFn: () => apiRequest<{ data: SalesTargetRecord[] }>('/sales-targets'),
  });
}

export function useCreateSalesTargetMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { employee_id: string; period: string; target_type: string; target_value: string }) =>
      apiRequest('/sales-targets', { method: 'POST', body: JSON.stringify(payload) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sales-targets'] });
      qc.invalidateQueries({ queryKey: ['employee-performance'] });
    },
  });
}

export function useEmployeePerformanceQuery(employeeId: string | null) {
  return useQuery({
    queryKey: ['employee-performance', employeeId],
    queryFn: () => apiRequest<{ data: EmployeePerformanceData }>(`/employees/${employeeId}/performance`),
    enabled: Boolean(employeeId),
  });
}
