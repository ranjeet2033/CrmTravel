import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from './justToursClient';

export interface FleetDashboardData {
  from: string;
  to: string;
  vehicles: {
    total: number;
    active: number;
    available: number;
    on_trip: number;
    maintenance: number;
  };
  drivers: {
    total: number;
    active: number;
    available: number;
    on_duty: number;
    on_leave: number;
  };
  today_trips: {
    total: number;
    pending: number;
    assigned: number;
    started: number;
    completed: number;
  };
  financials: {
    monthly_revenue: string;
    fuel_expenses: string;
    other_expenses: string;
    maintenance_cost: string;
    driver_salary_paid: string;
    operating_profit: string;
    pending_driver_payments: string;
    customer_balances: string;
  };
  alerts: Array<{
    entity_type: string;
    entity_name: string;
    document: string;
    expiry_date: string;
    is_overdue: boolean;
  }>;
}

export interface FleetVehicleRecord {
  id: string;
  vehicle_code: string | null;
  vendor_id: string;
  category: string;
  make_model: string | null;
  registration_no: string;
  capacity: number;
  fuel_type: string;
  ownership_type: string;
  purchase_date: string | null;
  purchase_value: string | null;
  assigned_driver_id: string | null;
  insurance_expiry: string | null;
  fitness_expiry: string | null;
  permit_expiry: string | null;
  puc_expiry: string | null;
  token_tax_expiry: string | null;
  current_odometer: number;
  loan_lender: string | null;
  loan_emi_amount: string;
  monthly_fixed_cost: string;
  monthly_depreciation: string;
  status: string;
  vendor?: { id: string; name: string } | null;
  assigned_driver?: { id: string; name: string; mobile: string } | null;
}

export interface FleetDriverRecord {
  id: string;
  driver_code: string | null;
  vendor_id: string;
  user_id: string | null;
  name: string;
  mobile: string;
  address: string | null;
  emergency_contact: string | null;
  identity_ref_masked: string | null;
  licence_ref_masked: string | null;
  licence_class: string | null;
  licence_expiry: string;
  joining_date: string | null;
  status: string;
  employment_status: string;
  salary_type: string;
  salary_rate: string;
  bank_name: string | null;
  bank_ifsc: string | null;
  bank_account_masked: string | null;
  trips_completed?: number;
  total_km?: number;
  revenue_generated?: string;
  outstanding_advance?: string;
}

export interface FleetTripRecord {
  id: string;
  trip_no: string;
  booking_id: string | null;
  customer_name: string;
  customer_mobile: string | null;
  trip_type: string;
  pickup_location: string;
  drop_location: string;
  scheduled_start: string;
  scheduled_end: string | null;
  vehicle_id: string | null;
  driver_id: string | null;
  agreed_amount: string;
  advance_received: string;
  balance_amount: string;
  status: string;
  start_odometer: number | null;
  end_odometer: number | null;
  total_km: number;
  start_taxi_meter: string | null;
  end_taxi_meter: string | null;
  trip_fuel_cost?: string;
  trip_expense_cost?: string;
  trip_profit?: string;
  revenue_per_km?: string;
  fuel_cost_per_km?: string;
  issue_note?: string | null;
  vehicle?: { id: string; registration_no: string; make_model?: string | null } | null;
  driver?: { id: string; name: string; mobile?: string } | null;
  booking?: { id: string; booking_no: string } | null;
}

export interface FleetMeterLogRecord {
  id: string;
  vehicle_id: string;
  driver_id: string | null;
  trip_id: string | null;
  log_date: string;
  start_odometer: number;
  end_odometer: number;
  distance_km: number;
  start_taxi_meter: string | null;
  end_taxi_meter: string | null;
  anomaly_flag: boolean;
  anomaly_note: string | null;
  vehicle?: { id: string; registration_no: string } | null;
  driver?: { id: string; name: string } | null;
  trip?: { id: string; trip_no: string } | null;
}

