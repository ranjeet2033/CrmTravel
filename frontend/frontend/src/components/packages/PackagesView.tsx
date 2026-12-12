import React, { useState } from 'react';
import { Package as PackageIcon, Plus, Search, Download, FileText, Eye, Calculator, Copy, ArrowUp, ArrowDown, X } from 'lucide-react';
import { jsPDF } from 'jspdf';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  PackageRecord,
  useAddPackageCostMutation,
  useAddPackageDayMutation,
  useCalculatePackageMutation,
  useClonePackageMutation,
  useCreatePackageMutation,
  usePackageDetailQuery,
  usePackagePreviewQuery,
  usePackagesQuery,
  useReorderPackageDaysMutation,
  useUpdatePackageMutation,
} from '../../api/useStep6Api';
import { useTaxCodesQuery } from '../../api/useStep11Api';
import { useAuthStore } from '../../store/authStore';
import { formatINR } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

export default function PackagesView() {
  const { theme, can, addToast } = useAuthStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({
    package_code: '',
    name: '',
    category: 'domestic' as 'domestic' | 'international',
    duration_days: 4,
    duration_nights: 3,
    hotel_category: '4_star',
    meal_plan: 'CP',
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);

  // Day form
  const [dayNo, setDayNo] = useState(1);
  const [dayTitle, setDayTitle] = useState('');
  const [dayMeals, setDayMeals] = useState('Breakfast');
  const [dayDesc, setDayDesc] = useState('');

  // Cost form
  const [svcType, setSvcType] = useState('hotel');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcQty, setSvcQty] = useState('1');
  const [svcUnit, setSvcUnit] = useState('room');
  const [svcNights, setSvcNights] = useState(1);
  const [svcCost, setSvcCost] = useState('0.00');
  const [svcTaxCodeId, setSvcTaxCodeId] = useState('');

  // Pricing inputs
  const [markup, setMarkup] = useState('');
  const [discount, setDiscount] = useState('');
  const [commission, setCommission] = useState('');

  const { data: listRes, isLoading, isError, refetch } = usePackagesQuery({
    search: search || undefined,
    category: catFilter || undefined,
    page,
    page_size: 20,
  });
  const { data: detailRes } = usePackageDetailQuery(selectedId);
  const { data: previewRes } = usePackagePreviewQuery(previewId);
  const { data: taxCodesRes } = useTaxCodesQuery();
  const taxCodes = taxCodesRes?.data || [];

  const createMut = useCreatePackageMutation();
  const updateMut = useUpdatePackageMutation();
  const addDayMut = useAddPackageDayMutation();
  const reorderMut = useReorderPackageDaysMutation();
  const addCostMut = useAddPackageCostMutation();
  const calcMut = useCalculatePackageMutation();
  const cloneMut = useClonePackageMutation();

  const packages = listRes?.data || [];
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const preview = previewRes?.data;
  const canSeeCosts = can('packages', 'reveal');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createMut.mutateAsync(form);
      setFormOpen(false);
      setSelectedId(res.data.id);
      addToast('Package created.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create package', 'error');
    }
  };

  const handleMoveDay = async (idx: number, dir: -1 | 1) => {
    if (!detail) return;
    const ids = detail.days.map((d) => d.id);
    const target = idx + dir;
    if (target < 0 || target >= ids.length) return;
    const copy = [...ids];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    await reorderMut.mutateAsync({ id: detail.id, day_ids: copy });
    addToast('Itinerary days reordered.', 'info');
  };

  const downloadClientPdf = () => {
    if (!preview) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(preview.name, 14, 18);
    doc.setFontSize(10);
    doc.text(`${preview.package_code} · ${preview.duration_days}D/${preview.duration_nights}N · ${preview.category.toUpperCase()}`, 14, 25);
    doc.text(`Package Price: ${formatINR(preview.selling_price)}`, 14, 32);

    let y = 42;
    preview.days.forEach((d) => {
      if (y > 270) { doc.addPage(); y = 18; }
      doc.setFont('helvetica', 'bold');
      doc.text(`Day ${d.day_no}: ${d.title || ''}`, 14, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      if (d.description) {
        doc.text(d.description.slice(0, 95), 14, y);
        y += 6;
      }
      y += 3;
    });
    doc.save(`${preview.package_code}-itinerary.pdf`);
  };

  const columns: ColumnDef<PackageRecord>[] = [
    { key: 'package_code', label: 'Code', render: (p) => <span className="font-mono font-semibold text-blue-400">{p.package_code}</span> },
    {
      key: 'name',
      label: 'Package',
      render: (p) => (
        <div>
          <div className="font-semibold">{p.name}</div>
          <div className="text-[11px] text-slate-400 capitalize">{p.category} · {p.duration_days}D/{p.duration_nights}N</div>
        </div>
      ),
    },
    { key: 'selling_price', label: 'Selling Price', render: (p) => <MoneyText value={p.selling_price} className="font-bold text-emerald-400" /> },
    { key: 'status', label: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (p) => (
        <div className="flex items-center justify-end gap-1">
          <button type="button" onClick={() => setSelectedId(p.id)} title="Open Builder" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-blue-400 cursor-pointer">
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => setPreviewId(p.id)} title="Client Preview" className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-emerald-400 cursor-pointer">
            <FileText className="h-3.5 w-3.5" />
          </button>
          {can('packages', 'create') && (
            <button
              type="button"
              onClick={async () => {
                await cloneMut.mutateAsync({ id: p.id, package_code: `${p.package_code}-C${Math.floor(Math.random() * 90 + 10)}` });
                addToast('Package cloned.', 'success');
              }}
              title="Clone"
              className="p-1.5 rounded-lg hover:bg-slate-800/60 text-slate-400 hover:text-amber-400 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const exportCols = [
    { key: 'package_code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category' },
    { key: 'selling_price', label: 'Selling Price (INR)', accessor: (p: PackageRecord) => formatINR(p.selling_price) },
    { key: 'status', label: 'Status' },
  ];

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <PackageIcon className="h-6 w-6 text-blue-500" />
            Packages & Itinerary Builder
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-040..042 · Day-wise itineraries, server-side bcmath costing, and client-safe PDF preview.</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => exportToExcelCSV('just-tours-packages', exportCols, packages)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button type="button" onClick={() => exportToPDF('Packages', 'just-tours-packages', exportCols, packages)} className="px-3 py-2 rounded-xl border border-slate-800 bg-slate-900 text-slate-200 text-xs flex items-center gap-1.5 cursor-pointer">
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('packages', 'create') && (
            <button type="button" onClick={() => setFormOpen(true)} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
              <Plus className="h-4 w-4" /> Add Package
            </button>
          )}
        </div>
      </div>

      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-2 ${cardBg}`}>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search package code or name..." className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
        </div>
        <select value={catFilter} onChange={(e) => { setCatFilter(e.target.value); setPage(1); }} className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}>
          <option value="">All Categories</option>
          <option value="domestic">Domestic</option>
          <option value="international">International</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={packages}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        onPageChange={setPage}
        theme={theme}
      />

      {/* Create Package Modal */}
      {formOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold font-display">New Package</h2>
              <button type="button" onClick={() => setFormOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Package Code" required>
                  <input required value={form.package_code} onChange={(e) => setForm({ ...form, package_code: e.target.value.toUpperCase() })} placeholder="PKG-GOA-04" className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Category" required>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as 'domestic' | 'international' })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                  </select>
                </FormField>
                <FormField label="Package Name" required className="col-span-2">
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`} />
                </FormField>
                <FormField label="Days" required>
                  <input type="number" min={1} required value={form.duration_days} onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
                <FormField label="Nights" required>
                  <input type="number" min={0} required value={form.duration_nights} onChange={(e) => setForm({ ...form, duration_nights: Number(e.target.value) })} className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`} />
                </FormField>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 text-xs text-slate-400">Cancel</button>
                <button type="submit" className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Package Builder Drawer */}
      {selectedId && detail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-3xl h-full border-l p-6 flex flex-col overflow-y-auto space-y-6 ${cardBg}`}>
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-bold font-display">{detail.name}</h2>
                <p className="text-xs font-mono text-slate-400">
                  {detail.package_code} · {detail.duration_days}D/{detail.duration_nights}N · Selling: <MoneyText value={detail.selling_price} className="text-emerald-400 font-bold" />
                </p>
              </div>
              <div className="flex items-center gap-2">
                {can('packages', 'edit') && (
                  <button type="button" onClick={() => updateMut.mutate({ id: detail.id, payload: { status: 'active' } })} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer">
                    Save Active
                  </button>
                )}
                <button type="button" onClick={() => setSelectedId(null)}><X className="h-4 w-4" /></button>
              </div>
            </div>

            {/* Day Builder */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Itinerary Days ({detail.days.length})</h3>
              {can('packages', 'edit') && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await addDayMut.mutateAsync({
                        id: detail.id,
                        payload: { day_no: dayNo, title: dayTitle, meals: dayMeals, description: dayDesc },
                      });
                      setDayNo(dayNo + 1); setDayTitle(''); setDayDesc('');
                      addToast('Day added.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Failed to add day', 'error');
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-3 rounded-xl border border-slate-800 text-xs"
                >
                  <input type="number" min={1} required value={dayNo} onChange={(e) => setDayNo(Number(e.target.value))} placeholder="Day #" className={`px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input required value={dayTitle} onChange={(e) => setDayTitle(e.target.value)} placeholder="Day Title" className={`px-2.5 py-1.5 rounded-lg border ${inputBg}`} />
                  <input value={dayMeals} onChange={(e) => setDayMeals(e.target.value)} placeholder="Meals" className={`px-2.5 py-1.5 rounded-lg border ${inputBg}`} />
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold">Add Day</button>
                  <input value={dayDesc} onChange={(e) => setDayDesc(e.target.value)} placeholder="Day description / sightseeing..." className={`sm:col-span-4 px-2.5 py-1.5 rounded-lg border ${inputBg}`} />
                </form>
              )}

              {detail.days.map((d, idx) => (
                <div key={d.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold">Day {d.day_no}: {d.title || 'Itinerary'}</div>
                    {d.description && <div className="text-slate-400">{d.description}</div>}
                  </div>
                  {can('packages', 'edit') && (
                    <div className="flex gap-1">
                      <button type="button" onClick={() => handleMoveDay(idx, -1)} className="p-1 rounded hover:bg-slate-800"><ArrowUp className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => handleMoveDay(idx, 1)} className="p-1 rounded hover:bg-slate-800"><ArrowDown className="h-3.5 w-3.5" /></button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Costing & Pricing (only visible with packages.reveal) */}
            {canSeeCosts && (
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Server-Side Costing & Margin</h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await addCostMut.mutateAsync({
                      id: detail.id,
                      payload: { service_type: svcType, description: svcDesc, quantity: svcQty, unit: svcUnit, nights_days: svcNights, unit_cost: svcCost, tax_code_id: svcTaxCodeId || undefined },
                    });
                    setSvcDesc('');
                    addToast('Service cost added & totals recalculated.', 'success');
                  }}
                  className="grid grid-cols-2 sm:grid-cols-6 gap-2 p-3 rounded-xl border border-slate-800 text-xs"
                >
                  <select value={svcType} onChange={(e) => setSvcType(e.target.value)} className={`px-2 py-1.5 rounded-lg border ${inputBg}`}>
                    <option value="hotel">Hotel</option>
                    <option value="transport">Transport</option>
                    <option value="flight">Flight</option>
                    <option value="activity">Activity</option>
                  </select>
                  <input required placeholder="Description" value={svcDesc} onChange={(e) => setSvcDesc(e.target.value)} className={`sm:col-span-2 px-2 py-1.5 rounded-lg border ${inputBg}`} />
                  <input required type="number" step="0.01" placeholder="Qty" value={svcQty} onChange={(e) => setSvcQty(e.target.value)} className={`px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input required type="number" step="0.01" placeholder="Unit INR" value={svcCost} onChange={(e) => setSvcCost(e.target.value)} className={`px-2 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <select value={svcTaxCodeId} onChange={(e) => setSvcTaxCodeId(e.target.value)} className={`px-2 py-1.5 rounded-lg border ${inputBg}`}>
                    <option value="">Tax Code (Optional)</option>
                    {taxCodes.map((tc) => (
                      <option key={tc.id} value={tc.id}>{tc.code} ({tc.rate}%)</option>
                    ))}
                  </select>
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold">Add Cost</button>
                </form>

                {(detail.services || []).map((s) => (
                  <div key={s.id} className="p-2.5 rounded-xl border border-slate-800/60 flex justify-between text-xs">
                    <span>{s.description} ({s.quantity} x {s.nights_days} @ <MoneyText value={s.unit_cost} />)</span>
                    <MoneyText value={s.total_cost} className="font-semibold" />
                  </div>
                ))}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 rounded-xl border border-slate-800 text-xs">
                  <input placeholder="Markup INR" value={markup} onChange={(e) => setMarkup(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input placeholder="Discount INR" value={discount} onChange={(e) => setDiscount(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <input placeholder="Commission INR" value={commission} onChange={(e) => setCommission(e.target.value)} className={`px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`} />
                  <button
                    type="button"
                    onClick={async () => {
                      await calcMut.mutateAsync({
                        id: detail.id,
                        payload: {
                          ...(markup ? { markup } : {}),
                          ...(discount ? { discount } : {}),
                          ...(commission ? { commission } : {}),
                        },
                      });
                      addToast('Calculated via server bcmath.', 'success');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Calculator className="h-3.5 w-3.5" /> Calculate
                  </button>
                </div>

                {detail.totals && (
                  <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs">
                    <div><div className="text-slate-400">Base Cost</div><MoneyText value={detail.totals.base_cost} className="font-bold" /></div>
                    <div><div className="text-slate-400">Selling Price</div><MoneyText value={detail.totals.selling_price} className="font-bold text-emerald-400" /></div>
                    <div><div className="text-slate-400">Gross Margin</div><MoneyText value={detail.totals.gross_margin} className="font-bold text-blue-400" /></div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Client Preview Modal (NO internal costs) */}
      {previewId && preview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl max-h-[85vh] flex flex-col ${cardBg}`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold font-display">{preview.name}</h2>
                <p className="text-xs text-slate-400">{preview.package_code} · <MoneyText value={preview.selling_price} className="text-emerald-400 font-bold" /></p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={downloadClientPdf} className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold flex items-center gap-1">
                  <Download className="h-3.5 w-3.5" /> Client PDF
                </button>
                <button type="button" onClick={() => setPreviewId(null)}><X className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="py-4 space-y-3 overflow-y-auto text-xs">
              {preview.days.map((d) => (
                <div key={d.id} className="p-3 rounded-xl border border-slate-800">
                  <div className="font-bold">Day {d.day_no}: {d.title || 'Itinerary'}</div>
                  {d.description && <p className="text-slate-400 mt-1">{d.description}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
