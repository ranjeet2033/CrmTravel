import React from 'react';
import {
  BedDouble,
  Calendar,
  Car,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  MapPin,
  Printer,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import MoneyText from './MoneyText';
import { formatDate } from '../../utils/formatters';
import { CompanyProfile } from '../../api/justToursClient';
import { SalesInvoiceRecord } from '../../api/useStep11Api';
import {
  amountInWordsINR,
  generateInvoicePdf,
  generateServiceVoucherPdf,
  toPdfCompanyMeta,
} from '../../utils/pdfDocuments';

export interface GuestVoucherPreviewData {
  id: string;
  voucher_no: string;
  voucher_type: string;
  issued_at?: string | null;
  status?: string;
  booking_id: string;
  booking?: {
    booking_no?: string;
    booking_type?: string;
    travel_start?: string | null;
    travel_end?: string | null;
    pax?: { adults?: number; children?: number; infants?: number } | null;
    customer?: { name?: string; mobile?: string | null } | null;
    agent?: { trading_name?: string } | null;
    travellers?: Array<{ id?: string; full_name: string; nationality?: string; document_ref_masked?: string | null }>;
    services?: Array<{ id?: string; service_type?: string; description: string }>;
  } | null;
  reservation?: {
    confirmation_no?: string | null;
    check_in?: string | null;
    check_out?: string | null;
    rooms?: number;
    room_type?: string | null;
    hotel?: { name?: string; address?: string | null; category?: string | null } | null;
    supplier?: { name?: string; mobile?: string | null } | null;
  } | null;
}

export function GuestVoucherPreviewModal({
  voucher,
  company,
  onClose,
}: {
  voucher: GuestVoucherPreviewData;
  company?: CompanyProfile | null;
  onClose: () => void;
}) {
  const co = toPdfCompanyMeta(company);
  const guestName = voucher.booking?.customer?.name || voucher.booking?.agent?.trading_name || 'Confirmed Guest';
  const isTransport = voucher.voucher_type === 'transport';
  const checkInDate = voucher.reservation?.check_in || voucher.booking?.travel_start || null;
  const checkOutDate = voucher.reservation?.check_out || voucher.booking?.travel_end || null;
  const nightsCount =
    checkInDate && checkOutDate
      ? Math.max(0, Math.round((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / 86400000))
      : null;
  const roomsCount = voucher.reservation?.rooms ?? null;
  const paxObj = voucher.booking?.pax;
  const paxTotal = paxObj
    ? (Number(paxObj.adults || 0) + Number(paxObj.children || 0) + Number(paxObj.infants || 0))
    : (voucher.booking?.travellers || []).length;
  const paxBreakdown = paxObj
    ? `${paxTotal} ${paxTotal === 1 ? 'Person' : 'Persons'} (${Number(paxObj.adults || 0)}A${Number(paxObj.children || 0) > 0 ? `, ${paxObj.children}C` : ''}${Number(paxObj.infants || 0) > 0 ? `, ${paxObj.infants}I` : ''})`
    : paxTotal > 0
      ? `${paxTotal} ${paxTotal === 1 ? 'Person' : 'Persons'}`
      : '—';

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        data-print-modal="true"
        className="w-full max-w-3xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Luxury Navy Header */}
        <div className="bg-[#17233F] text-white px-6 py-5 border-b-4 border-[#D99A2B] flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
              <CheckCircle2 className="h-3 w-3" /> Confirmed &amp; Prepaid Voucher
            </div>
            <h2 className="text-xl font-bold font-display text-white tracking-tight">{co.name}</h2>
            <p className="text-[11px] text-slate-300">
              {co.address} · 24x7 Desk: {co.phone}
            </p>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-sky-500/20 border border-sky-400/40 text-[10px] font-bold uppercase tracking-wider text-sky-200">
                {voucher.voucher_type} Voucher
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close voucher preview"
                className="no-print p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="font-mono text-base font-bold text-white mt-1.5">{voucher.voucher_no}</div>
            <div className="text-[11px] text-slate-300 font-mono">
              Issued: {voucher.issued_at ? formatDate(voucher.issued_at, true) : formatDate(new Date())}
            </div>
          </div>
        </div>

        {/* Printable Body */}
        <div className="p-6 space-y-5 overflow-y-auto text-xs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> Guest &amp; Booking Reference
              </div>
              <div className="text-sm font-bold text-slate-900">{guestName}</div>
              {voucher.booking?.customer?.mobile && (
                <div className="font-mono text-slate-600">{voucher.booking.customer.mobile}</div>
              )}
              <div className="flex justify-between pt-1 border-t border-slate-200/80">
                <span className="text-slate-500">Booking Ref:</span>
                <span className="font-mono font-bold text-blue-700">{voucher.booking?.booking_no || voucher.booking_id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Travel Window:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {voucher.booking?.travel_start || voucher.booking?.travel_end
                    ? `${formatDate(voucher.booking?.travel_start)} → ${formatDate(voucher.booking?.travel_end)}`
                    : 'As per itinerary'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">No. of Persons:</span>
                <span className="font-mono font-semibold text-slate-800">{paxBreakdown}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                {isTransport ? <Car className="h-3.5 w-3.5" /> : <BedDouble className="h-3.5 w-3.5" />} Service / Stay Confirmation
              </div>
              {voucher.reservation ? (
                <>
                  <div className="text-sm font-bold text-slate-900">
                    {voucher.reservation.hotel?.name || voucher.reservation.supplier?.name || 'Confirmed Partner'}
                  </div>
                  {voucher.reservation.hotel?.address && (
                    <div className="text-slate-600 flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-slate-400" />
                      <span>{voucher.reservation.hotel.address}</span>
                    </div>
                  )}
                  <div className="flex justify-between pt-1 border-t border-slate-200/80">
                    <span className="text-slate-500">Confirmation #:</span>
                    <span className="font-mono font-bold text-emerald-700">{voucher.reservation.confirmation_no || 'Confirmed'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Check-In Date:</span>
                    <span className="font-mono font-semibold">{checkInDate ? formatDate(checkInDate) : '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Check-Out Date:</span>
                    <span className="font-mono font-semibold">{checkOutDate ? formatDate(checkOutDate) : '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">No. of Nights:</span>
                    <span className="font-mono font-semibold">{nightsCount !== null ? `${nightsCount} ${nightsCount === 1 ? 'Night' : 'Nights'}` : '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">No. of Rooms:</span>
                    <span className="font-semibold">
                      {roomsCount ?? 1} {(roomsCount ?? 1) === 1 ? 'Room' : 'Rooms'}
                      {voucher.reservation.room_type ? ` (${voucher.reservation.room_type})` : ''}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-sm font-bold text-slate-900 capitalize">{voucher.voucher_type} Confirmation</div>
                  <div className="flex justify-between pt-1 border-t border-slate-200/80">
                    <span className="text-slate-500">Check-In Date:</span>
                    <span className="font-mono font-semibold">{checkInDate ? formatDate(checkInDate) : '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Check-Out Date:</span>
                    <span className="font-mono font-semibold">{checkOutDate ? formatDate(checkOutDate) : '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">No. of Nights:</span>
                    <span className="font-mono font-semibold">{nightsCount !== null ? `${nightsCount} ${nightsCount === 1 ? 'Night' : 'Nights'}` : '—'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">No. of Rooms:</span>
                    <span className="font-mono font-semibold">{roomsCount !== null ? `${roomsCount} ${roomsCount === 1 ? 'Room' : 'Rooms'}` : 'As per booking'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Voucher Status:</span>
                    <StatusBadge status={voucher.status || 'issued'} />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Billing Mode:</span>
                    <span className="font-semibold text-emerald-700">Prepaid by {co.name}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {(voucher.booking?.travellers || []).length > 0 && (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-900 text-white px-4 py-2 font-bold text-[11px] uppercase tracking-wider">
                Guest Manifest ({voucher.booking!.travellers!.length} Travellers)
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Passenger Name</th>
                    <th className="px-3 py-2">Nationality</th>
                    <th className="px-3 py-2 text-right">ID / Document Ref</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {voucher.booking!.travellers!.map((t, idx) => (
                    <tr key={t.id || idx} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                      <td className="px-3 py-2 font-mono text-slate-500">{idx + 1}</td>
                      <td className="px-3 py-2 font-semibold text-slate-900">{t.full_name}</td>
                      <td className="px-3 py-2 text-slate-700">{t.nationality || 'Indian'}</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-600">{t.document_ref_masked || 'Carry Govt ID'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(voucher.booking?.services || []).length > 0 && (
            <div className="rounded-xl border border-slate-200 overflow-hidden">
              <div className="bg-blue-950 text-white px-4 py-2 font-bold text-[11px] uppercase tracking-wider">
                Confirmed Included Services
              </div>
              <div className="divide-y divide-slate-200">
                {voucher.booking!.services!.map((s, idx) => (
                  <div key={s.id || idx} className="px-4 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold uppercase">
                        {s.service_type || 'Service'}
                      </span>
                      <span className="font-medium text-slate-900">{s.description}</span>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 space-y-1.5 text-slate-700">
            <div className="font-bold text-blue-950 flex items-center gap-1.5 text-xs">
              <ShieldCheck className="h-4 w-4 text-blue-700" /> Guest &amp; Supplier Presentation Guidelines
            </div>
            <p>1. Please present this voucher with a valid government Photo ID / Passport at check-in or cab boarding.</p>
            <p>2. All itinerary services above are prepaid. Extras (minibar, room service, upgrades, tolls) settle directly at checkout.</p>
            <p className="font-semibold text-blue-900 pt-0.5 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> 24x7 Assistance: {co.phone} · {co.email}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="no-print px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-200 cursor-pointer">
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" /> Print Voucher
          </button>
          <button
            type="button"
            onClick={() => generateServiceVoucherPdf(voucher, co)}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export function GuestInvoicePreviewModal({
  invoice,
  company,
  onClose,
}: {
  invoice: SalesInvoiceRecord;
  company?: CompanyProfile | null;
  onClose: () => void;
}) {
  const co = toPdfCompanyMeta(company);
  const bank = co.bank_details;

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0"
      onClick={onClose}
    >
      <div
        data-print-modal="true"
        className="w-full max-w-3xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Corporate Navy Letterhead */}
        <div className="bg-[#17233F] text-white px-6 py-5 border-b-4 border-[#D99A2B] flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-display tracking-tight text-white">{co.name}</h2>
            <p className="text-[11px] text-white/85 mt-0.5">
              {co.address} · GSTIN: <span className="font-mono text-white font-semibold">{co.gstin}</span>
            </p>
            <p className="text-[11px] text-white/75">{co.phone} · {co.email}</p>
          </div>
          <div className="text-right">
            <div className="inline-flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-blue-600/40 border border-blue-400/50 text-[10px] font-semibold uppercase tracking-wider text-white">
                Original for Recipient
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close invoice preview"
                className="no-print p-1 rounded hover:bg-slate-800 text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-sm font-bold text-blue-300 uppercase mt-1.5">
              {(invoice.invoice_type || 'tax_invoice').replace(/_/g, ' ')}
            </div>
            <div className="font-mono text-sm font-bold text-white">{invoice.invoice_no || 'DRAFT INVOICE'}</div>
          </div>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">Billed To</div>
              <div className="text-sm font-bold text-slate-900">
                {invoice.agent?.trading_name || invoice.customer?.name || 'Walk-in Client'}
              </div>
              {invoice.booking?.booking_no && (
                <div className="text-slate-600 font-mono">Booking Ref: {invoice.booking.booking_no}</div>
              )}
              <div className="text-slate-500">State Code (PoS): {invoice.place_of_supply || co.state_code || '27'}</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-800">Invoice Details</div>
              <div className="flex justify-between">
                <span className="text-slate-500">Invoice Date:</span>
                <span className="font-mono font-semibold">{formatDate(invoice.invoice_date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Due Date:</span>
                <span className="font-mono font-semibold">{invoice.due_date ? formatDate(invoice.due_date) : 'On Receipt'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Status:</span>
                <StatusBadge status={invoice.status} />
              </div>
            </div>
          </div>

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
                {(invoice.items || []).length === 0 ? (
                  <tr className="bg-white">
                    <td className="px-3 py-2.5 font-mono text-slate-500">1</td>
                    <td className="px-3 py-2.5 font-medium text-slate-900">Tour &amp; Travel Package Services</td>
                    <td className="px-3 py-2.5 font-mono">998552</td>
                    <td className="px-3 py-2.5 text-right font-mono">1</td>
                    <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount={invoice.taxable_total} /></td>
                    <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount="0.00" /></td>
                    <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount="0.00" /></td>
                    <td className="px-3 py-2.5 text-right font-mono"><MoneyText amount={invoice.tax_total} /></td>
                    <td className="px-3 py-2.5 text-right font-mono font-bold text-slate-900"><MoneyText amount={invoice.grand_total} /></td>
                  </tr>
                ) : (
                  invoice.items.map((it, idx) => (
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

          <div className="px-3.5 py-2.5 rounded-xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-blue-900">Amount Chargeable (in words):</span>
            <span className="font-bold text-slate-900">{amountInWordsINR(invoice.grand_total)}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
            <div className="sm:col-span-7 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-[11px] text-slate-600">
              <div className="font-bold text-blue-900 uppercase tracking-wider text-[10px]">Bank &amp; Terms</div>
              <div>
                <strong className="text-slate-800">Bank:</strong> {bank?.bank_name || 'HDFC Bank Ltd'}
                {bank?.branch ? ` · ${bank.branch}` : ''}
              </div>
              <div>
                <strong className="text-slate-800">A/C:</strong> {bank?.account_name || co.name}
                {bank?.account_number ? ` · ${bank.account_number}` : ''} ·{' '}
                <span className="font-mono">IFSC: {bank?.ifsc || 'HDFC0000001'}</span>
              </div>
              <div className="pt-1 text-slate-500">1. Quote Invoice No. on all NEFT/RTGS/UPI transfers. 2. Computer-generated GST invoice.</div>
            </div>
            <div className="sm:col-span-5 rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between bg-slate-50">
              <div className="p-3.5 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">Taxable Value</span>
                  <MoneyText amount={invoice.taxable_total} className="font-mono font-semibold" />
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Total GST</span>
                  <MoneyText amount={invoice.tax_total} className="font-mono font-semibold" />
                </div>
              </div>
              <div className="bg-blue-900 text-white px-3.5 py-2.5 flex justify-between items-center font-bold text-sm">
                <span>Grand Total</span>
                <MoneyText amount={invoice.grand_total} className="font-mono text-white" />
              </div>
            </div>
          </div>

          <div className="flex justify-between items-end pt-3 border-t border-slate-200">
            <span className="text-[11px] text-slate-400">Computer-generated GST Tax Invoice</span>
            <div className="text-right">
              <div className="text-[11px] font-semibold text-slate-800">For {co.name}</div>
              <div className="mt-6 pt-1 border-t border-slate-400 text-[10px] text-slate-500 w-36 ml-auto">Authorised Signatory</div>
            </div>
          </div>
        </div>

        <div className="no-print px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-200 cursor-pointer">
            Close
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Invoice
          </button>
          <button
            type="button"
            onClick={() => generateInvoicePdf(invoice, co)}
            className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Download PDF
          </button>
        </div>
      </div>
    </div>
  );
}

export function BrandedEmailPreviewCard({
  companyName,
  toEmail,
  subject,
  body,
  highlightPill,
}: {
  companyName?: string | null;
  toEmail?: string | null;
  subject?: string;
  body: string;
  highlightPill?: string | null;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-blue-500">
        <div className="flex items-center gap-2">
          <Mail className="h-4 w-4 text-sky-400" />
          <span className="font-bold text-xs tracking-tight">{companyName || 'JUST Tours & Travels'}</span>
        </div>
        {highlightPill && (
          <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-semibold">
            {highlightPill}
          </span>
        )}
      </div>
      <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-[11px] space-y-0.5">
        <div>
          <span className="text-slate-500">To:</span>{' '}
          <span className="font-mono font-semibold text-slate-800">{toEmail || 'Guest Email'}</span>
        </div>
        <div>
          <span className="text-slate-500">Subject:</span>{' '}
          <span className="font-semibold text-slate-900">{subject || '(No Subject)'}</span>
        </div>
      </div>
      <div className="p-4 text-xs text-slate-700 whitespace-pre-wrap leading-relaxed font-sans">
        {body || 'Select a preset template above or type a message to preview how it appears to your guest.'}
      </div>
      <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
        <span className="inline-flex items-center gap-1">
          <FileText className="h-3 w-3 text-blue-600" /> Sent via {companyName || 'JUST Tours CRM'} Guest Desk
        </span>
        <span>Verified Communication</span>
      </div>
    </div>
  );
}
