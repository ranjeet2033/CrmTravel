import React, { useState } from 'react';
import { Sliders, Plus, Trash2, Download, FileText, X } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import {
  useApprovalLimitsQuery,
  useCreateApprovalLimitMutation,
  useDeleteApprovalLimitMutation,
  useRolesQuery,
} from '../../api/useFoundationApi';
import { ApprovalLimitRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { formatINR } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function ApprovalLimitsView() {
  const { theme, can, addToast } = useAuthStore();
  const { data: res, isLoading, isError, refetch } = useApprovalLimitsQuery();
  const { data: rolesRes } = useRolesQuery();
  const createMut = useCreateApprovalLimitMutation();
  const deleteMut = useDeleteApprovalLimitMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    role_id: '',
    module: 'quotations',
    max_discount_percent: '5.00',
    max_discount_amount: '10000.00',
    credit_override_limit: '50000.00',
  });

  const rows = res?.data || [];
  const roles = rolesRes?.data || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMut.mutateAsync(form);
      setModalOpen(false);
      addToast('Approval limit saved.', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to save approval limit', 'error');
    }
  };

  const columns: ColumnDef<ApprovalLimitRecord>[] = [
    {
      key: 'target',
      label: 'Role / Employee',
      render: (r) => <span className="font-semibold text-slate-100">{r.role?.name || r.employee?.employee_code || '—'}</span>,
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
      render: (r) => <span className="font-mono text-emerald-400">{formatINR(r.max_discount_amount)}</span>,
    },
    {
      key: 'credit_override_limit',
      label: 'Credit Override (INR)',
      render: (r) => <span className="font-mono text-blue-400">{formatINR(r.credit_override_limit)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) =>
        can('approval_limits', 'administer') ? (
          <button
            onClick={async () => {
              await deleteMut.mutateAsync(r.id);
              addToast('Limit deleted.', 'info');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null,
    },
  ];

  const exportCols = [
    { key: 'role', label: 'Role', accessor: (r: ApprovalLimitRecord) => r.role?.name || r.employee?.employee_code || '' },
    { key: 'module', label: 'Module' },
    { key: 'max_discount_percent', label: 'Max %' },
    { key: 'max_discount_amount', label: 'Max Discount (INR)', accessor: (r: ApprovalLimitRecord) => formatINR(r.max_discount_amount) },
    { key: 'credit_override_limit', label: 'Credit Override (INR)', accessor: (r: ApprovalLimitRecord) => formatINR(r.credit_override_limit) },
  ];

  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Sliders className="h-6 w-6 text-blue-500" />
            Approval Limits
          </h1>
          <p className="text-xs text-slate-400 mt-1">Maker-checker thresholds for discounts and credit overrides in INR.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToExcelCSV('just-tours-approval-limits', exportCols, rows)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button onClick={() => exportToPDF('Approval Limits', 'just-tours-approval-limits', exportCols, rows)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('approval_limits', 'create') && (
            <button onClick={() => { setForm({ ...form, role_id: roles[0]?.id || '' }); setModalOpen(true); }} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5">
              <Plus className="h-4 w-4" /> Add Limit
            </button>
          )}
        </div>
      </div>

      <DataTable columns={columns} data={rows} isLoading={isLoading} isError={isError} onRetry={refetch} totalRecords={rows.length} theme={theme} />

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold font-display">Add Approval Limit</h3>
              <button onClick={() => setModalOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Role <span className="text-rose-400">*</span></label>
                <select required value={form.role_id} onChange={(e) => setForm({ ...form, role_id: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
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
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
