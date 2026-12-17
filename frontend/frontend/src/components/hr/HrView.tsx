import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  CalendarCheck,
  FileClock,
  Target,
  UserX,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Edit3,
  X,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  AttendanceRecord,
  EmployeeRecord,
  LeaveRequestRecord,
  SalesTargetRecord,
  useAssignEmployeeRoleMutation,
  useAttendanceQuery,
  useCreateEmployeeMutation,
  useCreateLeaveRequestMutation,
  useCreateSalesTargetMutation,
  useDeactivateEmployeeMutation,
  useEmployeePerformanceQuery,
  useEmployeesQuery,
  useLeaveActionMutation,
  useLeaveRequestsQuery,
  useLeaveTypesQuery,
  useMarkAttendanceMutation,
  useSalesTargetsQuery,
  useUpdateEmployeeMutation,
} from '../../api/useStep15Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

type HrTab = 'employees' | 'attendance' | 'leaves' | 'targets';

export default function HrView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<HrTab>('employees');
  const [perfEmpId, setPerfEmpId] = useState<string | null>(null);

  const { data: empRes, isLoading: loadingEmp } = useEmployeesQuery();
  const { data: attRes, isLoading: loadingAtt } = useAttendanceQuery();
  const { data: ltRes } = useLeaveTypesQuery();
  const { data: lrRes, isLoading: loadingLr } = useLeaveRequestsQuery();
  const { data: tgtRes, isLoading: loadingTgt } = useSalesTargetsQuery();
  const { data: perfRes } = useEmployeePerformanceQuery(perfEmpId);

  const createEmpMut = useCreateEmployeeMutation();
  const updateEmpMut = useUpdateEmployeeMutation();
  const assignRoleMut = useAssignEmployeeRoleMutation();
  const deactivateMut = useDeactivateEmployeeMutation();
  const markAttMut = useMarkAttendanceMutation();
  const applyLeaveMut = useCreateLeaveRequestMutation();
  const approveLeaveMut = useLeaveActionMutation('approve');
  const rejectLeaveMut = useLeaveActionMutation('reject');
  const setTargetMut = useCreateSalesTargetMutation();

  const employees = empRes?.data || [];
  const attendance = attRes?.data || [];
  const leaveTypes = ltRes?.data || [];
  const leaveRequests = lrRes?.data || [];
  const targets = tgtRes?.data || [];
  const perf = perfRes?.data;

  // Employee form
  const [empCode, setEmpCode] = useState('');
  const [empName, setEmpName] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empMobile, setEmpMobile] = useState('');
  const [empDept, setEmpDept] = useState('Sales');
  const [empDesignation, setEmpDesignation] = useState('');
  const [empRole, setEmpRole] = useState('sales_executive');

  // Edit Employee Modal
  const [editEmp, setEditEmp] = useState<EmployeeRecord | null>(null);
  const [editName, setEditName] = useState('');
  const [editDept, setEditDept] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editTeam, setEditTeam] = useState('');
  const [editRole, setEditRole] = useState('sales_executive');

  // Attendance form
  const [attEmpId, setAttEmpId] = useState('');
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attStatus, setAttStatus] = useState('present');
  const [attRemarks, setAttRemarks] = useState('');

  // Leave form
  const [lvEmpId, setLvEmpId] = useState('');
  const [lvTypeId, setLvTypeId] = useState('');
  const [lvFrom, setLvFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [lvTo, setLvTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [lvReason, setLvReason] = useState('Personal leave');

  // Target form
  const [tgEmpId, setTgEmpId] = useState('');
  const [tgPeriod, setTgPeriod] = useState(() => new Date().toISOString().slice(0, 7));
  const [tgType, setTgType] = useState('revenue');
  const [tgValue, setTgValue] = useState('100000.00');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditEmp(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';
  const modalBoxClass = isDark
    ? 'w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 p-6 text-slate-100 shadow-2xl'
    : 'w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 text-slate-900 shadow-2xl';

  const empCols: ColumnDef<EmployeeRecord>[] = [
    { key: 'employee_code', header: 'Code', render: (r) => <span className="font-mono text-xs">{r.employee_code}</span> },
    { key: 'name', header: 'Name', render: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'email', header: 'Email', render: (r) => <span className="text-xs">{r.email}</span> },
    { key: 'department', header: 'Department', render: (r) => <span className="text-xs">{r.department || '—'}</span> },
    { key: 'crm_role', header: 'CRM Role', render: (r) => <span className="font-mono text-xs">{r.crm_role || '—'}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setPerfEmpId(r.id);
              setTab('targets');
            }}
            className={`px-2 py-1 text-xs rounded inline-flex items-center gap-1 ${
              isDark ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
          >
            <TrendingUp className="w-3 h-3" /> Performance
          </button>
          {r.status === 'active' && can('users', 'edit') && (
            <>
              <button
                type="button"
                onClick={() => {
                  setEditEmp(r);
                  setEditName(r.name);
                  setEditDept(r.department || '');
                  setEditDesignation(r.designation || '');
                  setEditTeam(r.team || '');
                  setEditRole(r.crm_role || 'sales_executive');
                }}
                className={`px-2 py-1 text-xs rounded inline-flex items-center gap-1 ${
                  isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300'
                }`}
              >
                <Edit3 className="w-3 h-3" /> Edit / Role
              </button>
              <button
                type="button"
                disabled={deactivateMut.isPending}
                onClick={async () => {
                  try {
                    await deactivateMut.mutateAsync(r.id);
                    addToast(`${r.name} deactivated & sessions revoked`, 'info');
                  } catch (err) {
                    addToast(err instanceof Error ? err.message : 'Failed to deactivate employee', 'error');
                  }
                }}
                className={`px-2 py-1 text-xs rounded disabled:opacity-50 inline-flex items-center gap-1 ${
                  isDark ? 'bg-rose-600/20 text-rose-400 hover:bg-rose-600/30' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
                }`}
              >
                <UserX className="w-3 h-3" /> Deactivate
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const attCols: ColumnDef<AttendanceRecord>[] = [
    { key: 'attendance_date', header: 'Date', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.attendance_date)}</span> },
    { key: 'employee', header: 'Employee', render: (r) => <span>{r.employee?.name || r.employee_id}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'remarks', header: 'Remarks', render: (r) => <span className="text-xs">{r.remarks || '—'}</span> },
  ];

  const lrCols: ColumnDef<LeaveRequestRecord>[] = [
    { key: 'employee', header: 'Employee', render: (r) => <span>{r.employee?.name || r.employee_id}</span> },
    { key: 'leave_type', header: 'Type', render: (r) => <span className="text-xs">{r.leave_type?.name || '—'}</span> },
    {
      key: 'dates',
      header: 'Dates',
      render: (r) => (
        <span className="text-xs whitespace-nowrap">
          {formatDate(r.from_date)} → {formatDate(r.to_date)} ({r.days_count}d)
        </span>
      ),
    },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Approval',
      render: (r) =>
        r.status === 'pending' && can('users', 'edit') ? (
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={approveLeaveMut.isPending || rejectLeaveMut.isPending}
              onClick={async () => {
                try {
                  await approveLeaveMut.mutateAsync(r.id);
                  addToast('Leave request approved', 'success');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to approve leave', 'error');
                }
              }}
              className="px-2 py-1 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50 inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3 h-3" /> Approve
            </button>
            <button
              type="button"
              disabled={approveLeaveMut.isPending || rejectLeaveMut.isPending}
              onClick={async () => {
                try {
                  await rejectLeaveMut.mutateAsync(r.id);
                  addToast('Leave request rejected', 'info');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to reject leave', 'error');
                }
              }}
              className={`px-2 py-1 text-xs rounded disabled:opacity-50 inline-flex items-center gap-1 ${
                isDark ? 'bg-rose-600/20 text-rose-400 hover:bg-rose-600/30' : 'bg-rose-100 text-rose-700 hover:bg-rose-200'
              }`}
            >
              <XCircle className="w-3 h-3" /> Reject
            </button>
          </div>
        ) : null,
    },
  ];

  const tgtCols: ColumnDef<SalesTargetRecord>[] = [
    { key: 'employee', header: 'Employee', render: (r) => <span>{r.employee?.name || r.employee_id}</span> },
    { key: 'period', header: 'Period', render: (r) => <span className="font-mono text-xs">{r.period}</span> },
    { key: 'target_type', header: 'Metric', render: (r) => <span className="text-xs capitalize">{r.target_type.replace('_', ' ')}</span> },
    {
      key: 'target_value',
      header: 'Target',
      render: (r) => (r.target_type === 'revenue' ? <MoneyText amount={r.target_value} /> : <span className="font-mono">{r.target_value}</span>),
    },
    {
      key: 'achieved_value',
      header: 'Achieved',
      render: (r) => (r.target_type === 'revenue' ? <MoneyText amount={r.achieved_value} /> : <span className="font-mono">{r.achieved_value}</span>),
    },
  ];

  const chartData = targets.map((t) => ({
    name: `${t.employee?.employee_code || 'EMP'} (${t.period})`,
    target: Number(t.target_value),
    achieved: Number(t.achieved_value),
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">HR & Performance</h1>
          <p className={`text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-110..115 Employees, Attendance, Leave & Sales Attribution
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'employees', label: 'Employees', icon: Users },
            { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
            { id: 'leaves', label: 'Leave Requests', icon: FileClock },
            { id: 'targets', label: 'Targets & Performance', icon: Target },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as HrTab)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition ${
                  active
                    ? 'bg-blue-600 text-white'
                    : isDark
                    ? 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'employees' && (
        <div className="space-y-6">
          {can('users', 'create') && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await createEmpMut.mutateAsync({
                    employee_code: empCode.trim(),
                    name: empName.trim(),
                    email: empEmail.trim(),
                    mobile: empMobile.trim(),
                    department: empDept.trim() || undefined,
                    designation: empDesignation.trim() || undefined,
                    crm_role: empRole,
                  });
                  setEmpCode('');
                  setEmpName('');
                  setEmpEmail('');
                  setEmpMobile('');
                  setEmpDesignation('');
                  addToast('Employee onboarded', 'success');
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to create employee', 'error');
                }
              }}
              className={cardClass}
            >
              <h2 className="text-base font-semibold mb-3">Add Employee</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className={labelClass}>Employee Code</label>
                  <input placeholder="EMP-01" value={empCode} onChange={(e) => setEmpCode(e.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input placeholder="Full Name" value={empName} onChange={(e) => setEmpName(e.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input type="email" placeholder="Email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Mobile (10 digits)</label>
                  <input placeholder="Mobile" value={empMobile} onChange={(e) => setEmpMobile(e.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Department</label>
                  <input placeholder="Department" value={empDept} onChange={(e) => setEmpDept(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Designation</label>
                  <input placeholder="e.g. Travel Consultant" value={empDesignation} onChange={(e) => setEmpDesignation(e.target.value)} className={inputClass} />
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass}>CRM Role</label>
                  <select value={empRole} onChange={(e) => setEmpRole(e.target.value)} className={inputClass}>
                    <option value="sales_executive">Sales Executive</option>
                    <option value="sales_manager">Sales Manager</option>
                    <option value="reservation_executive">Reservation Exec</option>
                    <option value="operations_manager">Operations Manager</option>
                    <option value="accounts_executive">Accounts Executive</option>
                    <option value="hr_admin">HR/Admin</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={createEmpMut.isPending}
                className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
              >
                {createEmpMut.isPending ? 'Onboarding...' : 'Add Employee'}
              </button>
            </form>
          )}
          <div className={cardClass}>
            <DataTable title="Employee Directory" data={employees} columns={empCols} isLoading={loadingEmp} totalRecords={employees.length} exportFilename="employees" theme={theme} />
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await markAttMut.mutateAsync({
                  employee_id: attEmpId,
                  attendance_date: attDate,
                  status: attStatus,
                  remarks: attRemarks.trim() || undefined,
                });
                setAttRemarks('');
                addToast('Attendance marked', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to mark attendance', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Mark Attendance</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Employee</label>
                <select value={attEmpId} onChange={(e) => setAttEmpId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Employee —</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Date</label>
                <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Status</label>
                <select value={attStatus} onChange={(e) => setAttStatus(e.target.value)} className={inputClass}>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="half_day">Half Day</option>
                  <option value="leave">On Leave</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Remarks (Optional)</label>
                <input placeholder="Notes" value={attRemarks} onChange={(e) => setAttRemarks(e.target.value)} className={inputClass} />
              </div>
            </div>
            <button
              type="submit"
              disabled={markAttMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {markAttMut.isPending ? 'Saving...' : 'Save Attendance'}
            </button>
          </form>
          <div className={cardClass}>
            <DataTable title="Attendance Calendar Log" data={attendance} columns={attCols} isLoading={loadingAtt} totalRecords={attendance.length} exportFilename="attendance" theme={theme} />
          </div>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (lvTo < lvFrom) {
                addToast('To Date cannot be before From Date', 'error');
                return;
              }
              const targetTypeId = lvTypeId || leaveTypes[0]?.id || '';
              if (!targetTypeId) {
                addToast('No leave types configured', 'error');
                return;
              }
              try {
                await applyLeaveMut.mutateAsync({
                  employee_id: lvEmpId,
                  leave_type_id: targetTypeId,
                  from_date: lvFrom,
                  to_date: lvTo,
                  reason: lvReason,
                });
                addToast('Leave request submitted', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to submit leave request', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Apply Leave</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <div>
                <label className={labelClass}>Employee</label>
                <select value={lvEmpId} onChange={(e) => setLvEmpId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Employee —</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Leave Type</label>
                <select value={lvTypeId || leaveTypes[0]?.id || ''} onChange={(e) => setLvTypeId(e.target.value)} className={inputClass} required>
                  {leaveTypes.map((lt) => (
                    <option key={lt.id} value={lt.id}>
                      {lt.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>From Date</label>
                <input type="date" value={lvFrom} onChange={(e) => setLvFrom(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>To Date</label>
                <input type="date" value={lvTo} onChange={(e) => setLvTo(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Reason</label>
                <input placeholder="Reason" value={lvReason} onChange={(e) => setLvReason(e.target.value)} className={inputClass} required />
              </div>
            </div>
            <button
              type="submit"
              disabled={applyLeaveMut.isPending}
              className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
            >
              {applyLeaveMut.isPending ? 'Submitting...' : 'Submit Leave'}
            </button>
          </form>
          <div className={cardClass}>
            <DataTable title="Leave Requests" data={leaveRequests} columns={lrCols} isLoading={loadingLr} totalRecords={leaveRequests.length} exportFilename="leave-requests" theme={theme} />
          </div>
        </div>
      )}

      {tab === 'targets' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await setTargetMut.mutateAsync({
                  employee_id: tgEmpId,
                  period: tgPeriod,
                  target_type: tgType,
                  target_value: tgValue,
                });
                setPerfEmpId(tgEmpId);
                addToast('Sales target saved', 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Failed to save sales target', 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Set Sales Target</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
              <div>
                <label className={labelClass}>Employee</label>
                <select value={tgEmpId} onChange={(e) => setTgEmpId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Employee —</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Period (YYYY-MM)</label>
                <input value={tgPeriod} onChange={(e) => setTgPeriod(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Metric</label>
                <select value={tgType} onChange={(e) => setTgType(e.target.value)} className={inputClass}>
                  <option value="revenue">Revenue (INR)</option>
                  <option value="bookings_count">Bookings Count</option>
                  <option value="leads_converted">Leads Converted</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Target Value</label>
                <input type="number" step="0.01" value={tgValue} onChange={(e) => setTgValue(e.target.value)} className={inputClass} required />
              </div>
              <button
                type="submit"
                disabled={setTargetMut.isPending}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
              >
                {setTargetMut.isPending ? 'Saving...' : 'Set Target'}
              </button>
            </div>
          </form>

          {/* Employee Performance Snapshot Selector */}
          <div className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold">
                {perf ? `Performance Snapshot — ${perf.employee.name} (Rule: ${perf.attribution_rule})` : 'Employee Performance Snapshot'}
              </h3>
              <select
                value={perfEmpId || ''}
                onChange={(e) => setPerfEmpId(e.target.value || null)}
                className={`${inputClass} max-w-xs`}
              >
                <option value="">— Select Employee to Inspect —</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.employee_code})
                  </option>
                ))}
              </select>
            </div>
            {perf ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className={`p-3 rounded-lg border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  Leads Assigned: <b>{perf.snapshot.leads_assigned}</b>
                </div>
                <div className={`p-3 rounded-lg border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  Leads Converted: <b>{perf.snapshot.leads_converted}</b>
                </div>
                <div className={`p-3 rounded-lg border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  Confirmed Bookings: <b>{perf.snapshot.bookings_count}</b>
                </div>
                <div className={`p-3 rounded-lg border ${isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
                  Attributed Revenue: <MoneyText amount={perf.snapshot.attributed_revenue} />
                </div>
              </div>
            ) : (
              <div className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Select an employee above (or click Performance in the Employee Directory) to inspect sales attribution.
              </div>
            )}
          </div>

          {chartData.length > 0 && (
            <div className={cardClass}>
              <h2 className="text-sm font-semibold mb-3">Targets vs Achievement</h2>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#1e293b' : '#e2e8f0'} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="target" fill="#475569" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="achieved" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className={cardClass}>
            <DataTable title="Sales Targets" data={targets} columns={tgtCols} isLoading={loadingTgt} totalRecords={targets.length} exportFilename="sales-targets" theme={theme} />
          </div>
        </div>
      )}

      {/* Edit Employee / Role Modal */}
      {editEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setEditEmp(null)}>
          <div className={modalBoxClass} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold">Edit Employee ({editEmp.employee_code})</h3>
              <button type="button" onClick={() => setEditEmp(null)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  await updateEmpMut.mutateAsync({
                    id: editEmp.id,
                    name: editName.trim(),
                    department: editDept.trim() || null,
                    designation: editDesignation.trim() || null,
                    team: editTeam.trim() || null,
                  });
                  if (editRole && editRole !== editEmp.crm_role) {
                    await assignRoleMut.mutateAsync({ id: editEmp.id, crm_role: editRole });
                  }
                  addToast('Employee updated', 'success');
                  setEditEmp(null);
                } catch (err) {
                  addToast(err instanceof Error ? err.message : 'Failed to update employee', 'error');
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className={labelClass}>Full Name</label>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Department</label>
                <input value={editDept} onChange={(e) => setEditDept(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Designation</label>
                <input value={editDesignation} onChange={(e) => setEditDesignation(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Team</label>
                <input value={editTeam} onChange={(e) => setEditTeam(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>CRM Role</label>
                <select value={editRole} onChange={(e) => setEditRole(e.target.value)} className={inputClass}>
                  <option value="sales_executive">Sales Executive</option>
                  <option value="sales_manager">Sales Manager</option>
                  <option value="reservation_executive">Reservation Exec</option>
                  <option value="operations_manager">Operations Manager</option>
                  <option value="accounts_executive">Accounts Executive</option>
                  <option value="hr_admin">HR/Admin</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditEmp(null)} className="px-3 py-1.5 rounded-lg text-sm border border-slate-600/40">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateEmpMut.isPending || assignRoleMut.isPending}
                  className="px-4 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50"
                >
                  {updateEmpMut.isPending || assignRoleMut.isPending ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
