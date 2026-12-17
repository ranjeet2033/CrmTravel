import React, { useEffect, useMemo, useState } from 'react';
import { Hash, Plus, Edit2, Download, FileText, X, Search } from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import {
  useCreateNumberingMutation,
  useNumberingQuery,
  useUpdateNumberingMutation,
} from '../../api/useFoundationApi';
import { NumberSequenceRecord } from '../../api/justToursClient';
import { useAuthStore } from '../../store/authStore';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

const TYPE_PREFIX_MAP: Record<string, string> = {
  lead: 'LD',
  quotation: 'QT',
  booking: 'BK',
  invoice: 'INV',
  receipt: 'RCP',
  voucher: 'VCH',
};

export default function NumberingView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const { data: res, isLoading, isError, refetch } = useNumberingQuery();
  const createMut = useCreateNumberingMutation();
  const updateMut = useUpdateNumberingMutation();

  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NumberSequenceRecord | null>(null);
  const [form, setForm] = useState({
    type: 'lead' as NumberSequenceRecord['type'],
    financial_year: '2026-27',
    prefix: 'JT/LD/26-27/',
    next_value: 1,
    padding: 4,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const rows = res?.data || [];
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.type.toLowerCase().includes(q) ||
        r.financial_year.toLowerCase().includes(q) ||
        r.prefix.toLowerCase().includes(q)
    );
  }, [rows, search]);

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
    if (!/^\d{4}-\d{2}$/.test(form.financial_year.trim())) {
      addToast('Financial Year must follow YYYY-YY format (e.g. 2026-27).', 'error');
      return;
    }
    try {
      const payload = {
        ...form,
        financial_year: form.financial_year.trim(),
        prefix: form.prefix.trim(),
      };
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, payload });
        addToast('Numbering series updated.', 'success');
      } else {
        await createMut.mutateAsync(payload);
        addToast('Numbering series created.', 'success');
      }
      setModalOpen(false);
    } catch (err: any) {
      addToast(err.message || 'Failed to save numbering series', 'error');
    }
  };

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900 shadow-sm';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const borderCol = isDark ? 'border-slate-800' : 'border-slate-200';
  const subtleBtn = isDark
    ? 'border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-200'
    : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-700';

  const columns: ColumnDef<NumberSequenceRecord>[] = [
    {
      key: 'type',
      label: 'Series Type',
      render: (r) => <span className={`capitalize font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{r.type}</span>,
    },
    {
      key: 'financial_year',
      label: 'Financial Year',
      render: (r) => <span className={`font-mono whitespace-nowrap ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{r.financial_year}</span>,
    },
    {
      key: 'prefix',
      label: 'Prefix',
      render: (r) => <span className={`font-mono ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{r.prefix}</span>,
    },
    { key: 'next_value', label: 'Next Value', render: (r) => <span className="font-mono">{r.next_value}</span> },
    { key: 'padding', label: 'Padding', render: (r) => <span className="font-mono">{r.padding}</span> },
    {
      key: 'preview',
      label: 'Next Preview',
      render: (r) => (
        <span className={`font-mono font-medium whitespace-nowrap ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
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
          <button
            type="button"
            onClick={() => openEdit(r)}
            title="Edit sequence"
            className={`p-1.5 rounded-lg ${
              isDark ? 'hover:bg-slate-800 text-slate-400 hover:text-slate-100' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'
            }`}
          >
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
    {
      key: 'preview',
      label: 'Next Preview',
      accessor: (r: NumberSequenceRecord) => `${r.prefix}${String(r.next_value).padStart(r.padding, '0')}`,
    },
  ];

  const livePreview = `${form.prefix}${String(Math.max(1, form.next_value || 1)).padStart(Math.max(2, form.padding || 4), '0')}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Hash className="h-6 w-6 text-blue-500" />
            Document Numbering Series
          </h1>
          <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            SCR-144 · Financial-year aware sequential numbering for leads, quotations, bookings, invoices, receipts, vouchers.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => exportToExcelCSV('just-tours-numbering', exportCols, filteredRows)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}>
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button onClick={() => exportToPDF('Numbering Series', 'just-tours-numbering', exportCols, filteredRows)} className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-1.5 ${subtleBtn}`}>
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('numbering', 'create') && (
            <button onClick={openCreate} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5">
              <Plus className="h-4 w-4" /> Add Series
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
            placeholder="Filter by type, FY, or prefix..."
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
              <h3 className="text-base font-bold font-display">{editing ? 'Edit Sequence' : 'New Sequence'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 rounded hover:bg-slate-500/20">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Type <span className="text-rose-500">*</span></label>
                <select
                  value={form.type}
                  onChange={(e) => {
                    const nextType = e.target.value as NumberSequenceRecord['type'];
                    const fyShort = form.financial_year.length >= 7 ? form.financial_year.slice(2) : '26-27';
                    setForm((prev) => ({
                      ...prev,
                      type: nextType,
                      prefix: editing ? prev.prefix : `JT/${TYPE_PREFIX_MAP[nextType] || 'DOC'}/${fyShort}/`,
                    }));
                  }}
                  className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                >
                  <option value="lead">Lead</option>
                  <option value="quotation">Quotation</option>
                  <option value="booking">Booking</option>
                  <option value="invoice">Invoice</option>
                  <option value="receipt">Receipt</option>
                  <option value="voucher">Voucher</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Financial Year (YYYY-YY) <span className="text-rose-500">*</span></label>
                <input
                  required
                  placeholder="2026-27"
                  value={form.financial_year}
                  onChange={(e) => setForm({ ...form, financial_year: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Prefix <span className="text-rose-500">*</span></label>
                <input
                  required
                  value={form.prefix}
                  onChange={(e) => setForm({ ...form, prefix: e.target.value })}
                  className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Next Value</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.next_value}
                    onChange={(e) => setForm({ ...form, next_value: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Padding</label>
                  <input
                    type="number"
                    min={2}
                    max={10}
                    required
                    value={form.padding}
                    onChange={(e) => setForm({ ...form, padding: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                  />
                </div>
              </div>
              <div
                className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${
                  isDark ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Next Number Preview</span>
                <span className={`font-mono font-semibold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>{livePreview}</span>
              </div>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCol}`}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className={`px-3 py-1.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}
                >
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
    </div>
  );
}
