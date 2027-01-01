import React, { useEffect, useState } from 'react';
import { Users, Plus, Search, Download, FileText, Columns, UserX, UserCheck, KeyRound, LogOut, Edit2, X } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import ConfirmDialog from '../common/ConfirmDialog';
import {
  useAdminResetUserPasswordMutation,
  useCreateUserMutation,
  useDeactivateUserMutation,
  useRevokeUserSessionsMutation,
  useRolesQuery,
  useUpdateUserMutation,
  useUsersQuery,
} from '../../api/useFoundationApi';
import { UserRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function UsersView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});
  const [colMenuOpen, setColMenuOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    status: 'active',
    mfa_enabled: false,
    role_ids: [] as string[],
    employee_code: '',
    department: '',
    designation: '',
  });

  const [deactivateTarget, setDeactivateTarget] = useState<UserRecord | null>(null);
  const [resetTarget, setResetTarget] = useState<UserRecord | null>(null);
  const [newUserPass, setNewUserPass] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setResetTarget(null);
        setColMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { data: usersRes, isLoading, isError, refetch } = useUsersQuery({
    search: search || undefined,
    status: statusFilter || undefined,
    role_id: roleFilter || undefined,
    page,
    page_size: pageSize,
    sort_by: sortBy,
    sort_dir: sortDir,
  });
  const { data: rolesRes } = useRolesQuery();

  const createMut = useCreateUserMutation();
  const updateMut = useUpdateUserMutation();
  const deactivateMut = useDeactivateUserMutation();
  const resetPassMut = useAdminResetUserPasswordMutation();
  const revokeMut = useRevokeUserSessionsMutation();

  const users = usersRes?.data || [];
  const meta = usersRes?.meta;
  const roles = rolesRes?.data || [];

  const openCreate = () => {
    setEditingUser(null);
    setFormError(null);
    setForm({
      name: '',
      email: '',
      mobile: '',
      password: '',
      status: 'active',
      mfa_enabled: false,
      role_ids: roles[0] ? [roles[0].id] : [],
      employee_code: '',
      department: '',
      designation: '',
    });
    setModalOpen(true);
  };

  const openEdit = (u: UserRecord) => {
    setEditingUser(u);
    setFormError(null);
    setForm({
      name: u.name,
      email: u.email,
      mobile: u.mobile || '',
      password: '',
      status: u.status,
      mfa_enabled: u.mfa_enabled,
      role_ids: u.roles.map((r) => r.id),
      employee_code: u.employee?.employee_code || '',
      department: u.employee?.department || '',
      designation: u.employee?.designation || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!form.name.trim() || !form.email.trim() || form.role_ids.length === 0) {
      setFormError('Name, email, and at least one role are required.');
      return;
    }
    if (!editingUser && form.password.length < 8) {
      setFormError('Password must be at least 8 characters.');
      return;
    }

    try {
      if (editingUser) {
        await updateMut.mutateAsync({
          id: editingUser.id,
          payload: {
            name: form.name.trim(),
            email: form.email.trim(),
            mobile: form.mobile.trim() || null,
            status: form.status,
            mfa_enabled: form.mfa_enabled,
            role_ids: form.role_ids,
            department: form.department.trim() || null,
            designation: form.designation.trim() || null,
          },
        });
        addToast('User updated.', 'success');
      } else {
        await createMut.mutateAsync({
          name: form.name.trim(),
          email: form.email.trim(),
          mobile: form.mobile.trim() || null,
          password: form.password,
          status: form.status,
          mfa_enabled: form.mfa_enabled,
          role_ids: form.role_ids,
          employee_code: form.employee_code.trim() || null,
          department: form.department.trim() || null,
          designation: form.designation.trim() || null,
        });
        addToast('User created.', 'success');
      }
      setModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save user.');
    }
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      await deactivateMut.mutateAsync(deactivateTarget.id);
      addToast(`${deactivateTarget.name} deactivated and sessions revoked.`, 'success');
      setDeactivateTarget(null);
    } catch (err: any) {
      addToast(err.message || 'Failed to deactivate user', 'error');
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    if (newUserPass.length < 8) {
      addToast('Password must be at least 8 characters.', 'error');
      return;
    }
    try {
      await resetPassMut.mutateAsync({ id: resetTarget.id, password: newUserPass });
      addToast('Password reset and active sessions revoked.', 'success');
      setResetTarget(null);
      setNewUserPass('');
    } catch (err: any) {
      addToast(err.message || 'Password reset failed', 'error');
    }
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';
  const iconBtn = isDark
    ? 'p-1.5 rounded-lg hover:bg-slate-800 text-slate-400'
    : 'p-1.5 rounded-lg hover:bg-slate-100 text-slate-500';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';

  const allColumns: ColumnDef<UserRecord>[] = [
    {
      key: 'name',
      label: 'User',
      sortable: true,
      render: (u) => (
        <div>
          <div className={`font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{u.name}</div>
          <div className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {u.employee?.employee_code || u.id.slice(0, 8)}
            {u.employee?.department ? ` · ${u.employee.department}` : ''}
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email', sortable: true, render: (u) => <span className={isDark ? 'text-slate-300' : 'text-slate-700'}>{u.email}</span> },
    { key: 'mobile', label: 'Mobile', render: (u) => <span className={`font-mono ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{u.mobile || '—'}</span> },
    {
      key: 'roles',
      label: 'Roles',
      render: (u) => (
        <div className="flex flex-wrap gap-1">
          {u.roles.map((r) => (
            <span
              key={r.id}
              className={`px-2 py-0.5 rounded-md border text-[11px] ${
                isDark ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-700 border-blue-200'
              }`}
            >
              {r.name}
            </span>
          ))}
        </div>
      ),
    },
    { key: 'status', label: 'Status', sortable: true, render: (u) => <StatusBadge status={u.status} /> },
    {
      key: 'last_login_at',
      label: 'Last Login',
      sortable: true,
      render: (u) => (
        <span className={`font-mono text-[11px] whitespace-nowrap ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          {formatDate(u.last_login_at, true)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (u) => (
        <div className="flex items-center justify-end gap-1.5">
          {can('users', 'edit') && (
            <button type="button" onClick={() => openEdit(u)} title="Edit user" className={`${iconBtn} ${isDark ? 'hover:text-slate-100' : 'hover:text-slate-900'} cursor-pointer`}>
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
          {can('users', 'administer') && (
            <>
              <button type="button" onClick={() => { setResetTarget(u); setNewUserPass(''); }} title="Reset password" className={`${iconBtn} hover:text-amber-500 cursor-pointer`}>
                <KeyRound className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={revokeMut.isPending}
                onClick={async () => {
                  try {
                    const res = await revokeMut.mutateAsync(u.id);
                    addToast(`Revoked ${res.data.revoked_count} active session(s).`, 'info');
                  } catch (err: any) {
                    addToast(err.message || 'Failed to revoke sessions', 'error');
                  }
                }}
                title="Revoke sessions"
                className={`${iconBtn} hover:text-sky-500 disabled:opacity-50 cursor-pointer`}
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          )}
          {can('users', 'edit') && (
            u.status === 'active' ? (
              <button type="button" onClick={() => setDeactivateTarget(u)} title="Deactivate user" className={`${iconBtn} hover:text-rose-500 cursor-pointer`}>
                <UserX className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={updateMut.isPending}
                onClick={async () => {
                  try {
                    await updateMut.mutateAsync({ id: u.id, payload: { status: 'active' } });
                    addToast(`${u.name} activated.`, 'success');
                  } catch (err: any) {
                    addToast(err.message || 'Failed to activate user', 'error');
                  }
                }}
                title="Activate user"
                className={`${iconBtn} hover:text-emerald-600 disabled:opacity-50 cursor-pointer`}
              >
                <UserCheck className="h-3.5 w-3.5" />
              </button>
            )
          )}
        </div>
      ),
    },
  ];

  const visibleColumns = allColumns.filter((c) => !hiddenCols[c.key]);

  const exportCols = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'mobile', label: 'Mobile', accessor: (u: UserRecord) => u.mobile || '' },
    { key: 'roles', label: 'Roles', accessor: (u: UserRecord) => u.roles.map((r) => r.name).join('; ') },
    { key: 'status', label: 'Status' },
    { key: 'last_login_at', label: 'Last Login', accessor: (u: UserRecord) => formatDate(u.last_login_at, true) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Users className="h-6 w-6 text-blue-500" />
            Users & Staff Directory
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-141 · Manage CRM users, staff details, role assignments, and session security.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportToExcelCSV('just-tours-users', exportCols, users)}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${subtleBtn}`}
          >
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button
            onClick={() => exportToPDF('JUST Tours CRM - Users', 'just-tours-users', exportCols, users)}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 ${subtleBtn}`}
          >
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('users', 'create') && (
            <button
              onClick={openCreate}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> Add User
            </button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search name, email, mobile..."
              className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs focus:outline-none focus:ring-2 focus:ring-blue-600 ${inputBg}`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="locked">Locked</option>
          </select>
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
            className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          >
            <option value="">All Roles</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>

        <div className="relative">
          <button
            onClick={() => setColMenuOpen((v) => !v)}
            className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}
          >
            <Columns className="h-3.5 w-3.5" /> Columns
          </button>
          {colMenuOpen && (
            <div className={`absolute right-0 mt-2 w-44 rounded-xl border p-2 shadow-xl z-20 space-y-1 ${cardBg}`}>
              {allColumns.filter((c) => c.key !== 'actions').map((c) => (
                <label
                  key={c.key}
                  className={`flex items-center gap-2 text-xs px-2 py-1 rounded-lg cursor-pointer ${
                    isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!hiddenCols[c.key]}
                    onChange={() => setHiddenCols((prev) => ({ ...prev, [c.key]: !prev[c.key] }))}
                  />
                  <span>{c.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      <DataTable
        columns={visibleColumns}
        data={users}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        sortBy={sortBy}
        sortOrder={sortDir}
        onSort={(key) => {
          if (sortBy === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
          else { setSortBy(key); setSortDir('asc'); }
        }}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        perPage={pageSize}
        onPageChange={setPage}
        onPerPageChange={(l) => { setPageSize(l); setPage(1); }}
        theme={theme}
      />

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border p-6 shadow-2xl ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-center justify-between pb-4 border-b ${borderCol}`}>
              <h2 className="text-base font-bold font-display">{editingUser ? 'Edit User' : 'Create User'}</h2>
              <button onClick={() => setModalOpen(false)} className={`p-1 rounded-lg ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-100'}`}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3">
              {formError && <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs">{formError}</div>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Full Name <span className="text-rose-500">*</span></label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Email <span className="text-rose-500">*</span></label>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Mobile (+91)</label>
                  <input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+919876543210" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </div>
                {!editingUser && (
                  <div>
                    <label className="block text-xs font-medium mb-1">Password <span className="text-rose-500">*</span></label>
                    <input required type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                  </div>
                )}
                {!editingUser && (
                  <div>
                    <label className="block text-xs font-medium mb-1">Employee Code</label>
                    <input value={form.employee_code} onChange={(e) => setForm({ ...form, employee_code: e.target.value })} placeholder="JT-0002" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium mb-1">Department</label>
                  <input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="e.g. Sales" className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Designation</label>
                  <input value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} placeholder="e.g. Senior Consultant" className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="locked">Locked</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Assigned Roles <span className="text-rose-500">*</span></label>
                <div className={`grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-2 rounded-xl border ${borderCol}`}>
                  {roles.map((r) => (
                    <label key={r.id} className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.role_ids.includes(r.id)}
                        onChange={(e) => {
                          setForm((prev) => ({
                            ...prev,
                            role_ids: e.target.checked
                              ? [...prev.role_ids, r.id]
                              : prev.role_ids.filter((id) => id !== r.id),
                          }));
                        }}
                      />
                      <span>{r.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input type="checkbox" checked={form.mfa_enabled} onChange={(e) => setForm({ ...form, mfa_enabled: e.target.checked })} />
                <span>Require OTP / MFA on login</span>
              </label>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCol}`}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={`px-4 py-2 rounded-xl text-xs ${isDark ? 'text-slate-400 hover:text-slate-200' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMut.isPending || updateMut.isPending}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold disabled:opacity-50"
                >
                  {createMut.isPending || updateMut.isPending ? 'Saving...' : editingUser ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setResetTarget(null)}>
          <div className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <h3 className="text-sm font-bold font-display">Reset Password for {resetTarget.name}</h3>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-3">
              <input
                type="password"
                required
                minLength={8}
                placeholder="New password (min 8 chars)"
                value={newUserPass}
                onChange={(e) => setNewUserPass(e.target.value)}
                className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setResetTarget(null)} className={`px-3 py-1.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetPassMut.isPending}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {resetPassMut.isPending ? 'Resetting...' : 'Reset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deactivateTarget)}
        title="Deactivate User"
        message={`Deactivating ${deactivateTarget?.name} will immediately revoke all their active access and refresh tokens.`}
        confirmLabel="Deactivate"
        onConfirm={handleDeactivate}
        onCancel={() => setDeactivateTarget(null)}
        isLoading={deactivateMut.isPending}
        theme={theme}
      />
    </div>
  );
}
