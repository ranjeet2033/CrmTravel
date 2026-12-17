import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { amountInWordsINR, generateInvoicePdf } from '../../utils/pdfDocuments';
import {
  FileText,
  Receipt,
  Percent,
  FileSpreadsheet,
  Plus,
  CheckCircle2,
  ShieldCheck,
  Download,
  Printer,
  AlertTriangle,
  RotateCcw,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  PurchaseInvoiceRecord,
  SalesInvoiceRecord,
  TaxCodeRecord,
  TaxTransactionRecord,
  useCreateInvoiceMutation,
  useCreatePurchaseInvoiceMutation,
  useCreateTaxCodeMutation,
  useGstRegisterQuery,
  useGstr1WorkingQuery,
  useInvoicesQuery,
  useItcReviewMutation,
  usePostInvoiceMutation,
  usePostPurchaseInvoiceMutation,
  usePurchaseInvoicesQuery,
  useTaxCodesQuery,
  useUpdateTaxCodeMutation,
  useValidateInvoiceMutation,
} from '../../api/useStep11Api';
import { useAgentsQuery, useCustomersQuery } from '../../api/useStep3Api';
import { useVendorsQuery } from '../../api/useStep4Api';
import { useBookingsQuery } from '../../api/useStep8Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR } from '../../utils/formatters';

type GstTab = 'sales_invoices' | 'purchase_invoices' | 'gst_registers' | 'gst_setup';