export interface FleetFuelLogRecord {
  id: string;
  vehicle_id: string;
  driver_id: string | null;
  fuel_date: string;
  fuel_station: string | null;
  fuel_type: string;
  quantity_litres: string;
  rate_per_unit: string;
  total_amount: string;
  odometer_reading: number;
  is_full_tank: boolean;
  payment_mode: string;
  mileage_kmpl: string | null;
  anomaly_flag: boolean;
  anomaly_note: string | null;
  vehicle?: { id: string; registration_no: string } | null;
  driver?: { id: string; name: string } | null;
}

export interface FleetExpenseRecord {
  id: string;
  vehicle_id: string;
  driver_id: string | null;
  expense_date: string;
  category: string;
  amount: string;
  description: string;
  payment_mode: string;
  payee_name: string | null;
  status: string;
  vehicle?: { id: string; registration_no: string } | null;
  driver?: { id: string; name: string } | null;
}

export interface FleetMaintenanceRecord {
  id: string;
  vehicle_id: string;
  service_date: string;
  odometer_reading: number;
  service_type: string;
  workshop_name: string | null;
  job_details: string;
  parts_cost: string;
  labour_cost: string;
  total_cost: string;
  downtime_days: number;
  next_service_date: string | null;
  next_service_km: number | null;
  status: string;
  vehicle?: { id: string; registration_no: string } | null;
}

export interface FleetDriverSettlementRecord {
  id: string;
  driver_id: string;
  settlement_no: string;
  period: string;
  settlement_date: string;
  base_salary: string;
  trip_commission: string;
  allowances: string;
  expense_reimbursement: string;
  advances_deducted: string;
  cash_collected_deducted: string;
  other_deductions: string;
  net_payable: string;
  payment_mode: string;
  status: string;
  driver?: { id: string; name: string; driver_code: string | null } | null;
}

export interface FleetProfitabilityRow {
  id?: string;
  vehicle_id: string;
  vehicle_code: string;
  registration_no: string;
  make_model: string;
  ownership_type: string;
  total_km: number;
  trip_income: string;
  fuel_cost: string;
  driver_salary: string;
  maintenance_cost: string;
  tolls_parking: string;
  other_expenses: string;
  operating_profit: string;
  fixed_ownership_cost: string;
  net_after_ownership: string;
}

export function useFleetDashboardQuery(from?: string, to?: string) {
  const sp = new URLSearchParams();
  if (from) sp.set('from', from);
  if (to) sp.set('to', to);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return useQuery({
    queryKey: ['fleet-dashboard', from, to],
    queryFn: () => apiRequest<{ data: FleetDashboardData }>(`/fleet/dashboard${qs}`),
  });
}

export function useFleetVehiclesQuery() {
  return useQuery({
    queryKey: ['fleet-vehicles'],
    queryFn: () => apiRequest<{ data: FleetVehicleRecord[] }>('/fleet/vehicles'),
  });
}

export function useCreateFleetVehicleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetVehicleRecord }>('/fleet/vehicles', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-vehicles'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });
}

export function useUpdateFleetVehicleMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: FleetVehicleRecord }>(`/fleet/vehicles/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-vehicles'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
    },
  });
}

export function useFleetDriversQuery() {
  return useQuery({
    queryKey: ['fleet-drivers'],
    queryFn: () => apiRequest<{ data: FleetDriverRecord[] }>('/fleet/drivers'),
  });
}

export function useCreateFleetDriverMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetDriverRecord }>('/fleet/drivers', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-drivers'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['drivers'] });
    },
  });
}

export function useFleetTripsQuery() {
  return useQuery({
    queryKey: ['fleet-trips'],
    queryFn: () => apiRequest<{ data: FleetTripRecord[] }>('/fleet/trips'),
  });
}

export function useCreateFleetTripMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetTripRecord }>('/fleet/trips', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-trips'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
    },
  });
}

export function useUpdateFleetTripMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: FleetTripRecord }>(`/fleet/trips/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-trips'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['fleet-meter-logs'] });
      qc.invalidateQueries({ queryKey: ['fleet-driver-panel'] });
    },
  });
}

