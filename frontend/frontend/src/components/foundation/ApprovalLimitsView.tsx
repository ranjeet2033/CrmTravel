import React, { useEffect, useMemo, useState } from 'react';
import { Sliders, Plus, Trash2, Download, FileText, X, Edit2, Search } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import ConfirmDialog from '../common/ConfirmDialog';
import {
  useApprovalLimitsQuery,
  useCreateApprovalLimitMutation,
  useDeleteApprovalLimitMutation,
  useRolesQuery,
  useUpdateApprovalLimitMutation,
} from '../../api/useFoundationApi';
import { ApprovalLimitRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatINR } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function ApprovalLimitsView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const { data: res, isLoading, isError, refetch } = useApprovalLimitsQuery();
  const { data: rolesRes } = useRolesQuery();
  const createMut = useCreateApprovalLimitMutation();
  const updateMut = useUpdateApprovalLimitMutation();
  const deleteMut = useDeleteApprovalLimitMutation();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ApprovalLimitRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ApprovalLimitRecord | null>(null);

  const [form, setForm] = useState({
    role_id: '',
    module: 'quotations',
    max_discount_percent: '5.00',
    max_discount_amount: '10000.00',
    credit_override_limit: '50000.00',
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const rows = res?.data || [];
  const roles = rolesRes?.data || [];

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        (r.role?.name || '').toLowerCase().includes(q) ||
        (r.employee?.employee_code || '').toLowerCase().includes(q) ||
        r.module.toLowerCase().includes(q)
    );
  }, [rows, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      role_id: roles[0]?.id || '',
      module: 'quotations',
      max_discount_percent: '5.00',
      max_discount_amount: '10000.00',
      credit_override_limit: '50000.00',
    });
    setModalOpen(true);
  };

  const openEdit = (r: ApprovalLimitRecord) => {
    setEditing(r);
    setForm({
      role_id: r.role?.id || roles[0]?.id || '',
      module: r.module,
      max_discount_percent: r.max_discount_percent,
      max_discount_amount: r.max_discount_amount,
      credit_override_limit: r.credit_override_limit,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload: form });
        addToast('Approval limit updated.', 'success');
      } else {
        await createMut.mutateAsync(form);
        addToast('Approval limit saved.', 'success');
      }
      setModalOpen(false);
    } catch (err: any) {
      addToast(err.message || 'Failed to save approval limit', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMut.mutateAsync(deleteTarget.id);
      addToast('Limit deleted.', 'info');
      setDeleteTarget(null);
    } catch (err: any) {
      addToast(err.message || 'Failed to delete limit', 'error');
    }
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';

  const columns: ColumnDef<ApprovalLimitRecord>[] = [
    {
      key: 'target',
      label: 'Role / Employee',
      render: (r) => (
        <span className={`font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>
          {r.role?.name || r.employee?.employee_code || '—'}
        </span>
      ),
    },
    { key: 'module', label: 'Module', render: (r) => <span className="capitalize">{r.module}</span> },
    {
      key: 'max_discount_percent',
      label: 'Max Discount %',
      render: (r) => <span className="font-mono">{r.max_discount_percent}%</span>,
    },
    {
      key: 'max_discount_amount',
      label: 'Max Discount (INR)',
      render: (r) => (
        <span className={`font-mono ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
          {formatINR(r.max_discount_amount)}
        </span>
      ),
    },
    {
      key: 'credit_override_limit',
      label: 'Credit Override (INR)',
      render: (r) => (
        <span className={`font-mono ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
          {formatINR(r.credit_override_limit)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          {can('approval_limits', 'edit') && (
            <button
              type="button"
              onClick={() => openEdit(r)}
              title="Edit limit"
              className={`p-1.5 rounded-lg ${
                isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-100' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
              }`}
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
          {can('approval_limits', 'administer') && (
            <button
              type="button"
              onClick={() => setDeleteTarget(r)}
              title="Delete limit"
              className={`p-1.5 rounded-lg ${
                isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-rose-400' : 'hover:bg-slate-100 text-slate-500 hover:text-rose-600'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const exportCols = [
    { key: 'role', label: 'Role', accessor: (r: ApprovalLimitRecord) => r.role?.name || r.employee?.employee_code || '' },
    { key: 'module', label: 'Module' },
    { key: 'max_discount_percent', label: 'Max %' },
    { key: 'max_discount_amount', label: 'Max Discount (INR)', accessor: (r: ApprovalLimitRecord) => formatINR(r.max_discount_amount) },
    { key: 'credit_override_limit', label: 'Credit Override (INR)', accessor: (r: ApprovalLimitRecord) => formatINR(r.credit_override_limit) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Sliders className="h-6 w-6 text-blue-500" />
            Approval Limits
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Maker-checker thresholds for discounts and credit overrides in INR.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToExcelCSV('just-tours-approval-limits', exportCols, filteredRows)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button onClick={() => exportToPDF('Approval Limits', 'just-tours-approval-limits', exportCols, filteredRows)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}>
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('approval_limits', 'create') && (
            <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5">
              <Plus className="h-4 w-4" /> Add Limit
            </button>
          )}
        </div>
      </div>

      <div className={`p-3 rounded-2xl border flex items-center gap-3 ${cardBg}`}>
        <div className="relative flex-1 max-w-xs">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by role or module..."
            className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredRows}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        totalRecords={filteredRows.length}
        theme={theme}
      />

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCol}`}>
              <h3 className="text-base font-bold font-display">{editing ? 'Edit Approval Limit' : 'Add Approval Limit'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Role <span className="text-rose-500">*</span></label>
                <select required value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Module</label>
                <select value={form.module} onChange={(e) => setForm({ ...form, module: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  <option value="quotations">Quotations</option>
                  <option value="bookings">Bookings</option>
                  <option value="invoices">Invoices</option>
                  <option value="payments">Payments</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium mb-1">Max %</label>
                  <input type="number" step="0.01" min="0" max="100" required value={form.max_discount_percent} onChange={(e) => setForm({ ...form, max_discount_percent: e.target.value })} className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Max INR</label>
                  <input type="number" step="0.01" min="0" required value={form.max_discount_amount} onChange={(e) => setForm({ ...form, max_discount_amount: e.target.value })} className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Credit INR</label>
                  <input type="number" step="0.01" min="0" required value={form.credit_override_limit} onChange={(e) => setForm({ ...form, credit_override_limit: e.target.value })} className={`w-full px-2.5 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </div>
              </div>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCol}`}>
                <button type="button" onClick={() => setModalOpen(false)} className={`px-3 py-1.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMut.isPending || updateMut.isPending}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-500 disabled:opacity-50"
                >
                  {createMut.isPending || updateMut.isPending ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Approval Limit"
        message={`Are you sure you want to delete the ${deleteTarget?.module} approval limit for ${deleteTarget?.role?.name || 'this target'}?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isLoading={deleteMut.isPending}
        theme={theme}
      />
    </div>
  );
}
