import React, { useState } from 'react';
import { Hash, Plus, Edit2, Download, FileText, X } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import {
  useCreateNumberingMutation,
  useNumberingQuery,
  useUpdateNumberingMutation,
} from '../../api/useFoundationApi';
import { NumberSequenceRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function NumberingView() {
  const { theme, can, addToast } = useAuthStore();
  const { data: res, isLoading, isError, refetch } = useNumberingQuery();
  const createMut = useCreateNumberingMutation();
  const updateMut = useUpdateNumberingMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NumberSequenceRecord | null>(null);
  const [form, setForm] = useState({
    type: 'lead' as NumberSequenceRecord['type'],
    financial_year: '2026-27',
    prefix: 'JT/LD/26-27/',
    next_value: 1,
    padding: 4,
  });

  const rows = res?.data || [];

  const openCreate = () => {
    setEditing(null);
    setForm({ type: 'lead', financial_year: '2026-27', prefix: 'JT/LD/26-27/', next_value: 1, padding: 4 });
    setModalOpen(true);
  };

  const openEdit = (row: NumberSequenceRecord) => {
    setEditing(row);
    setForm({
      type: row.type,
      financial_year: row.financial_year,
      prefix: row.prefix,
      next_value: row.next_value,
      padding: row.padding,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload: form });
        addToast('Numbering series updated.', 'success');
      } else {
        await createMut.mutateAsync(form);
        addToast('Numbering series created.', 'success');
      }
      setModalOpen(false);
    } catch (err: any) {
      addToast(err.message || 'Failed to save numbering series', 'error');
    }
  };

  const columns: ColumnDef<NumberSequenceRecord>[] = [
    { key: 'type', label: 'Series Type', render: (r) => <span className="capitalize font-semibold text-slate-100">{r.type}</span> },
    { key: 'financial_year', label: 'Financial Year', render: (r) => <span className="font-mono text-slate-300">{r.financial_year}</span> },
    { key: 'prefix', label: 'Prefix', render: (r) => <span className="font-mono text-blue-400">{r.prefix}</span> },
    { key: 'next_value', label: 'Next Value', render: (r) => <span className="font-mono">{r.next_value}</span> },
    { key: 'padding', label: 'Padding', render: (r) => <span className="font-mono">{r.padding}</span> },
    {
      key: 'preview',
      label: 'Next Preview',
      render: (r) => (
        <span className="font-mono text-emerald-400">
          {r.prefix}
          {String(r.next_value).padStart(r.padding, '0')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (r) =>
        can('numbering', 'edit') ? (
          <button onClick={() => openEdit(r)} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-100">
            <Edit2 className="h-3.5 w-3.5" />
          </button>
        ) : null,
    },
  ];

  const exportCols = [
    { key: 'type', label: 'Type' },
    { key: 'financial_year', label: 'FY' },
    { key: 'prefix', label: 'Prefix' },
    { key: 'next_value', label: 'Next Value' },
    { key: 'padding', label: 'Padding' },
  ];

  const cardBg = theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Hash className="h-6 w-6 text-blue-500" />
            Document Numbering Series
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-144 · Financial-year aware sequential numbering for leads, quotations, bookings, invoices, receipts, vouchers.</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToExcelCSV('just-tours-numbering', exportCols, rows)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button onClick={() => exportToPDF('Numbering Series', 'just-tours-numbering', exportCols, rows)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-xs flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('numbering', 'create') && (
            <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5">
              <Plus className="h-4 w-4" /> Add Series
            </button>
          )}
        </div>
      </div>

      <DataTable columns={columns} data={rows} isLoading={isLoading} isError={isError} onRetry={refetch} totalRecords={rows.length} theme={theme} />

      {modalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold font-display">{editing ? 'Edit Sequence' : 'New Sequence'}</h3>
              <button onClick={() => setModalOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Type <span className="text-rose-400">*</span></label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as any })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                  <option value="lead">Lead</option>
                  <option value="quotation">Quotation</option>
                  <option value="booking">Booking</option>
                  <option value="invoice">Invoice</option>
                  <option value="receipt">Receipt</option>
                  <option value="voucher">Voucher</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Financial Year (YYYY-YY) <span className="text-rose-400">*</span></label>
                <input required value={form.financial_year} onChange={(e) => setForm({ ...form, financial_year: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Prefix <span className="text-rose-400">*</span></label>
                <input required value={form.prefix} onChange={(e) => setForm({ ...form, prefix: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Next Value</label>
                  <input type="number" min={1} required value={form.next_value} onChange={(e) => setForm({ ...form, next_value: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Padding</label>
                  <input type="number" min={2} max={10} required value={form.padding} onChange={(e) => setForm({ ...form, padding: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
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