export function useFleetMeterLogsQuery() {
  return useQuery({
    queryKey: ['fleet-meter-logs'],
    queryFn: () => apiRequest<{ data: FleetMeterLogRecord[] }>('/fleet/meter-logs'),
  });
}

export function useCreateFleetMeterLogMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetMeterLogRecord }>('/fleet/meter-logs', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-meter-logs'] });
      qc.invalidateQueries({ queryKey: ['fleet-vehicles'] });
    },
  });
}

export function useFleetFuelLogsQuery() {
  return useQuery({
    queryKey: ['fleet-fuel-logs'],
    queryFn: () => apiRequest<{ data: FleetFuelLogRecord[] }>('/fleet/fuel-logs'),
  });
}

export function useCreateFleetFuelLogMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetFuelLogRecord }>('/fleet/fuel-logs', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-fuel-logs'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['fleet-profitability'] });
    },
  });
}

export function useFleetExpensesQuery() {
  return useQuery({
    queryKey: ['fleet-expenses'],
    queryFn: () => apiRequest<{ data: FleetExpenseRecord[] }>('/fleet/expenses'),
  });
}

export function useCreateFleetExpenseMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetExpenseRecord }>('/fleet/expenses', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-expenses'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
    },
  });
}

export function useApproveFleetExpenseMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
      apiRequest<{ data: FleetExpenseRecord }>(`/fleet/expenses/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-expenses'] });
      qc.invalidateQueries({ queryKey: ['fleet-profitability'] });
    },
  });
}

export function useFleetMaintenanceQuery() {
  return useQuery({
    queryKey: ['fleet-maintenance'],
    queryFn: () => apiRequest<{ data: FleetMaintenanceRecord[] }>('/fleet/maintenance'),
  });
}

export function useCreateFleetMaintenanceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetMaintenanceRecord }>('/fleet/maintenance', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-maintenance'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['fleet-profitability'] });
    },
  });
}

export function useFleetDriverSettlementsQuery() {
  return useQuery({
    queryKey: ['fleet-driver-settlements'],
    queryFn: () => apiRequest<{ data: FleetDriverSettlementRecord[] }>('/fleet/driver-settlements'),
  });
}

export function useCreateFleetDriverSettlementMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetDriverSettlementRecord }>('/fleet/driver-settlements', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-driver-settlements'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
    },
  });
}

export function usePayFleetDriverSettlementMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ data: FleetDriverSettlementRecord }>(`/fleet/driver-settlements/${id}/pay`, {
        method: 'POST',
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-driver-settlements'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['fleet-profitability'] });
    },
  });
}

export function useFleetProfitabilityQuery(from?: string, to?: string) {
  const sp = new URLSearchParams();
  if (from) sp.set('from', from);
  if (to) sp.set('to', to);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return useQuery({
    queryKey: ['fleet-profitability', from, to],
    queryFn: () => apiRequest<{ data: { rows: FleetProfitabilityRow[]; totals: Record<string, string> } }>(`/fleet/profitability${qs}`),
  });
}

export interface FleetDriverTransactionRecord {
  id: string;
  driver_id: string;
  trip_id: string | null;
  txn_date: string;
  txn_type: string;
  amount: string;
  payment_mode: string;
  notes: string | null;
}

export function useFleetVehicleLedgerQuery(vehicleId?: string) {
  return useQuery({
    queryKey: ['fleet-vehicle-ledger', vehicleId],
    enabled: Boolean(vehicleId),
    queryFn: () =>
      apiRequest<{
        data: {
          vehicle: FleetVehicleRecord;
          entries: Array<{ date: string; type: string; ref: string; description: string; credit: string; debit: string }>;
          total_credit: string;
          total_debit: string;
          net_balance: string;
        };
      }>(`/fleet/vehicles/${vehicleId}/ledger`),
  });
}

export function useUpdateFleetMeterLogMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { start_odometer: number; end_odometer: number; correction_reason: string } }) =>
      apiRequest<{ data: FleetMeterLogRecord }>(`/fleet/meter-logs/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-meter-logs'] });
      qc.invalidateQueries({ queryKey: ['fleet-vehicles'] });
    },
  });
}

export function useUpdateFleetMaintenanceMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: FleetMaintenanceRecord }>(`/fleet/maintenance/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-maintenance'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
    },
  });
}

export function useFleetDriverTransactionsQuery(driverId?: string) {
  return useQuery({
    queryKey: ['fleet-driver-ledger', driverId],
    enabled: Boolean(driverId),
    queryFn: () =>
      apiRequest<{
        data: {
          driver: FleetDriverRecord;
          transactions: FleetDriverTransactionRecord[];
          settlements: FleetDriverSettlementRecord[];
        };
      }>(`/fleet/drivers/${driverId}/ledger`),
  });
}

export function useCreateFleetDriverTransactionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiRequest<{ data: FleetDriverTransactionRecord }>('/fleet/driver-transactions', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-driver-ledger'] });
      qc.invalidateQueries({ queryKey: ['fleet-drivers'] });
    },
  });
}

export function useUpdateFleetDriverMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: FleetDriverRecord }>(`/fleet/drivers/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-drivers'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
    },
  });
}

export function useCollectFleetTripPaymentMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: FleetTripRecord }>(`/fleet/trips/${id}/collect`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-trips'] });
      qc.invalidateQueries({ queryKey: ['fleet-dashboard'] });
      qc.invalidateQueries({ queryKey: ['fleet-profitability'] });
    },
  });
}

export function useDriverPanelTripActionMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Record<string, unknown> }) =>
      apiRequest<{ data: FleetTripRecord }>(`/fleet/driver-panel/trips/${id}/status`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['fleet-driver-panel'] });
      qc.invalidateQueries({ queryKey: ['fleet-trips'] });
      qc.invalidateQueries({ queryKey: ['fleet-meter-logs'] });
    },
  });
}

export function useFleetReportQuery(
  reportKey: string,
  filters?: { from?: string; to?: string; vehicle_id?: string; driver_id?: string; trip_type?: string }
) {
  const sp = new URLSearchParams();
  if (filters?.from) sp.set('from', filters.from);
  if (filters?.to) sp.set('to', filters.to);
  if (filters?.vehicle_id) sp.set('vehicle_id', filters.vehicle_id);
  if (filters?.driver_id) sp.set('driver_id', filters.driver_id);
  if (filters?.trip_type) sp.set('trip_type', filters.trip_type);
  const qs = sp.toString() ? `?${sp.toString()}` : '';
  return useQuery({
    queryKey: ['fleet-report', reportKey, filters],
    queryFn: () =>
      apiRequest<{ data: { report_key: string; rows: Array<Record<string, unknown>>; summary: Record<string, unknown> } }>(
        `/fleet/reports/${reportKey}${qs}`
      ),
  });
}

export function useFleetAuditLogsQuery() {
  return useQuery({
    queryKey: ['fleet-audit-logs'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; action: string; entity_type: string; occurred_at: string; actor?: { name: string } | null }> }>('/fleet/audit-logs'),
  });
}

export function useFleetDriverPanelQuery(driverId?: string) {
  const qs = driverId ? `?driver_id=${driverId}` : '';
  return useQuery({
    queryKey: ['fleet-driver-panel', driverId],
    queryFn: () =>
      apiRequest<{
        data: {
          driver: { id: string; driver_code: string | null; name: string; mobile: string; employment_status: string } | null;
          trips: FleetTripRecord[];
          settlements: FleetDriverSettlementRecord[];
          recent_fuel: FleetFuelLogRecord[];
          recent_expenses: FleetExpenseRecord[];
          transactions: FleetDriverTransactionRecord[];
        };
      }>(`/fleet/driver-panel${qs}`),
  });
}