export default function GstInvoicingView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<GstTab>('sales_invoices');

  const cardClass = isDark
    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-100'
    : 'bg-white border border-slate-200 rounded-xl p-5 text-slate-900 shadow-sm';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';

  // Queries
  const [invPage, setInvPage] = useState(1);
  const [selectedInvoice, setSelectedInvoice] = useState<SalesInvoiceRecord | null>(null);
  const { data: taxCodesRes, isLoading: loadingTaxCodes } = useTaxCodesQuery();
  const { data: invoicesRes, isLoading: loadingInvoices } = useInvoicesQuery(invPage);
  const { data: purchaseRes, isLoading: loadingPurchase } = usePurchaseInvoicesQuery();
  const { data: gstRegRes, isLoading: loadingGstReg } = useGstRegisterQuery();
  const { data: gstr1Res } = useGstr1WorkingQuery();
  const { data: customersRes } = useCustomersQuery({ page_size: 100 });
  const { data: agentsRes } = useAgentsQuery({ page_size: 100 });
  const { data: vendorsRes } = useVendorsQuery({ page_size: 100 });
  const { data: bookingsRes } = useBookingsQuery({ page_size: 100 });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedInvoice) setSelectedInvoice(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedInvoice]);

  const taxCodes = taxCodesRes?.data || [];
  const invoices = invoicesRes?.data || [];
  const purchaseInvoices = purchaseRes?.data || [];
  const gstReg = gstRegRes?.data;
  const gstr1Rows = gstr1Res?.data || [];
  const customers = customersRes?.data || [];
  const agents = agentsRes?.data || [];
  const vendors = vendorsRes?.data || [];
  const bookings = bookingsRes?.data || [];

  // Mutations
  const createTaxCodeMut = useCreateTaxCodeMutation();
  const updateTaxCodeMut = useUpdateTaxCodeMutation();
  const createInvoiceMut = useCreateInvoiceMutation();
  const validateInvoiceMut = useValidateInvoiceMutation();
  const postInvoiceMut = usePostInvoiceMutation();
  const createPurchaseMut = useCreatePurchaseInvoiceMutation();
  const itcReviewMut = useItcReviewMutation();
  const postPurchaseMut = usePostPurchaseInvoiceMutation();

  // SCR-146 Tax Code form state
  const [tcCode, setTcCode] = useState('');
  const [tcSac, setTcSac] = useState('998552');
  const [tcRate, setTcRate] = useState('5.00');
  const [tcCategory, setTcCategory] = useState('tour_operator');
  const [tcFrom, setTcFrom] = useState(() => new Date().toISOString().slice(0, 10));
  const [tcTo, setTcTo] = useState('');

  // ACC-010 Sales Invoice form state
  const [invType, setInvType] = useState<'tax_invoice' | 'bill_of_supply' | 'credit_note'>('tax_invoice');
  const [invDate, setInvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invDueDate, setInvDueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invBookingId, setInvBookingId] = useState('');
  const [invCustomerId, setInvCustomerId] = useState('');
  const [invAgentId, setInvAgentId] = useState('');
  const [invPos, setInvPos] = useState('27');
  const [invItems, setInvItems] = useState([{ description: 'Tour Package Services', qty: '1', rate: '10000.00', tax_code_id: '' }]);
  const [validationResult, setValidationResult] = useState<{ invoiceId: string; valid: boolean; errors: string[] } | null>(null);

  // ACC-011 Purchase Invoice form state
  const [piVendorId, setPiVendorId] = useState('');
  const [piSupplierInvNo, setPiSupplierInvNo] = useState('');
  const [piDate, setPiDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [piPos, setPiPos] = useState('27');
  const [piDesc, setPiDesc] = useState('Hotel / Transport Supplier Bill');
  const [piTaxable, setPiTaxable] = useState('5000.00');
  const [piTaxCodeId, setPiTaxCodeId] = useState('');

  const handleBookingSelect = (bookingId: string) => {
    setInvBookingId(bookingId);
    const bk = bookings.find((b) => b.id === bookingId);
    if (bk) {
      setInvCustomerId(bk.customer_id || '');
      setInvAgentId(bk.agent_id || '');
      setInvItems([
        {
          description: `Tour Booking ${bk.booking_no}`,
          qty: '1',
          rate: bk.selling_value || '0.00',
          tax_code_id: invItems[0]?.tax_code_id || taxCodes[0]?.id || '',
        },
      ]);
    }
  };

  const handleCreateTaxCode = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTaxCodeMut.mutateAsync({
        code: tcCode.trim(),
        sac: tcSac.trim(),
        rate: tcRate,
        supply_category: tcCategory,
        effective_from: tcFrom,
        effective_to: tcTo || null,
        ca_approved: false,
      });
      setTcCode('');
      addToast('Tax code created (awaiting CA approval).', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to create tax code', 'error');
    }
  };

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInvoiceMut.mutateAsync({
        invoice_type: invType,
        invoice_date: invDate,
        due_date: invDueDate || invDate,
        customer_id: invCustomerId || null,
        agent_id: invAgentId || null,
        booking_id: invBookingId || null,
        place_of_supply: invPos,
        items: invItems.map((it) => ({
          ...it,
          tax_code_id: it.tax_code_id || taxCodes[0]?.id || '',
        })),
      });
      addToast('Draft invoice created.', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to create invoice', 'error');
    }
  };

  const handleValidateInvoice = async (inv: SalesInvoiceRecord) => {
    try {
      const res = await validateInvoiceMut.mutateAsync(inv.id);
      setValidationResult({ invoiceId: inv.id, ...res.data });
      if (res.data.valid) {
        addToast('Invoice passed validation checks.', 'success');
      } else {
        addToast(res.data.errors.join(', '), 'error');
      }
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Validation failed', 'error');
    }
  };

  const handlePostInvoice = async (inv: SalesInvoiceRecord) => {
    try {
      await postInvoiceMut.mutateAsync(inv.id);
      setValidationResult(null);
      addToast('Invoice posted to General Ledger & GST Register.', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to post invoice', 'error');
    }
  };

  const handleCreateCreditNote = (inv: SalesInvoiceRecord) => {
    setInvType('credit_note');
    setInvCustomerId(inv.customer_id || '');
    setInvAgentId(inv.agent_id || '');
    setInvBookingId(inv.booking_id || '');
    setInvPos(inv.place_of_supply);
    setInvItems(
      inv.items.map((it) => ({
        description: `Credit Note for ${inv.invoice_no || inv.id}: ${it.description}`,
        qty: it.qty,
        rate: it.rate,
        tax_code_id: it.tax_code_id,
      })),
    );
    addToast(`Pre-filled Credit Note draft from ${inv.invoice_no || 'invoice'}.`, 'info');
  };

  const handleDownloadInvoicePdf = (inv: SalesInvoiceRecord) => {
    generateInvoicePdf(inv);
  };

  const handleCreatePurchaseInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createPurchaseMut.mutateAsync({
        vendor_id: piVendorId,
        supplier_invoice_no: piSupplierInvNo.trim(),
        invoice_date: piDate,
        place_of_supply: piPos,
        items: [
          {
            description: piDesc.trim(),
            taxable_value: piTaxable,
            tax_code_id: piTaxCodeId || taxCodes[0]?.id || '',
          },
        ],
      });
      setPiSupplierInvNo('');
      addToast('Purchase invoice recorded (ITC pending review).', 'success');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to create purchase invoice', 'error');
    }
  };

  const invoiceColumns: ColumnDef<SalesInvoiceRecord>[] = [
    {
      key: 'invoice_no',
      header: 'Invoice #',
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelectedInvoice(r)}
          className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
        >
          {r.invoice_no || 'DRAFT'}
        </button>
      ),
    },
    {
      key: 'invoice_date',
      header: 'Date',
      render: (r) => <span className="text-xs font-mono whitespace-nowrap">{formatDate(r.invoice_date)}</span>,
    },
    {
      key: 'party',
      header: 'Customer / Agent',
      render: (r) => <span>{r.agent?.trading_name || r.customer?.name || '—'}</span>,
    },
    {
      key: 'place_of_supply',
      header: 'PoS',
      render: (r) => <span className="font-mono text-xs">{r.place_of_supply}</span>,
    },
    {
      key: 'taxable_total',
      header: 'Taxable',
      render: (r) => <MoneyText amount={r.taxable_total} />,
    },
    {
      key: 'tax_total',
      header: 'GST',
      render: (r) => <MoneyText amount={r.tax_total} />,
    },
    {
      key: 'grand_total',
      header: 'Grand Total',
      render: (r) => <MoneyText amount={r.grand_total} className="font-semibold" />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedInvoice(r)}
            title="View Line Items"
            className={`px-2 py-1 text-xs rounded inline-flex items-center gap-1 cursor-pointer ${
              isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Eye className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => handleDownloadInvoicePdf(r)}
            className={`px-2 py-1 text-xs rounded inline-flex items-center gap-1 cursor-pointer ${
              isDark ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            <Download className="w-3 h-3" /> PDF
          </button>
          {r.status === 'draft' && can('invoices', 'post') && (
            <>
              <button
                type="button"
                disabled={validateInvoiceMut.isPending}
                onClick={() => handleValidateInvoice(r)}
                className="px-2 py-1 text-xs rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 hover:bg-amber-500/25 font-semibold cursor-pointer disabled:opacity-50"
              >
                Validate
              </button>
              <button
                type="button"
                disabled={postInvoiceMut.isPending}
                onClick={() => handlePostInvoice(r)}
                className="px-2 py-1 text-xs rounded bg-blue-600 text-white hover:bg-blue-500 inline-flex items-center gap-1 font-semibold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-3 h-3" /> Post
              </button>
            </>
          )}
          {r.status === 'posted' && r.invoice_type !== 'credit_note' && (
            <button
              type="button"
              onClick={() => handleCreateCreditNote(r)}
              className="px-2 py-1 text-xs rounded bg-purple-600/15 text-purple-700 dark:text-purple-300 hover:bg-purple-600/25 font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Credit Note
            </button>
          )}
        </div>
      ),
    },
  ];

  const purchaseColumns: ColumnDef<PurchaseInvoiceRecord>[] = [
    {
      key: 'supplier_invoice_no',
      header: 'Supplier Inv #',
      render: (r) => <span className="font-mono text-xs">{r.supplier_invoice_no}</span>,
    },
    {
      key: 'vendor',
      header: 'Vendor',
      render: (r) => <span>{r.vendor?.name || r.vendor_id}</span>,
    },
    {
      key: 'invoice_date',
      header: 'Date',
      render: (r) => <span className="text-xs">{formatDate(r.invoice_date)}</span>,
    },
    {
      key: 'taxable_total',
      header: 'Taxable',
      render: (r) => <MoneyText amount={r.taxable_total} />,
    },
    {
      key: 'tax_total',
      header: 'GST',
      render: (r) => <MoneyText amount={r.tax_total} />,
    },
    {
      key: 'grand_total',
      header: 'Total',
      render: (r) => <MoneyText amount={r.grand_total} />,
    },
    {
      key: 'itc_status',
      header: 'ITC Status',
      render: (r) => <StatusBadge status={r.itc_status} />,
    },
    {
      key: 'status',
      header: 'Posting',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          {r.status === 'draft' && (
            <>
              <button
                type="button"
                disabled={itcReviewMut.isPending}
                onClick={async () => {
                  try {
                    await itcReviewMut.mutateAsync({ id: r.id, itc_status: 'eligible' });
                    addToast('Marked ITC Eligible.', 'success');
                  } catch (err) {
                    addToast(err instanceof Error ? err.message : 'ITC update failed', 'error');
                  }
                }}
                className="px-2 py-1 text-xs rounded bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600/25 font-semibold cursor-pointer disabled:opacity-50"
              >
                ITC Eligible
              </button>
              <button
                type="button"
                disabled={itcReviewMut.isPending}
                onClick={async () => {
                  try {
                    await itcReviewMut.mutateAsync({ id: r.id, itc_status: 'ineligible' });
                    addToast('Marked ITC Ineligible.', 'info');
                  } catch (err) {
                    addToast(err instanceof Error ? err.message : 'ITC update failed', 'error');
                  }
                }}
                className="px-2 py-1 text-xs rounded bg-rose-600/15 text-rose-700 dark:text-rose-400 hover:bg-rose-600/25 font-semibold cursor-pointer disabled:opacity-50"
              >
                ITC Ineligible
              </button>
              <button
                type="button"
                disabled={postPurchaseMut.isPending}
                onClick={async () => {
                  try {
                    await postPurchaseMut.mutateAsync(r.id);
                    addToast('Purchase invoice posted.', 'success');
                  } catch (err) {
                    addToast(err instanceof Error ? err.message : 'Post failed', 'error');
                  }
                }}
                className="px-2 py-1 text-xs rounded bg-blue-600 text-white hover:bg-blue-500 font-semibold cursor-pointer disabled:opacity-50"
              >
                Post
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  const taxTxColumns: ColumnDef<TaxTransactionRecord>[] = [
    {
      key: 'source_type',
      header: 'Source',
      render: (r) => <StatusBadge status={r.source_type} />,
    },
    {
      key: 'tax_code',
      header: 'Tax Code / SAC',
      render: (r) => (
        <span className="font-mono text-xs">
          {r.tax_code?.code || '—'} ({r.tax_code?.sac || '—'} @ {r.tax_code?.rate || '0'}%)
        </span>
      ),
    },
    {
      key: 'taxable_value',
      header: 'Taxable',
      render: (r) => <MoneyText amount={r.taxable_value} />,
    },
    {
      key: 'cgst',
      header: 'CGST',
      render: (r) => <MoneyText amount={r.cgst} />,
    },
    {
      key: 'sgst',
      header: 'SGST',
      render: (r) => <MoneyText amount={r.sgst} />,
    },
    {
      key: 'igst',
      header: 'IGST',
      render: (r) => <MoneyText amount={r.igst} />,
    },
    {
      key: 'itc_eligible',
      header: 'ITC',
      render: (r) => (
        <span className={r.itc_eligible ? 'text-emerald-400 text-xs font-medium' : 'text-slate-400 text-xs'}>
          {r.source_type === 'purchase_invoice' ? (r.itc_eligible ? 'Eligible' : 'Ineligible') : 'Output'}
        </span>
      ),
    },
  ];

  const taxCodeColumns: ColumnDef<TaxCodeRecord>[] = [
    { key: 'code', header: 'Code', render: (r) => <span className="font-mono font-semibold">{r.code}</span> },
    { key: 'sac', header: 'SAC', render: (r) => <span className="font-mono text-xs">{r.sac}</span> },
    { key: 'rate', header: 'Rate %', render: (r) => <span className="font-mono">{r.rate}%</span> },
    { key: 'supply_category', header: 'Category', render: (r) => <span>{r.supply_category}</span> },
    {
      key: 'effective',
      header: 'Effective Window',
      render: (r) => (
        <span className="text-xs">
          {formatDate(r.effective_from)} → {r.effective_to ? formatDate(r.effective_to) : 'Open'}
        </span>
      ),
    },
    {
      key: 'ca_approved',
      header: 'CA Approval',
      render: (r) =>
        r.ca_approved ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" /> CA Approved
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <AlertTriangle className="w-3.5 h-3.5" /> Provisional (Awaiting CA)
          </span>
        ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) =>
        !r.ca_approved && can('company', 'edit') ? (
          <button
            type="button"
            disabled={updateTaxCodeMut.isPending}
            onClick={async () => {
              try {
                await updateTaxCodeMut.mutateAsync({ id: r.id, payload: { ca_approved: true } });
                addToast(`${r.code} marked CA approved.`, 'success');
              } catch (err) {
                addToast(err instanceof Error ? err.message : 'Approval failed', 'error');
              }
            }}
            className="px-2 py-1 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-500 font-semibold cursor-pointer disabled:opacity-50"
          >
            Approve
          </button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">GST & Invoicing</h1>
          <p className="text-sm text-slate-400">
            SCR-146 GST Setup · ACC-010 Sales Invoices · ACC-011 Purchase Invoices · ACC-012 GST Registers
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'sales_invoices', label: 'Sales Invoices', icon: FileText },
            { id: 'purchase_invoices', label: 'Purchase Invoices', icon: Receipt },
            { id: 'gst_registers', label: 'GST Registers', icon: FileSpreadsheet },
            { id: 'gst_setup', label: 'GST Setup (SCR-146)', icon: Percent },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as GstTab)}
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

      {tab === 'sales_invoices' && (
        <div className="space-y-6">
          {validationResult && (
            <div
              className={`p-4 rounded-xl border ${
                validationResult.valid
                  ? isDark
                    ? 'bg-emerald-950/30 border-emerald-700 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : isDark
                  ? 'bg-rose-950/30 border-rose-700 text-rose-300'
                  : 'bg-rose-50 border-rose-300 text-rose-900'
              }`}
            >
              <div className="font-semibold text-sm">
                Pre-Posting Validation ({validationResult.valid ? 'PASSED' : 'FAILED'})
              </div>
              {validationResult.errors.length > 0 && (
                <ul className="list-disc pl-5 text-xs mt-1">
                  {validationResult.errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {can('invoices', 'create') && (
            <form onSubmit={handleCreateInvoice} className={cardClass}>
              <h2 className="text-base font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-blue-500" /> New Sales Invoice / Credit Note
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
                <div>
                  <label className={labelClass}>Document Type</label>
                  <select value={invType} onChange={(e) => setInvType(e.target.value as 'tax_invoice' | 'bill_of_supply' | 'credit_note')} className={inputClass}>
                    <option value="tax_invoice">Tax Invoice</option>
                    <option value="bill_of_supply">Bill of Supply</option>
                    <option value="credit_note">Credit Note</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Booking (Optional)</label>
                  <select value={invBookingId} onChange={(e) => handleBookingSelect(e.target.value)} className={inputClass}>
                    <option value="">Direct / Unlinked</option>
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.booking_no}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Customer</label>
                  <select value={invCustomerId} onChange={(e) => { setInvCustomerId(e.target.value); if (e.target.value) setInvAgentId(''); }} className={inputClass}>
                    <option value="">— Select Customer —</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>B2B Agent</label>
                  <select value={invAgentId} onChange={(e) => { setInvAgentId(e.target.value); if (e.target.value) setInvCustomerId(''); }} className={inputClass}>
                    <option value="">— Select Agent —</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.trading_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Invoice Date</label>
                  <input type="date" value={invDate} onChange={(e) => setInvDate(e.target.value)} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Due Date</label>
                  <input type="date" value={invDueDate} onChange={(e) => setInvDueDate(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Place of Supply (2-digit State)</label>
                  <input type="text" maxLength={2} value={invPos} onChange={(e) => setInvPos(e.target.value)} className={inputClass} required />
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {invItems.map((it, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
                    <div className="md:col-span-4">
                      <label className={labelClass}>Description</label>
                      <input
                        type="text"
                        value={it.description}
                        onChange={(e) => setInvItems((prev) => prev.map((p, i) => (i === idx ? { ...p, description: e.target.value } : p)))}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelClass}>Qty</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={it.qty}
                        onChange={(e) => setInvItems((prev) => prev.map((p, i) => (i === idx ? { ...p, qty: e.target.value } : p)))}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className={labelClass}>Rate (INR)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={it.rate}
                        onChange={(e) => setInvItems((prev) => prev.map((p, i) => (i === idx ? { ...p, rate: e.target.value } : p)))}
                        className={inputClass}
                        required
                      />
                    </div>
                    <div className="md:col-span-3">
                      <label className={labelClass}>Tax Code (BR-013)</label>
                      <select
                        value={it.tax_code_id || taxCodes[0]?.id || ''}
                        onChange={(e) => setInvItems((prev) => prev.map((p, i) => (i === idx ? { ...p, tax_code_id: e.target.value } : p)))}
                        className={inputClass}
                        required
                      >
                        {taxCodes.map((tc) => (
                          <option key={tc.id} value={tc.id}>
                            {tc.code} ({tc.rate}% · SAC {tc.sac})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="md:col-span-1 flex justify-end pb-1">
                      {invItems.length > 1 && (
                        <button
                          type="button"
                          title="Remove Line"
                          onClick={() => setInvItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="p-2 rounded-lg hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setInvItems((prev) => [
                      ...prev,
                      { description: 'Additional Service', qty: '1', rate: '0.00', tax_code_id: taxCodes[0]?.id || '' },
                    ])
                  }
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Line Item
                </button>
                <button
                  type="submit"
                  disabled={createInvoiceMut.isPending}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer"
                >
                  {createInvoiceMut.isPending ? 'Creating...' : 'Save Draft Invoice'}
                </button>
              </div>
            </form>
          )}

          <div className={cardClass}>
            <DataTable
              title="Sales Invoices (ACC-010)"
              data={invoices}
              columns={invoiceColumns}
              isLoading={loadingInvoices}
              currentPage={invoicesRes?.meta?.current_page || 1}
              totalPages={invoicesRes?.meta?.last_page || 1}
              totalRecords={invoicesRes?.meta?.total ?? invoices.length}
              onPageChange={setInvPage}
              theme={theme}
              exportFilename="sales-invoices"
            />
          </div>
        </div>
      )}

      {tab === 'purchase_invoices' && (
        <div className="space-y-6">
          <div className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${isDark ? 'bg-amber-950/30 border-amber-700/60 text-amber-300' : 'bg-amber-50 border-amber-300 text-amber-900'}`}>
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              BR-014: Supplier GSTIN alone never grants Input Tax Credit. Each purchase invoice starts as Pending ITC Review and must be explicitly marked Eligible or Ineligible.
            </span>
          </div>

          <form onSubmit={handleCreatePurchaseInvoice} className={cardClass}>
            <h2 className="text-base font-semibold mb-4">Record Purchase Invoice (ACC-011)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className={labelClass}>Vendor</label>
                <select value={piVendorId} onChange={(e) => setPiVendorId(e.target.value)} className={inputClass} required>
                  <option value="">— Select Vendor —</option>
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Supplier Invoice #</label>
                <input type="text" value={piSupplierInvNo} onChange={(e) => setPiSupplierInvNo(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Invoice Date</label>
                <input type="date" value={piDate} onChange={(e) => setPiDate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Place of Supply</label>
                <input type="text" maxLength={2} value={piPos} onChange={(e) => setPiPos(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Taxable Amount (INR)</label>
                <input type="number" step="0.01" min="0.01" value={piTaxable} onChange={(e) => setPiTaxable(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Tax Code</label>
                <select value={piTaxCodeId || taxCodes[0]?.id || ''} onChange={(e) => setPiTaxCodeId(e.target.value)} className={inputClass} required>
                  {taxCodes.map((tc) => (
                    <option key={tc.id} value={tc.id}>
                      {tc.code} ({tc.rate}%)
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3 flex items-end gap-3">
              <div className="flex-1">
                <label className={labelClass}>Line Description</label>
                <input type="text" value={piDesc} onChange={(e) => setPiDesc(e.target.value)} className={inputClass} required />
              </div>
              <button
                type="submit"
                disabled={createPurchaseMut.isPending}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500"
              >
                Save Purchase Invoice
              </button>
            </div>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Purchase Invoices"
              data={purchaseInvoices}
              columns={purchaseColumns}
              isLoading={loadingPurchase}
              totalRecords={purchaseInvoices.length}
              theme={theme}
              exportFilename="purchase-invoices"
            />
          </div>
        </div>
      )}

      {tab === 'gst_registers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={cardClass}>
              <div className="text-xs text-slate-500 dark:text-slate-400">Output GST Liability</div>
              <div className="text-2xl font-bold mt-1">
                <MoneyText amount={gstReg?.output_tax_total || '0.00'} />
              </div>
            </div>
            <div className={cardClass}>
              <div className="text-xs text-slate-500 dark:text-slate-400">Eligible Input Tax Credit (ITC)</div>
              <div className="text-2xl font-bold mt-1 text-emerald-600 dark:text-emerald-400">
                <MoneyText amount={gstReg?.eligible_itc_total || '0.00'} />
              </div>
            </div>
            <div className={cardClass}>
              <div className="text-xs text-slate-500 dark:text-slate-400">Net GST Payable (GSTR-3B)</div>
              <div className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">
                <MoneyText amount={gstReg?.net_gst_payable || '0.00'} />
              </div>
            </div>
          </div>

          <div className={cardClass}>
            <DataTable
              title="GST Register & GSTR-3B Transactions (ACC-012)"
              data={gstReg?.transactions || []}
              columns={taxTxColumns}
              isLoading={loadingGstReg}
              totalRecords={(gstReg?.transactions || []).length}
              theme={theme}
              exportFilename="gst-register"
            />
          </div>

          <div className={cardClass}>
            <DataTable
              title="GSTR-1 Outward Supplies Working"
              data={gstr1Rows}
              columns={taxTxColumns}
              isLoading={loadingGstReg}
              totalRecords={gstr1Rows.length}
              theme={theme}
              exportFilename="gstr1-working"
            />
          </div>
        </div>
      )}

      {tab === 'gst_setup' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateTaxCode} className={cardClass}>
            <h2 className="text-base font-semibold mb-4">Add Effective-Dated Tax Code (SCR-146)</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className={labelClass}>Tax Code</label>
                <input type="text" placeholder="GST-TOUR-5" value={tcCode} onChange={(e) => setTcCode(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>SAC / HSN</label>
                <input type="text" value={tcSac} onChange={(e) => setTcSac(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Rate (%)</label>
                <input type="number" step="0.01" min="0" max="100" value={tcRate} onChange={(e) => setTcRate(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Supply Category</label>
                <input type="text" value={tcCategory} onChange={(e) => setTcCategory(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Effective From</label>
                <input type="date" value={tcFrom} onChange={(e) => setTcFrom(e.target.value)} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Effective To (Optional)</label>
                <input type="date" value={tcTo} onChange={(e) => setTcTo(e.target.value)} className={inputClass} />
              </div>
            </div>
            <button type="submit" disabled={createTaxCodeMut.isPending} className="mt-3 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-500">
              Add Tax Code
            </button>
          </form>

          <div className={cardClass}>
            <DataTable
              title="Configured GST Tax Codes"
              data={taxCodes}
              columns={taxCodeColumns}
              isLoading={loadingTaxCodes}
              totalRecords={taxCodes.length}
              theme={theme}
              exportFilename="gst-tax-codes"
            />
          </div>
        </div>
      )}

      {/* Sales Invoice Line-Item Detail Modal (Executive A4 Tax Invoice Sheet) */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto" onClick={() => setSelectedInvoice(null)}>
          <div className="w-full max-w-3xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Corporate Navy Letterhead */}
            <div className="bg-slate-900 text-white px-6 py-4 border-b-4 border-blue-600 flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold font-display tracking-tight text-white">JUST Tours &amp; Travels Pvt Ltd</h2>
                <p className="text-[11px] text-white/85 mt-0.5">
                  Mumbai, Maharashtra, India · GSTIN: <span className="font-mono text-white font-semibold">27AAACJ1234F1Z5</span>
                </p>
                <p className="text-[11px] text-white/75">+91 22 4000 1234 · accounts@justtours.in</p>
              </div>
              <div className="text-right">
                <div className="inline-flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-blue-600/40 border border-blue-400/50 text-[10px] font-semibold uppercase tracking-wider text-white">
                    Original for Recipient
                  </span>
                  <button type="button" onClick={() => setSelectedInvoice(null)} className="no-print p-1 rounded hover:bg-slate-800 text-white/80 hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-sm font-bold text-blue-300 uppercase mt-1.5">
                  {selectedInvoice.invoice_type.replace(/_/g, ' ')}
                </div>
                <div className="font-mono text-sm font-bold text-white">{selectedInvoice.invoice_no || 'DRAFT INVOICE'}</div>
              </div>
            </div>

            <div className="p-6 space-y-4 overflow-y-auto text-xs">
              {/* Bill To & Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">Billed To</div>
                  <div className="text-sm font-bold text-slate-900">
                    {selectedInvoice.agent?.trading_name || selectedInvoice.customer?.name || 'Walk-in Client'}
                  </div>
                  <div className="text-slate-600 font-mono">
                    GSTIN: {selectedInvoice.agent?.gstin || 'Unregistered'}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">Invoice Details</div>
                  <div className="flex justify-between"><span className="text-slate-500">Invoice Date:</span><span className="font-mono font-semibold">{formatDate(selectedInvoice.invoice_date)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Due Date:</span><span className="font-mono font-semibold">{selectedInvoice.due_date ? formatDate(selectedInvoice.due_date) : 'On Receipt'}</span></div>
                  <div className="flex justify-between items-center"><span className="text-slate-500">Place of Supply:</span><span className="font-mono font-semibold">State {selectedInvoice.place_of_supply} · <StatusBadge status={selectedInvoice.status} /></span></div>
                </div>
              </div>

              {/* Itemized GST Table */}
              <div className="rounded-xl border border-slate-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-blue-900 text-white">
                    <tr>
                      <th className="px-3 py-2 font-semibold">#</th>
                      <th className="px-3 py-2 font-semibold">Description</th>
                      <th className="px-3 py-2 font-semibold">SAC</th>
                      <th className="px-3 py-2 text-right font-semibold">Qty</th>
                      <th className="px-3 py-2 text-right font-semibold">Taxable</th>
                      <th className="px-3 py-2 text-right font-semibold">CGST</th>
                      <th className="px-3 py-2 text-right font-semibold">SGST</th>
                      <th className="px-3 py-2 text-right font-semibold">IGST</th>
                      <th className="px-3 py-2 text-right font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {selectedInvoice.items.length === 0 ? (
                      <tr className="bg-white">
                        <td className="px-3 py-2.5 font-mono text-slate-500">1</td>
                        <td className="px-3 py-2.5 font-medium text-slate-900">Tour &amp; Travel Package Services</td>
                        <td className="px-3 py-2.5 font-mono">998552</td>
                        <td className="px-3 py-2.5 text-right font-mono">1</td>
                        <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount={selectedInvoice.taxable_total} /></td>
                        <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount="0.00" /></td>
                        <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount="0.00" /></td>
                        <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount={selectedInvoice.tax_total} /></td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900"><MoneyText amount={selectedInvoice.grand_total} /></td>
                      </tr>
                    ) : (
                      selectedInvoice.items.map((it, idx) => (
                        <tr key={it.id} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                          <td className="px-3 py-2 font-mono text-slate-500">{idx + 1}</td>
                          <td className="px-3 py-2 font-medium text-slate-900">{it.description}</td>
                          <td className="px-3 py-2 font-mono">{it.sac}</td>
                          <td className="px-3 py-2 text-right font-mono">{it.qty}</td>
                          <td className="px-3 py-2 text-right font-mono"><MoneyText amount={it.taxable_value} /></td>
                          <td className="px-3 py-2 text-right font-mono"><MoneyText amount={it.cgst} /></td>
                          <td className="px-3 py-2 text-right font-mono"><MoneyText amount={it.sgst} /></td>
                          <td className="px-3 py-2 text-right font-mono"><MoneyText amount={it.igst} /></td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-slate-900"><MoneyText amount={it.total} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Amount in Words */}
              <div className="px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-blue-900">Amount Chargeable (in words):</span>
                <span className="font-bold text-slate-900">{amountInWordsINR(selectedInvoice.grand_total)}</span>
              </div>

              {/* Bank + Tax Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                <div className="sm:col-span-7 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-600">
                  <div className="font-bold text-blue-900 uppercase tracking-wider text-[10px]">Bank &amp; Terms</div>
                  <div><strong className="text-slate-800">Bank:</strong> HDFC Bank Ltd · Nariman Point, Mumbai</div>
                  <div><strong className="text-slate-800">A/C:</strong> JUST Tours &amp; Travels Pvt Ltd · <span className="font-mono">IFSC: HDFC0000001</span></div>
                  <div className="pt-1 text-slate-500">1. Quote Invoice No. on all NEFT/RTGS/UPI transfers. 2. Subject to Mumbai jurisdiction.</div>
                </div>
                <div className="sm:col-span-5 rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between bg-slate-50">
                  <div className="p-3.5 space-y-1.5">
                    <div className="flex justify-between"><span className="text-slate-600">Taxable Value</span><MoneyText amount={selectedInvoice.taxable_total} className="font-mono font-semibold" /></div>
                    <div className="flex justify-between"><span className="text-slate-600">Total GST</span><MoneyText amount={selectedInvoice.tax_total} className="font-mono font-semibold" /></div>
                  </div>
                  <div className="bg-blue-900 text-white px-3.5 py-2.5 flex justify-between items-center font-bold text-sm">
                    <span>Grand Total</span>
                    <MoneyText amount={selectedInvoice.grand_total} className="font-mono text-white" />
                  </div>
                </div>
              </div>

              {/* Signatory */}
              <div className="flex justify-between items-end pt-3 border-t border-slate-200">
                <span className="text-[11px] text-slate-400">Computer-generated GST Tax Invoice</span>
                <div className="text-right">
                  <div className="text-[11px] font-semibold text-slate-800">For JUST Tours &amp; Travels Pvt Ltd</div>
                  <div className="mt-6 pt-1 border-t border-slate-400 text-[10px] text-slate-500 w-36 ml-auto">Authorised Signatory</div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="no-print px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setSelectedInvoice(null)} className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-200 cursor-pointer">
                Close
              </button>
              <button type="button" onClick={() => window.print()} className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Printer className="w-3.5 h-3.5" /> Print Invoice
              </button>
              <button type="button" onClick={() => handleDownloadInvoicePdf(selectedInvoice)} className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Download className="w-3.5 h-3.5" /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
