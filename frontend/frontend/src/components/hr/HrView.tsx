import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Users, CalendarCheck, FileClock, Target, UserX, CheckCircle2, XCircle, TrendingUp } from 'lucide-react';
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
  const [empRole, setEmpRole] = useState('sales_executive');

  // Attendance form
  const [attEmpId, setAttEmpId] = useState('');
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attStatus, setAttStatus] = useState('present');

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

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm'
    : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm';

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
            onClick={() => { setPerfEmpId(r.id); setTab('targets'); }}
            className="px-2 py-1 text-xs rounded bg-blue-600/20 text-blue-400 inline-flex items-center gap-1"
          >
            <TrendingUp className="w-3 h-3" /> Performance
          </button>
          {r.status === 'active' && can('users', 'edit') && (
            <>
              <button
                type="button"
                onClick={async () => {
                  await assignRoleMut.mutateAsync({ id: r.id, crm_role: 'sales_manager' });
                  addToast('success', 'Role updated to Sales Manager');
                }}
                className="px-2 py-1 text-xs rounded bg-slate-800 text-slate-200"
              >
                Promote
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deactivateMut.mutateAsync(r.id);
                  addToast('info', `${r.name} deactivated & sessions revoked`);
                }}
                className="px-2 py-1 text-xs rounded bg-rose-600/20 text-rose-400 inline-flex items-center gap-1"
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
    { key: 'attendance_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.attendance_date)}</span> },
    { key: 'employee', header: 'Employee', render: (r) => <span>{r.employee?.name || r.employee_id}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'remarks', header: 'Remarks', render: (r) => <span className="text-xs">{r.remarks || '—'}</span> },
  ];

  const lrCols: ColumnDef<LeaveRequestRecord>[] = [
    { key: 'employee', header: 'Employee', render: (r) => <span>{r.employee?.name || r.employee_id}</span> },
    { key: 'leave_type', header: 'Type', render: (r) => <span className="text-xs">{r.leave_type?.name || '—'}</span> },
    { key: 'dates', header: 'Dates', render: (r) => <span className="text-xs">{formatDate(r.from_date)} → {formatDate(r.to_date)} ({r.days_count}d)</span> },
    { key: 'reason', header: 'Reason', render: (r) => <span className="text-xs">{r.reason}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Approval',
      render: (r) =>
        r.status === 'pending' && can('users', 'edit') ? (
          <div className="flex gap-1.5">
            <button type="button" onClick={() => approveLeaveMut.mutate(r.id)} className="px-2 py-1 text-xs rounded bg-emerald-600 text-white inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Approve
            </button>
            <button type="button" onClick={() => rejectLeaveMut.mutate(r.id)} className="px-2 py-1 text-xs rounded bg-rose-600/20 text-rose-400 inline-flex items-center gap-1">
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
    { key: 'target_value', header: 'Target', render: (r) => r.target_type === 'revenue' ? <MoneyText amount={r.target_value} /> : <span className="font-mono">{r.target_value}</span> },
    { key: 'achieved_value', header: 'Achieved', render: (r) => r.target_type === 'revenue' ? <MoneyText amount={r.achieved_value} /> : <span className="font-mono">{r.achieved_value}</span> },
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
          <p className="text-sm text-slate-400">SCR-110..115 Employees, Attendance, Leave & Sales Attribution</p>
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
                    department: empDept,
                    crm_role: empRole,
                  });
                  setEmpCode('');
                  setEmpName('');
                  setEmpEmail('');
                  setEmpMobile('');
                  addToast('success', 'Employee onboarded');
                } catch (err) {
                  addToast('error', err instanceof Error ? err.message : 'Failed to create employee');
                }
              }}
              className={cardClass}
            >
              <h2 className="text-base font-semibold mb-3">Add Employee</h2>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                <input placeholder="Code (EMP-01)" value={empCode} onChange={(e) => setEmpCode(e.target.value)} className={inputClass} required />
                <input placeholder="Full Name" value={empName} onChange={(e) => setEmpName(e.target.value)} className={inputClass} required />
                <input type="email" placeholder="Email" value={empEmail} onChange={(e) => setEmpEmail(e.target.value)} className={inputClass} required />
                <input placeholder="Mobile (10 digits)" value={empMobile} onChange={(e) => setEmpMobile(e.target.value)} className={inputClass} required />
                <input placeholder="Department" value={empDept} onChange={(e) => setEmpDept(e.target.value)} className={inputClass} />
                <select value={empRole} onChange={(e) => setEmpRole(e.target.value)} className={inputClass}>
                  <option value="sales_executive">Sales Executive</option>
                  <option value="sales_manager">Sales Manager</option>
                  <option value="reservation_executive">Reservation Exec</option>
                  <option value="operations_manager">Operations Manager</option>
                  <option value="hr_admin">HR/Admin</option>
                </select>
              </div>
              <button type="submit" className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
                Add Employee
              </button>
            </form>
          )}
          <div className={cardClass}>
            <DataTable title="Employee Directory" data={employees} columns={empCols} isLoading={loadingEmp} exportFilename="employees" />
          </div>
        </div>
      )}

      {tab === 'attendance' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await markAttMut.mutateAsync({ employee_id: attEmpId, attendance_date: attDate, status: attStatus });
              addToast('success', 'Attendance marked');
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Mark Attendance</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <select value={attEmpId} onChange={(e) => setAttEmpId(e.target.value)} className={inputClass} required>
                <option value="">— Select Employee —</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <input type="date" value={attDate} onChange={(e) => setAttDate(e.target.value)} className={inputClass} required />
              <select value={attStatus} onChange={(e) => setAttStatus(e.target.value)} className={inputClass}>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="half_day">Half Day</option>
                <option value="leave">On Leave</option>
              </select>
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">Save Attendance</button>
            </div>
          </form>
          <div className={cardClass}>
            <DataTable title="Attendance Calendar Log" data={attendance} columns={attCols} isLoading={loadingAtt} exportFilename="attendance" />
          </div>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await applyLeaveMut.mutateAsync({
                employee_id: lvEmpId,
                leave_type_id: lvTypeId || leaveTypes[0]?.id || '',
                from_date: lvFrom,
                to_date: lvTo,
                reason: lvReason,
              });
              addToast('success', 'Leave request submitted');
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Apply Leave</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <select value={lvEmpId} onChange={(e) => setLvEmpId(e.target.value)} className={inputClass} required>
                <option value="">— Select Employee —</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <select value={lvTypeId || leaveTypes[0]?.id || ''} onChange={(e) => setLvTypeId(e.target.value)} className={inputClass} required>
                {leaveTypes.map((lt) => <option key={lt.id} value={lt.id}>{lt.name}</option>)}
              </select>
              <input type="date" value={lvFrom} onChange={(e) => setLvFrom(e.target.value)} className={inputClass} required />
              <input type="date" value={lvTo} onChange={(e) => setLvTo(e.target.value)} className={inputClass} required />
              <input placeholder="Reason" value={lvReason} onChange={(e) => setLvReason(e.target.value)} className={inputClass} required />
            </div>
            <button type="submit" className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">Submit Leave</button>
          </form>
          <div className={cardClass}>
            <DataTable title="Leave Requests" data={leaveRequests} columns={lrCols} isLoading={loadingLr} exportFilename="leave-requests" />
          </div>
        </div>
      )}

      {tab === 'targets' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await setTargetMut.mutateAsync({ employee_id: tgEmpId, period: tgPeriod, target_type: tgType, target_value: tgValue });
              setPerfEmpId(tgEmpId);
              addToast('success', 'Sales target saved');
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-3">Set Sales Target</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <select value={tgEmpId} onChange={(e) => setTgEmpId(e.target.value)} className={inputClass} required>
                <option value="">— Select Employee —</option>
                {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <input value={tgPeriod} onChange={(e) => setTgPeriod(e.target.value)} className={inputClass} required />
              <select value={tgType} onChange={(e) => setTgType(e.target.value)} className={inputClass}>
                <option value="revenue">Revenue (INR)</option>
                <option value="bookings_count">Bookings Count</option>
                <option value="leads_converted">Leads Converted</option>
              </select>
              <input type="number" step="0.01" value={tgValue} onChange={(e) => setTgValue(e.target.value)} className={inputClass} required />
              <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium">Set Target</button>
            </div>
          </form>

          {perf && (
            <div className={cardClass}>
              <h3 className="text-sm font-semibold mb-2">
                Performance Snapshot — {perf.employee.name} (Rule: {perf.attribution_rule})
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">Leads Assigned: <b>{perf.snapshot.leads_assigned}</b></div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">Leads Converted: <b>{perf.snapshot.leads_converted}</b></div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">Confirmed Bookings: <b>{perf.snapshot.bookings_count}</b></div>
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">Attributed Revenue: <MoneyText amount={perf.snapshot.attributed_revenue} /></div>
              </div>
            </div>
          )}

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
            <DataTable title="Sales Targets" data={targets} columns={tgtCols} isLoading={loadingTgt} exportFilename="sales-targets" />
          </div>
        </div>
      )}
    </div>
  );
}
