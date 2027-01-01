import { jsPDF } from 'jspdf';
import { formatDate, formatINR } from './formatters';
import { pdfSafeText } from './tableExport';

export interface PdfBankDetails {
  bank_name?: string;
  account_name?: string;
  account_number?: string;
  ifsc?: string;
  branch?: string;
}

export interface PdfCompanyMeta {
  name?: string;
  gstin?: string | null;
  state_code?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  bank_details?: PdfBankDetails | null;
}

const DEFAULT_COMPANY: PdfCompanyMeta = {
  name: 'JUST Tours & Travels Pvt Ltd',
  gstin: '27AAACJ1234F1Z5',
  state_code: '27',
  address: 'Mumbai, Maharashtra, India',
  phone: '+91 22 4000 1234',
  email: 'accounts@justtours.in',
  bank_details: {
    bank_name: 'HDFC Bank Ltd',
    branch: 'Nariman Point, Mumbai',
    account_name: 'JUST Tours & Travels Pvt Ltd',
    ifsc: 'HDFC0000001',
  },
};

export function toPdfCompanyMeta(
  profile?: {
    trade_name?: string | null;
    legal_name?: string | null;
    gstin?: string | null;
    state_code?: string | null;
    address?: string | null;
    phone?: string | null;
    email?: string | null;
    bank_details?: PdfBankDetails | null;
  } | null
): PdfCompanyMeta {
  if (!profile) return DEFAULT_COMPANY;
  return {
    name: profile.trade_name || profile.legal_name || DEFAULT_COMPANY.name,
    gstin: profile.gstin || DEFAULT_COMPANY.gstin,
    state_code: profile.state_code || DEFAULT_COMPANY.state_code,
    address: profile.address || DEFAULT_COMPANY.address,
    phone: profile.phone || DEFAULT_COMPANY.phone,
    email: profile.email || DEFAULT_COMPANY.email,
    bank_details: profile.bank_details || DEFAULT_COMPANY.bank_details,
  };
}

function moneyPdf(val: number | string | null | undefined): string {
  return pdfSafeText(formatINR(val));
}

/**
 * Converts a numeric INR amount into Indian numbering system words (Crore, Lakh, Thousand, Hundred).
 */
export function amountInWordsINR(value: number | string | null | undefined): string {
  const num = Math.abs(Number(value ?? 0));
  if (!Number.isFinite(num) || num === 0) return 'INR Zero Only';

  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n: number): string => {
    if (n === 0) return '';
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
  };

  const whole = Math.floor(num);
  const paise = Math.round((num - whole) * 100);

  const parts: string[] = [];
  const crore = Math.floor(whole / 10000000);
  const lakh = Math.floor((whole % 10000000) / 100000);
  const thousand = Math.floor((whole % 100000) / 1000);
  const hundred = Math.floor((whole % 1000) / 100);
  const rem = whole % 100;

  if (crore) parts.push(`${twoDigits(crore)} Crore`);
  if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
  if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
  if (hundred) parts.push(`${ones[hundred]} Hundred`);
  if (rem) parts.push(twoDigits(rem));

  let result = `INR ${parts.join(' ') || 'Zero'}`;
  if (paise > 0) {
    result += ` and ${twoDigits(paise)} Paise`;
  }
  return `${result} Only`;
}

function drawDocumentHeader(
  doc: jsPDF,
  docLabel: string,
  docNumber: string,
  company: PdfCompanyMeta = DEFAULT_COMPANY,
  subtitle?: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const co = { ...DEFAULT_COMPANY, ...company };

  // Top dark navy header band (Vyapaargo Deep Navy Ink + Gold)
  doc.setFillColor(23, 35, 63);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setFillColor(217, 154, 43);
  doc.rect(0, 30, pageWidth, 1.5, 'F');

  // Company Identity (Left)
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(pdfSafeText(co.name || 'JUST Tours & Travels'), margin, 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  const coLine1 = [co.address, co.gstin ? `GSTIN: ${co.gstin}` : ''].filter(Boolean).join('  |  ');
  const coLine2 = [co.phone, co.email].filter(Boolean).join('  |  ');
  if (coLine1) doc.text(pdfSafeText(coLine1), margin, 18);
  if (coLine2) doc.text(pdfSafeText(coLine2), margin, 23.5);

  // Document Title & Number (Right)
  doc.setTextColor(217, 154, 43);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(pdfSafeText(docLabel.toUpperCase()), pageWidth - margin, 11.5, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.text(pdfSafeText(docNumber), pageWidth - margin, 18, { align: 'right' });

  if (subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);
    doc.text(pdfSafeText(subtitle), pageWidth - margin, 24, { align: 'right' });
  }

  return 38;
}

function addDocumentFooters(doc: jsPDF, note = 'This is a computer-generated document and does not require a physical signature.'): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const totalPages = doc.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(pdfSafeText(note), margin, pageHeight - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }
}

function drawKeyValueGrid(
  doc: jsPDF,
  y: number,
  leftTitle: string,
  leftLines: string[],
  rightTitle: string,
  rightLines: string[]
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;
  const colW = (pageWidth - margin * 2 - 6) / 2;
  const maxLines = Math.max(leftLines.length, rightLines.length, 1);
  const boxH = 10 + maxLines * 4.8;

  // Left box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, colW, boxH, 2, 2, 'FD');

  // Right box
  doc.roundedRect(margin + colW + 6, y, colW, boxH, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 58, 138);
  doc.text(pdfSafeText(leftTitle), margin + 4, y + 6);
  doc.text(pdfSafeText(rightTitle), margin + colW + 10, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);

  leftLines.forEach((line, idx) => {
    doc.text(pdfSafeText(line).slice(0, 55), margin + 4, y + 11.5 + idx * 4.8);
  });
  rightLines.forEach((line, idx) => {
    doc.text(pdfSafeText(line).slice(0, 55), margin + colW + 10, y + 11.5 + idx * 4.8);
  });

  return y + boxH + 7;
}

export function generateInvoicePdf(
  inv: {
    invoice_no?: string | null;
    invoice_type: string;
    invoice_date: string;
    due_date?: string | null;
    place_of_supply: string;
    status: string;
    taxable_total: string | number;
    tax_total: string | number;
    grand_total: string | number;
    agent?: { trading_name?: string; legal_name?: string; gstin?: string | null; city?: string | null; state?: string | null } | null;
    customer?: { name?: string; email?: string | null; mobile?: string | null; gstin?: string | null; address?: string | null } | null;
    booking?: { booking_no?: string } | null;
    items: Array<{
      description: string;
      sac: string;
      qty: number | string;
      taxable_value: string | number;
      cgst: string | number;
      sgst: string | number;
      igst: string | number;
      total: string | number;
    }>;
  },
  company?: PdfCompanyMeta
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageWidth - margin * 2;

  const isNonGst = inv.invoice_type === 'non_gst';
  const docTypeLabel = isNonGst ? 'INVOICE' : inv.invoice_type.replace(/_/g, ' ').toUpperCase();
  let y = drawDocumentHeader(
    doc,
    docTypeLabel,
    inv.invoice_no || 'DRAFT INVOICE',
    isNonGst ? { ...company, gstin: undefined } : company,
    `ORIGINAL FOR RECIPIENT  |  ${inv.status.toUpperCase()}`
  );

  const partyName = inv.agent?.trading_name || inv.agent?.legal_name || inv.customer?.name || 'Walk-in Client';
  const partyGstin = inv.agent?.gstin || inv.customer?.gstin || 'Unregistered';
  const partyAddr = inv.agent
    ? [inv.agent.city, inv.agent.state].filter(Boolean).join(', ') || 'India'
    : inv.customer?.address || inv.customer?.mobile || 'India';
  const partyEmail = inv.customer?.email || '';

  y = drawKeyValueGrid(
    doc,
    y,
    'BILLED TO (RECIPIENT DETAILS)',
    [
      partyName,
      ...(!isNonGst ? [`GSTIN / UIN: ${partyGstin}`] : []),
      `Address: ${partyAddr}`,
      ...(partyEmail ? [`Email: ${partyEmail}`] : []),
    ],
    'INVOICE DETAILS',
    [
      `Invoice No: ${inv.invoice_no || 'DRAFT'}`,
      `Invoice Date: ${formatDate(inv.invoice_date)}  |  Due: ${inv.due_date ? formatDate(inv.due_date) : 'On Receipt'}`,
      ...(!isNonGst ? [`Place of Supply: State Code ${inv.place_of_supply}`] : ['Tax Mode: Non-GST']),
      ...(inv.booking?.booking_no ? [`Booking Ref: ${inv.booking.booking_no}`] : []),
    ]
  );

  // Table columns
  const cols = isNonGst
    ? [
        { label: '#', w: 10, align: 'left' as const },
        { label: 'Description of Services', w: 112, align: 'left' as const },
        { label: 'Qty', w: 16, align: 'right' as const },
        { label: 'Rate', w: 22, align: 'right' as const },
        { label: 'Total', w: 22, align: 'right' as const },
      ]
    : [
        { label: '#', w: 8, align: 'left' as const },
        { label: 'Description of Services', w: 50, align: 'left' as const },
        { label: 'SAC', w: 16, align: 'left' as const },
        { label: 'Qty', w: 10, align: 'right' as const },
        { label: 'Taxable', w: 24, align: 'right' as const },
        { label: 'CGST', w: 18, align: 'right' as const },
        { label: 'SGST', w: 18, align: 'right' as const },
        { label: 'IGST', w: 18, align: 'right' as const },
        { label: 'Total', w: 20, align: 'right' as const },
      ];

  const drawInvHeader = (yPos: number) => {
    doc.setFillColor(30, 58, 138);
    doc.rect(margin, yPos, usableW, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    let x = margin;
    cols.forEach((c) => {
      const tx = c.align === 'right' ? x + c.w - 1.5 : x + 1.5;
      doc.text(c.label, tx, yPos + 5.3, { align: c.align });
      x += c.w;
    });
    return yPos + 8;
  };

  y = drawInvHeader(y);

  let sumCgst = 0;
  let sumSgst = 0;
  let sumIgst = 0;

  inv.items.forEach((it, idx) => {
    sumCgst += Number(it.cgst || 0);
    sumSgst += Number(it.sgst || 0);
    sumIgst += Number(it.igst || 0);

    const descLines = doc.splitTextToSize(pdfSafeText(it.description), cols[1].w - 3) as string[];
    const rowH = Math.max(7.5, descLines.length * 4.2 + 3);
    if (y + rowH > pageHeight - 72) {
      doc.addPage();
      y = drawDocumentHeader(doc, docTypeLabel, inv.invoice_no || 'DRAFT INVOICE', company);
      y = drawInvHeader(y);
    }

    if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, usableW, rowH, 'F');
    }
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, usableW, rowH, 'S');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(15, 23, 42);

    const vals = isNonGst
      ? [
          String(idx + 1),
          descLines,
          String(it.qty),
          moneyPdf(Number(it.taxable_value) / Math.max(1, Number(it.qty || 1))).replace('INR ', ''),
          moneyPdf(it.total).replace('INR ', ''),
        ]
      : [
          String(idx + 1),
          descLines,
          pdfSafeText(it.sac),
          String(it.qty),
          moneyPdf(it.taxable_value).replace('INR ', ''),
          moneyPdf(it.cgst).replace('INR ', ''),
          moneyPdf(it.sgst).replace('INR ', ''),
          moneyPdf(it.igst).replace('INR ', ''),
          moneyPdf(it.total).replace('INR ', ''),
        ];

    let x = margin;
    cols.forEach((c, cIdx) => {
      const v = vals[cIdx];
      const tx = c.align === 'right' ? x + c.w - 1.5 : x + 1.5;
      if (Array.isArray(v)) {
        doc.text(v, tx, y + 4.7);
      } else {
        doc.text(v, tx, y + 4.7, { align: c.align });
      }
      x += c.w;
    });

    y += rowH;
  });

  // Amount in Words strip
  y += 5;
  if (y > pageHeight - 68) {
    doc.addPage();
    y = 20;
  }

  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, usableW, 11, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 58, 138);
  doc.text('Amount Chargeable (in words):', margin + 3.5, y + 4.5);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfSafeText(amountInWordsINR(inv.grand_total)), margin + 3.5, y + 9);
  y += 15;

  // Tax Summary Box (Right) + Bank & Terms (Left)
  const boxW = 78;
  const boxX = pageWidth - margin - boxW;
  const leftW = usableW - boxW - 6;

  // Left: Bank + Terms
  const bank = company?.bank_details || DEFAULT_COMPANY.bank_details;
  const bankName = bank?.bank_name || 'HDFC Bank Ltd';
  const branch = bank?.branch ? ` · Branch: ${bank.branch}` : '';
  const acctName = bank?.account_name || company?.name || DEFAULT_COMPANY.name || 'JUST Tours & Travels Pvt Ltd';
  const acctNo = bank?.account_number ? ` · A/C: ${bank.account_number}` : '';
  const ifsc = bank?.ifsc ? ` · IFSC: ${bank.ifsc}` : '';
  const cityLabel = company?.address ? company.address.split(',')[0].trim() : 'Mumbai';

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, leftW, 42, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 58, 138);
  doc.text('BANK / REMITTANCE DETAILS', margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(51, 65, 85);
  doc.text(pdfSafeText(`Bank: ${bankName}${branch}`).slice(0, 62), margin + 4, y + 11.5);
  doc.text(pdfSafeText(`${acctName}${acctNo}${ifsc}`).slice(0, 62), margin + 4, y + 16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text('TERMS & DECLARATION', margin + 4, y + 23);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('1. Please quote Invoice No. on all NEFT/RTGS/UPI transfers.', margin + 4, y + 28);
  doc.text('2. Interest @ 18% p.a. applicable on overdue balances.', margin + 4, y + 32.5);
  doc.text(pdfSafeText(`3. Subject to ${cityLabel} jurisdiction only.`), margin + 4, y + 37);

  // Right: Tax & Grand Total Breakup
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(boxX, y, boxW, isNonGst ? 24 : 42, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(51, 65, 85);
  if (isNonGst) {
    doc.text('Subtotal:', boxX + 4, y + 8);
    doc.text(moneyPdf(inv.taxable_total), boxX + boxW - 4, y + 8, { align: 'right' });

    doc.setFillColor(30, 58, 138);
    doc.rect(boxX, y + 14, boxW, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text('Grand Total:', boxX + 4, y + 20.5);
    doc.text(moneyPdf(inv.grand_total), boxX + boxW - 4, y + 20.5, { align: 'right' });
  } else {
    doc.text('Taxable Value:', boxX + 4, y + 6.5);
    doc.text(moneyPdf(inv.taxable_total), boxX + boxW - 4, y + 6.5, { align: 'right' });

    doc.text('CGST:', boxX + 4, y + 12);
    doc.text(moneyPdf(sumCgst), boxX + boxW - 4, y + 12, { align: 'right' });

    doc.text('SGST:', boxX + 4, y + 17.5);
    doc.text(moneyPdf(sumSgst), boxX + boxW - 4, y + 17.5, { align: 'right' });

    doc.text('IGST:', boxX + 4, y + 23);
    doc.text(moneyPdf(sumIgst), boxX + boxW - 4, y + 23, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.text('Total GST:', boxX + 4, y + 28.5);
    doc.text(moneyPdf(inv.tax_total), boxX + boxW - 4, y + 28.5, { align: 'right' });

    doc.setFillColor(30, 58, 138);
    doc.rect(boxX, y + 32, boxW, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(255, 255, 255);
    doc.text('Grand Total:', boxX + 4, y + 38.5);
    doc.text(moneyPdf(inv.grand_total), boxX + boxW - 4, y + 38.5, { align: 'right' });
  }

  // Authorised Signatory
  y += 50;
  if (y < pageHeight - 24) {
    const coName = (company?.name || DEFAULT_COMPANY.name || 'JUST Tours & Travels Pvt Ltd');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafeText(`For ${coName}`), pageWidth - margin, y, { align: 'right' });
    doc.setDrawColor(148, 163, 184);
    doc.line(pageWidth - margin - 46, y + 10, pageWidth - margin, y + 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Authorised Signatory', pageWidth - margin, y + 14, { align: 'right' });
  }

  addDocumentFooters(doc);
  doc.save(`${(inv.invoice_no || 'draft-invoice').replace(/\//g, '-')}.pdf`);
}

export type VoucherCategory = 'flight' | 'hotel' | 'vehicle' | 'activity';

export function classifyVoucherCategory(serviceType: string, description = ''): VoucherCategory {
  const type = (serviceType || '').toLowerCase();
  const desc = (description || '').toLowerCase();

  // Check explicit service_type first
  if (/\b(flight|air|airline|airfare)\b/.test(type)) return 'flight';
  if (/\b(hotel|accommodation)\b/.test(type)) return 'hotel';
  if (/\b(transport|transportation|vehicle|cab|transfer)\b/.test(type)) return 'vehicle';
  if (/\b(activity|excursion|sightseeing|guide|event)\b/.test(type)) return 'activity';

  // Fallback to description heuristics (events before generic "room")
  const hay = `${type} ${desc}`;
  if (/\b(flight|airfare|airline|pnr|boarding|aviation)\b/.test(hay)) return 'flight';
  if (/\b(candle\s*light|room\s*decoration|bed\s*decoration|conference|musical\s*concert|concert|gala\s*dinner|bonfire|gondola|shikara|rafting|safari|sightseeing|excursion)\b/.test(hay)) return 'activity';
  if (/\b(hotel|accommodation|room|resort|stay|houseboat|villa|lodge|camp)\b/.test(hay)) return 'hotel';
  if (/\b(transport|vehicle|cab|car|transfer|bus|coach|tempo|innova|ertiga|dzire|driver|sedan|suv|urbania)\b/.test(hay)) return 'vehicle';
  return 'activity';
}

interface VoucherThemeConfig {
  label: string;
  fileSlug: string;
  badgeText: string;
  primaryRgb: [number, number, number];
  bgRgb: [number, number, number];
  borderRgb: [number, number, number];
  textRgb: [number, number, number];
  rightBoxTitle: string;
  tableHeading: string;
  instructions: string[];
}

const VOUCHER_THEMES: Record<VoucherCategory, VoucherThemeConfig> = {
  flight: {
    label: 'FLIGHT / AIR TICKET VOUCHER',
    fileSlug: 'Flight-Voucher',
    badgeText: 'CONFIRMED AIR TRAVEL · NO FARE DISPLAYED',
    primaryRgb: [30, 64, 175],
    bgRgb: [239, 246, 255],
    borderRgb: [147, 197, 253],
    textRgb: [30, 58, 138],
    rightBoxTitle: 'FLIGHT / SECTOR DETAILS',
    tableHeading: 'FLIGHT SEGMENTS & TICKET DETAILS',
    instructions: [
      '1. Carry valid government photo ID (or Passport + Visa for international flights) matching passenger name exactly.',
      '2. Report at the airport at least 2 hours prior (Domestic) / 3 hours prior (International) before departure.',
      '3. Complete web check-in 24-48 hours prior and verify baggage allowance, terminal, and PNR status with the airline.',
    ],
  },
  hotel: {
    label: 'HOTEL RESERVATION VOUCHER',
    fileSlug: 'Hotel-Voucher',
    badgeText: 'CONFIRMED & PREPAID STAY · NO PRICING DISPLAYED',
    primaryRgb: [6, 95, 70],
    bgRgb: [236, 253, 245],
    borderRgb: [110, 231, 183],
    textRgb: [6, 78, 59],
    rightBoxTitle: 'RESERVATION & STAY DETAILS',
    tableHeading: 'RESERVED ACCOMMODATION & ROOM DETAILS',
    instructions: [
      '1. Present this voucher with valid photo ID / passport for all adult guests at reception during check-in.',
      '2. Standard hotel check-in is 14:00 hrs and check-out is 12:00 hrs (early check-in / late check-out subject to availability).',
      '3. Room & booked meal plan are prepaid. Extras (minibar, laundry, room service, damages) settle directly at checkout.',
    ],
  },
  vehicle: {
    label: 'VEHICLE / TRANSFER VOUCHER',
    fileSlug: 'Vehicle-Voucher',
    badgeText: 'CONFIRMED & PREPAID TRANSPORT · NO PRICING DISPLAYED',
    primaryRgb: [146, 64, 14],
    bgRgb: [255, 251, 235],
    borderRgb: [252, 211, 77],
    textRgb: [120, 53, 15],
    rightBoxTitle: 'VEHICLE & DISPATCH DETAILS',
    tableHeading: 'ASSIGNED VEHICLES & TRANSFERS',
    instructions: [
      '1. Driver details and vehicle number will be shared prior to pickup. Please stay reachable on your contact mobile.',
      '2. Be ready at the pickup point 10 minutes before scheduled departure. Waiting/detour charges follow operator terms.',
      '3. Personal expenses, extra mileage beyond itinerary, or unplanned excursions settle directly unless included.',
    ],
  },
  activity: {
    label: 'ACTIVITY / EXCURSION VOUCHER',
    fileSlug: 'Activity-Voucher',
    badgeText: 'CONFIRMED ACTIVITY & EVENT · NO PRICING DISPLAYED',
    primaryRgb: [91, 33, 182],
    bgRgb: [245, 243, 255],
    borderRgb: [196, 181, 253],
    textRgb: [76, 29, 149],
    rightBoxTitle: 'ACTIVITY & REPORTING INFO',
    tableHeading: 'CONFIRMED ACTIVITIES, EVENTS & SIGHTSEEING',
    instructions: [
      '1. Present this voucher along with valid photo ID at the activity counter / venue entrance 20 minutes before reporting time.',
      '2. Outdoor excursions (gondola, shikara, rafting, safaris, concerts) remain subject to weather and local authority clearances.',
      '3. Optional add-ons, camera fees, tips, or personal purchases are payable directly at the venue.',
    ],
  },
};

export function generateCategorizedBookingVoucherPdf(
  detail: {
    booking_no: string;
    booking_type: string;
    booking_date?: string;
    travel_start?: string | null;
    travel_end?: string | null;
    operations_status?: string;
    special_instructions?: string | null;
    customer?: { name?: string; mobile?: string | null } | null;
    agent?: { trading_name?: string } | null;
    lead?: { contact_name?: string; mobile?: string | null } | null;
    travellers: Array<{ full_name: string; nationality: string; document_ref_masked?: string | null }>;
    services: Array<{ description: string; service_type: string; supplier?: { name?: string } | null }>;
  },
  category: VoucherCategory,
  company?: PdfCompanyMeta
): void {
  const theme = VOUCHER_THEMES[category];
  const filteredServices = detail.services.filter((s) => classifyVoucherCategory(s.service_type, s.description) === category);
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageWidth - margin * 2;
  const co = { ...DEFAULT_COMPANY, ...company };

  let y = drawDocumentHeader(
    doc,
    theme.label,
    detail.booking_no,
    co,
    `${detail.booking_type.toUpperCase()}  |  ${(detail.operations_status || 'CONFIRMED').toUpperCase()}  |  PREPAID`
  );

  // Colored confirmation strip (strictly ZERO pricing)
  doc.setFillColor(...theme.bgRgb);
  doc.setDrawColor(...theme.borderRgb);
  doc.roundedRect(margin, y, usableW, 11, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...theme.textRgb);
  doc.text(theme.badgeText, margin + 4, y + 6.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.text(`Issued: ${formatDate(detail.booking_date || new Date())}`, pageWidth - margin - 4, y + 6.8, { align: 'right' });
  y += 16;

  const guestName = detail.customer?.name || detail.agent?.trading_name || detail.lead?.contact_name || 'Confirmed Guest';
  const guestMobile = detail.customer?.mobile || detail.lead?.mobile || null;
  const supplierNames = Array.from(new Set(filteredServices.map((s) => s.supplier?.name).filter(Boolean) as string[]));

  y = drawKeyValueGrid(
    doc,
    y,
    'GUEST & BOOKING REFERENCE',
    [
      `Lead Guest / Agency: ${guestName}`,
      ...(guestMobile ? [`Contact Mobile: ${guestMobile}`] : []),
      `Booking Ref: ${detail.booking_no}`,
      `Total Travellers: ${detail.travellers.length || 'As Booked'}`,
    ],
    theme.rightBoxTitle,
    [
      `Service Type: ${category.toUpperCase()}`,
      `Travel Window: ${formatDate(detail.travel_start)} to ${formatDate(detail.travel_end)}`,
      `Supplier / Partner: ${supplierNames.length > 0 ? supplierNames.join(', ') : 'Assigned by Operations'}`,
      `Payment Status: PREPAID (No fare shown)`,
    ]
  );

  if (detail.travellers.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(...theme.primaryRgb);
    doc.text(`PASSENGER / GUEST MANIFEST (${detail.travellers.length})`, margin, y);
    y += 4;

    doc.setFillColor(...theme.primaryRgb);
    doc.rect(margin, y, usableW, 6.8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.8);
    doc.text('#', margin + 2, y + 4.7);
    doc.text('Full Name', margin + 12, y + 4.7);
    doc.text('Nationality', margin + 106, y + 4.7);
    doc.text('ID / Passport Ref', margin + 144, y + 4.7);
    y += 6.8;

    detail.travellers.forEach((t, idx) => {
      if (y > pageHeight - 34) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, 6.2, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 6.2, margin + usableW, y + 6.2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(idx + 1), margin + 2, y + 4.3);
      doc.text(pdfSafeText(t.full_name), margin + 12, y + 4.3);
      doc.text(pdfSafeText(t.nationality || 'Indian'), margin + 106, y + 4.3);
      doc.text(pdfSafeText(t.document_ref_masked || 'Carry Govt ID'), margin + 144, y + 4.3);
      y += 6.2;
    });
    y += 7;
  }

  if (y > pageHeight - 40) { doc.addPage(); y = 20; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...theme.primaryRgb);
  doc.text(`${theme.tableHeading} (${filteredServices.length})`, margin, y);
  y += 4;

  doc.setFillColor(...theme.primaryRgb);
  doc.rect(margin, y, usableW, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('#', margin + 2, y + 4.8);
  doc.text('Service Details', margin + 12, y + 4.8);
  doc.text('Category / Supplier', margin + 128, y + 4.8);
  y += 7;

  if (filteredServices.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text('No line items attached under this service category yet.', margin + 3, y + 5);
    y += 9;
  } else {
    filteredServices.forEach((s, idx) => {
      const descLines = doc.splitTextToSize(pdfSafeText(s.description), 110) as string[];
      const metaText = pdfSafeText(s.supplier?.name ? `${s.service_type} · ${s.supplier.name}` : s.service_type);
      const rowH = Math.max(6.8, descLines.length * 4.2 + 2.6);
      if (y + rowH > pageHeight - 36) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowH, margin + usableW, y + rowH);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(idx + 1), margin + 2, y + 4.5);
      doc.text(descLines, margin + 12, y + 4.5);
      doc.setTextColor(...theme.textRgb);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.4);
      doc.text(doc.splitTextToSize(metaText, usableW - 130) as string[], margin + 128, y + 4.5);
      y += rowH;
    });
  }
  y += 7;

  if (detail.special_instructions) {
    if (y > pageHeight - 28) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...theme.textRgb);
    doc.text('SPECIAL INSTRUCTIONS:', margin, y);
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(51, 65, 85);
    const noteLines = doc.splitTextToSize(pdfSafeText(detail.special_instructions), usableW) as string[];
    doc.text(noteLines, margin, y);
    y += noteLines.length * 3.8 + 4;
  }

  if (y > pageHeight - 34) { doc.addPage(); y = 20; }
  doc.setFillColor(...theme.bgRgb);
  doc.setDrawColor(...theme.borderRgb);
  doc.roundedRect(margin, y, usableW, 29, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...theme.textRgb);
  doc.text(`IMPORTANT ${category.toUpperCase()} INSTRUCTIONS`, margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 41, 59);
  let iy = y + 11.5;
  theme.instructions.forEach((line) => {
    doc.text(pdfSafeText(line), margin + 4, iy);
    iy += 4.5;
  });
  doc.text(
    pdfSafeText(`24x7 Support: ${co.phone || '+91 22 4000 1234'}  |  ${co.email || 'accounts@justtours.in'}`),
    margin + 4,
    iy + 1
  );

  addDocumentFooters(doc, `Issued by ${co.name || 'JUST Tours & Travels'} · Service Voucher (Zero Pricing Displayed)`);
  doc.save(`${detail.booking_no.replace(/\//g, '-')}-${theme.fileSlug}.pdf`);
}

export function generateBookingVoucherPdf(
  detail: {
    booking_no: string;
    booking_type: string;
    booking_date?: string;
    travel_start?: string | null;
    travel_end?: string | null;
    total?: string | number;
    advance_received?: string | number;
    balance?: string | number;
    financial_status?: string;
    operations_status?: string;
    customer?: { name?: string } | null;
    agent?: { trading_name?: string } | null;
    lead?: { contact_name?: string } | null;
    travellers: Array<{ full_name: string; nationality: string; document_ref_masked?: string | null }>;
    services: Array<{ description: string; service_type: string; selling_value?: string | number; supplier?: { name?: string } | null }>;
  },
  company?: PdfCompanyMeta
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageWidth - margin * 2;

  let y = drawDocumentHeader(
    doc,
    'BOOKING CONFIRMATION VOUCHER',
    detail.booking_no,
    company,
    `${detail.booking_type.toUpperCase()}  |  ${(detail.operations_status || 'CONFIRMED').toUpperCase()}  |  PREPAID`
  );

  const clientName = detail.customer?.name || detail.agent?.trading_name || detail.lead?.contact_name || '—';
  // Strictly ZERO pricing shown on guest/supplier confirmation vouchers
  y = drawKeyValueGrid(
    doc,
    y,
    'CLIENT & TRAVEL DETAILS',
    [
      `Client / Agency: ${clientName}`,
      `Travel Dates: ${formatDate(detail.travel_start)} to ${formatDate(detail.travel_end)}`,
      `Booking Date: ${detail.booking_date ? formatDate(detail.booking_date) : '—'}`,
    ],
    'CONFIRMATION SUMMARY',
    [
      `Status: ${(detail.operations_status || 'confirmed').toUpperCase()} (PREPAID)`,
      `Travellers: ${detail.travellers.length || 'As Booked'}`,
      `Total Confirmed Services: ${detail.services.length}`,
    ]
  );

  if (detail.travellers.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text(`TRAVELLERS (${detail.travellers.length})`, margin, y);
    y += 4;

    doc.setFillColor(30, 58, 138);
    doc.rect(margin, y, usableW, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('#', margin + 2, y + 4.8);
    doc.text('Full Name', margin + 12, y + 4.8);
    doc.text('Nationality', margin + 100, y + 4.8);
    doc.text('Document Ref', margin + 140, y + 4.8);
    y += 7;

    detail.travellers.forEach((t, idx) => {
      if (y > pageHeight - 25) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, 6.5, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 6.5, margin + usableW, y + 6.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(idx + 1), margin + 2, y + 4.5);
      doc.text(pdfSafeText(t.full_name), margin + 12, y + 4.5);
      doc.text(pdfSafeText(t.nationality), margin + 100, y + 4.5);
      doc.text(pdfSafeText(t.document_ref_masked || '—'), margin + 140, y + 4.5);
      y += 6.5;
    });
    y += 7;
  }

  const categories: VoucherCategory[] = ['flight', 'hotel', 'vehicle', 'activity'];
  categories.forEach((cat) => {
    const items = detail.services.filter((s) => classifyVoucherCategory(s.service_type, s.description) === cat);
    if (items.length === 0) return;
    const t = VOUCHER_THEMES[cat];
    if (y > pageHeight - 36) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.2);
    doc.setTextColor(...t.primaryRgb);
    doc.text(`${t.tableHeading} (${items.length})`, margin, y);
    y += 3.5;

    doc.setFillColor(...t.primaryRgb);
    doc.rect(margin, y, usableW, 6.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.8);
    doc.text('#', margin + 2, y + 4.5);
    doc.text('Service Description', margin + 12, y + 4.5);
    doc.text('Type / Supplier', margin + 128, y + 4.5);
    y += 6.5;

    items.forEach((s, idx) => {
      const descLines = doc.splitTextToSize(pdfSafeText(s.description), 110) as string[];
      const rowH = Math.max(6.2, descLines.length * 4 + 2.4);
      if (y + rowH > pageHeight - 20) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowH, margin + usableW, y + rowH);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(idx + 1), margin + 2, y + 4.3);
      doc.text(descLines, margin + 12, y + 4.3);
      doc.text(pdfSafeText(s.supplier?.name ? `${s.service_type} · ${s.supplier.name}` : s.service_type), margin + 128, y + 4.3);
      y += rowH;
    });
    y += 6;
  });

  addDocumentFooters(doc, 'Please carry a valid government photo ID / passport during travel. Zero pricing displayed.');
  doc.save(`${detail.booking_no.replace(/\//g, '-')}-Confirmation-Voucher.pdf`);
}

export function generateServiceVoucherPdf(
  v: {
    voucher_no: string;
    voucher_type: string;
    issued_at?: string | null;
    status?: string;
    booking_id: string;
    booking?: {
      booking_no?: string;
      travel_start?: string | null;
      travel_end?: string | null;
      pax?: { adults?: number; children?: number; infants?: number } | null;
      customer?: { name?: string; mobile?: string | null } | null;
      agent?: { trading_name?: string } | null;
      travellers?: Array<{ full_name: string; nationality?: string; document_ref_masked?: string | null }>;
      services?: Array<{ service_type?: string; description: string }>;
    } | null;
    reservation?: {
      confirmation_no?: string | null;
      check_in?: string | null;
      check_out?: string | null;
      rooms?: number;
      room_type?: string | null;
      hotel?: { name?: string; address?: string | null } | null;
      supplier?: { name?: string; mobile?: string | null } | null;
    } | null;
  },
  company?: PdfCompanyMeta
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 14;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const usableW = pageWidth - margin * 2;
  const co = { ...DEFAULT_COMPANY, ...company };
  const svcTheme = VOUCHER_THEMES[classifyVoucherCategory(v.voucher_type)];

  let y = drawDocumentHeader(
    doc,
    svcTheme.label,
    v.voucher_no,
    co,
    `STATUS: ${(v.status || 'ISSUED').toUpperCase()}  |  PREPAID`
  );

  // Top confirmation banner strip (zero pricing)
  doc.setFillColor(...svcTheme.bgRgb);
  doc.setDrawColor(...svcTheme.borderRgb);
  doc.roundedRect(margin, y, usableW, 11, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...svcTheme.textRgb);
  doc.text(svcTheme.badgeText, margin + 4, y + 6.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    `Issued: ${v.issued_at ? formatDate(v.issued_at, true) : formatDate(new Date())}`,
    pageWidth - margin - 4,
    y + 6.8,
    { align: 'right' }
  );
  y += 16;

  const guestName = v.booking?.customer?.name || v.booking?.agent?.trading_name || 'Confirmed Guest';
  const checkInDate = v.reservation?.check_in || v.booking?.travel_start || null;
  const checkOutDate = v.reservation?.check_out || v.booking?.travel_end || null;
  const nightsCount =
    checkInDate && checkOutDate
      ? Math.max(0, Math.round((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / 86400000))
      : null;
  const paxObj = v.booking?.pax;
  const paxTotal = paxObj
    ? (Number(paxObj.adults || 0) + Number(paxObj.children || 0) + Number(paxObj.infants || 0))
    : (v.booking?.travellers || []).length;
  const paxLabel = paxObj
    ? `${paxTotal} Persons (${Number(paxObj.adults || 0)}A${Number(paxObj.children || 0) > 0 ? `, ${paxObj.children}C` : ''}${Number(paxObj.infants || 0) > 0 ? `, ${paxObj.infants}I` : ''})`
    : paxTotal > 0
      ? `${paxTotal} Persons`
      : '—';

  const travelWindow =
    v.booking?.travel_start || v.booking?.travel_end
      ? `${formatDate(v.booking?.travel_start)} to ${formatDate(v.booking?.travel_end)}`
      : 'As per booked itinerary';

  const leftInfo = [
    `Guest / Agency: ${guestName}`,
    ...(v.booking?.customer?.mobile ? [`Guest Contact: ${v.booking.customer.mobile}`] : []),
    `Booking Ref: ${v.booking?.booking_no || v.booking_id}`,
    `Travel Dates: ${travelWindow}`,
    `No. of Persons: ${paxLabel}`,
  ];

  const rightInfo = v.reservation
    ? [
        `Property / Supplier: ${v.reservation.hotel?.name || v.reservation.supplier?.name || 'Confirmed Partner'}`,
        `Confirmation #: ${v.reservation.confirmation_no || 'Confirmed'}`,
        `Check-In Date: ${checkInDate ? formatDate(checkInDate) : '—'}`,
        `Check-Out Date: ${checkOutDate ? formatDate(checkOutDate) : '—'}`,
        `No. of Nights: ${nightsCount !== null ? `${nightsCount} Nights` : '—'}`,
        `No. of Rooms: ${v.reservation.rooms || 1}${v.reservation.room_type ? ` (${v.reservation.room_type})` : ''}`,
      ]
    : [
        `Voucher Type: ${v.voucher_type.toUpperCase()}`,
        `Check-In Date: ${checkInDate ? formatDate(checkInDate) : '—'}`,
        `Check-Out Date: ${checkOutDate ? formatDate(checkOutDate) : '—'}`,
        `No. of Nights: ${nightsCount !== null ? `${nightsCount} Nights` : '—'}`,
        `No. of Rooms: As per booking`,
        `Payment Status: PREPAID BY ${(co.name || 'JUST TOURS').toUpperCase()}`,
      ];

  y = drawKeyValueGrid(doc, y, 'GUEST & BOOKING REFERENCE', leftInfo, 'RESERVATION / SERVICE INFO', rightInfo);

  const travellers = v.booking?.travellers || [];
  if (travellers.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 58, 138);
    doc.text(`GUEST MANIFEST (${travellers.length} TRAVELLERS)`, margin, y);
    y += 4;

    doc.setFillColor(30, 58, 138);
    doc.rect(margin, y, usableW, 6.8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7.8);
    doc.text('#', margin + 2, y + 4.7);
    doc.text('Passenger Name', margin + 12, y + 4.7);
    doc.text('Nationality', margin + 108, y + 4.7);
    doc.text('ID / Passport Ref', margin + 145, y + 4.7);
    y += 6.8;

    travellers.forEach((t, idx) => {
      if (y > pageHeight - 36) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, 6.2, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + 6.2, margin + usableW, y + 6.2);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(idx + 1), margin + 2, y + 4.3);
      doc.text(pdfSafeText(t.full_name), margin + 12, y + 4.3);
      doc.text(pdfSafeText(t.nationality || 'Indian'), margin + 108, y + 4.3);
      doc.text(pdfSafeText(t.document_ref_masked || 'Carry Govt ID'), margin + 145, y + 4.3);
      y += 6.2;
    });
    y += 7;
  }

  const services = v.booking?.services || [];
  if (services.length > 0) {
    if (y > pageHeight - 40) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 58, 138);
    doc.text('INCLUDED CONFIRMED SERVICES', margin, y);
    y += 4;

    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.rect(margin, y, usableW, 6.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.setTextColor(30, 41, 59);
    doc.text('Category', margin + 3, y + 4.5);
    doc.text('Service Details', margin + 40, y + 4.5);
    y += 6.5;

    services.forEach((s, idx) => {
      const descLines = doc.splitTextToSize(pdfSafeText(s.description), usableW - 44) as string[];
      const rowH = Math.max(6.2, descLines.length * 4 + 2.4);
      if (y + rowH > pageHeight - 36) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowH, margin + usableW, y + rowH);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(30, 58, 138);
      doc.text(pdfSafeText(s.service_type || 'Service'), margin + 3, y + 4.3);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(descLines, margin + 40, y + 4.3);
      y += rowH;
    });
    y += 7;
  }

  if (y > pageHeight - 36) { doc.addPage(); y = 20; }
  doc.setFillColor(...svcTheme.bgRgb);
  doc.setDrawColor(...svcTheme.borderRgb);
  doc.roundedRect(margin, y, usableW, 29, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...svcTheme.textRgb);
  doc.text(`IMPORTANT ${classifyVoucherCategory(v.voucher_type).toUpperCase()} INSTRUCTIONS`, margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(30, 41, 59);
  let sy = y + 11.5;
  svcTheme.instructions.forEach((line) => {
    doc.text(pdfSafeText(line), margin + 4, sy);
    sy += 4.5;
  });
  doc.text(
    pdfSafeText(`24x7 Travel Desk Support: ${co.phone || '+91 22 4000 1234'}  |  ${co.email || 'accounts@justtours.in'}`),
    margin + 4,
    sy + 1
  );

  addDocumentFooters(doc, `Issued by ${co.name || 'JUST Tours & Travels'} · Non-transferable service confirmation.`);
  doc.save(`${v.voucher_no.replace(/\//g, '-')}.pdf`);
}

export function generateQuotationPdf(
  q: {
    quotation_no: string;
    revision_no: number;
    title?: string | null;
    issue_date?: string | null;
    valid_until?: string | null;
    travel_start?: string | null;
    travel_end?: string | null;
    status?: string;
    destinations_route?: string | null;
    pax_adults?: number;
    pax_children?: number;
    pax_infants?: number;
    grand_total: string | number;
    early_bird_offer?: string | null;
    inclusions?: string | null;
    exclusions?: string | null;
    terms?: string | null;
    cancellation_policy?: string | null;
    isB2B?: boolean;
    agent?: { trading_name?: string } | null;
    customer?: { name?: string } | null;
    lead?: { contact_name?: string; mobile?: string | null } | null;
    days?: Array<{ day_no: number; day_date?: string | null; destination_name?: string | null; title?: string | null; description?: string | null }>;
    items: Array<{
      day_no?: number | null;
      service_type?: string;
      description: string;
      hotel_option?: string | number | null;
      room_type?: string | null;
      meal_plan?: string | null;
      vehicle_category?: string | null;
      season_name?: string | null;
      check_in?: string | null;
      check_out?: string | null;
      notes?: string | null;
      qty?: number | string;
      unit_rate?: string | number;
      total?: string | number;
    }>;
  },
  company?: PdfCompanyMeta,
  customTotalLabel?: string
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageWidth - margin * 2;
  const co = { ...DEFAULT_COMPANY, ...company };

  let y = drawDocumentHeader(
    doc,
    q.isB2B ? 'PARTNER TRAVEL PROPOSAL' : 'CUSTOM HOLIDAY ITINERARY',
    `${q.quotation_no} (Rev ${q.revision_no})`,
    co,
    q.status ? `Status: ${q.status.replace(/_/g, ' ').toUpperCase()}` : undefined
  );

  const party = q.agent?.trading_name || q.lead?.contact_name || q.customer?.name || 'Valued Guest';
  const paxLine = `${q.pax_adults ?? 2} Adults${(q.pax_children ?? 0) > 0 ? `, ${q.pax_children} Children` : ''}${(q.pax_infants ?? 0) > 0 ? `, ${q.pax_infants} Infants` : ''}`;
  const dateRange =
    q.travel_start || q.travel_end
      ? `${formatDate(q.travel_start)} to ${formatDate(q.travel_end)}`
      : 'Flexible Travel Dates';

  // Hero Proposal Banner with Left Accent + Right Total Pill
  const heroTitle = q.title || (q.destinations_route ? `${q.destinations_route} Travel Proposal` : 'Curated Travel Proposal');
  const titleLines = doc.splitTextToSize(pdfSafeText(heroTitle), usableW - 62) as string[];
  const heroH = Math.max(20, 11 + titleLines.length * 5.2);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, usableW, heroH, 2, 2, 'FD');
  doc.setFillColor(37, 99, 235);
  doc.rect(margin, y, 2.5, heroH, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12.5);
  doc.setTextColor(15, 23, 42);
  doc.text(titleLines, margin + 6, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  const subStrip = `${q.destinations_route || 'Custom Route'}  |  ${dateRange}  |  ${paxLine}`;
  doc.text(pdfSafeText(subStrip).slice(0, 82), margin + 6, y + heroH - 3.5);

  // Right-side Investment Badge inside Hero
  const priceBoxW = 50;
  const priceBoxX = pageWidth - margin - priceBoxW - 3;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(priceBoxX, y + 3, priceBoxW, heroH - 6, 1.5, 1.5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(37, 99, 235);
  doc.text(pdfSafeText((customTotalLabel || 'TOTAL PACKAGE PRICE').toUpperCase()).slice(0, 26), priceBoxX + priceBoxW / 2, y + 7.2, { align: 'center' });
  doc.setFontSize(11);
  doc.setTextColor(30, 58, 138);
  doc.text(moneyPdf(q.grand_total), priceBoxX + priceBoxW / 2, y + 13.5, { align: 'center' });
  y += heroH + 5;

  y = drawKeyValueGrid(
    doc,
    y,
    q.isB2B ? 'PREPARED FOR PARTNER' : 'PREPARED FOR GUEST',
    [
      `${party}${q.lead?.mobile ? ` (${q.lead.mobile})` : ''}`,
      `Route: ${q.destinations_route || 'Custom Curated Route'}`,
      `Travellers: ${paxLine}`,
    ],
    'PROPOSAL DETAILS',
    [
      `Proposal No: ${q.quotation_no} (Rev ${q.revision_no})`,
      `Issue Date: ${q.issue_date ? formatDate(q.issue_date) : '—'}`,
      `Valid Until: ${q.valid_until ? formatDate(q.valid_until) : '—'}`,
    ]
  );

  if (q.early_bird_offer) {
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(252, 211, 77);
    doc.roundedRect(margin, y, usableW, 9, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(146, 64, 14);
    doc.text(pdfSafeText(`SPECIAL OFFER: ${q.early_bird_offer}`), margin + 4, y + 5.8);
    y += 13;
  }

  if (q.days && q.days.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 58, 138);
    doc.text('DAY-BY-DAY CURATED ITINERARY', margin, y);
    y += 5;

    const getTagStyle = (serviceType?: string): { tag: string; fill: [number, number, number]; text: [number, number, number] } => {
      const sLower = (serviceType || '').toLowerCase();
      if (sLower.includes('accom') || sLower.includes('hotel')) return { tag: 'STAY', fill: [224, 231, 255], text: [55, 48, 163] };
      if (sLower.includes('trans') || sLower.includes('cab')) return { tag: 'CAB', fill: [254, 243, 199], text: [146, 64, 14] };
      if (sLower.includes('act') || sLower.includes('sight')) return { tag: 'EXCURSION', fill: [209, 250, 229], text: [6, 95, 70] };
      if (sLower.includes('flight')) return { tag: 'FLIGHT', fill: [224, 242, 254], text: [7, 89, 133] };
      return { tag: (serviceType || 'SERVICE').toUpperCase().slice(0, 10), fill: [241, 245, 249], text: [51, 65, 85] };
    };

    q.days.forEach((day) => {
      if (y > pageHeight - 36) { doc.addPage(); y = 20; }
      doc.setFillColor(30, 58, 138);
      doc.roundedRect(margin, y, usableW, 8, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(255, 255, 255);
      const dayTitle = `DAY ${day.day_no}${day.destination_name ? ` : ${day.destination_name}` : ''}${day.title ? ` — ${day.title}` : ''}`;
      doc.text(pdfSafeText(dayTitle).slice(0, 74), margin + 3.5, y + 5.4);
      if (day.day_date) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(191, 219, 254);
        doc.text(formatDate(day.day_date), pageWidth - margin - 3.5, y + 5.4, { align: 'right' });
      }
      y += 10.5;

      const bodyStartY = y;
      if (day.description) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(51, 65, 85);
        const dayWrapped = doc.splitTextToSize(pdfSafeText(day.description), usableW - 8) as string[];
        doc.text(dayWrapped, margin + 5, y);
        y += dayWrapped.length * 4.2 + 2.5;
      }

      const dItems = q.items.filter((it) => Number(it.day_no || 1) === day.day_no);
      dItems.forEach((it) => {
        if (y > pageHeight - 24) { doc.addPage(); y = 20; }
        const style = getTagStyle(it.service_type);
        const badgeW = 20;
        doc.setFillColor(...style.fill);
        doc.roundedRect(margin + 5, y - 3.2, badgeW, 4.5, 1, 1, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.6);
        doc.setTextColor(...style.text);
        doc.text(style.tag, margin + 5 + badgeW / 2, y, { align: 'center' });

        const opt = it.hotel_option ? ` [Option ${it.hotel_option}]` : '';
        const metaParts = [
          it.room_type ? `Room: ${it.room_type}` : '',
          it.meal_plan ? `Meal: ${it.meal_plan}` : '',
          it.vehicle_category ? `Vehicle: ${it.vehicle_category}` : '',
          it.season_name ? it.season_name : '',
          it.check_in && it.check_out ? `${formatDate(it.check_in)} to ${formatDate(it.check_out)}` : '',
        ].filter(Boolean);
        const line = `${it.description}${opt}${metaParts.length ? `  (${metaParts.join(' · ')})` : ''}`;
        const wrapped = doc.splitTextToSize(pdfSafeText(line), usableW - badgeW - 12) as string[];
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.1);
        doc.setTextColor(15, 23, 42);
        doc.text(wrapped, margin + 5 + badgeW + 3, y);
        y += wrapped.length * 4.2 + 1.2;
        if (it.notes) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(100, 116, 139);
          const noteWrap = doc.splitTextToSize(pdfSafeText(it.notes), usableW - badgeW - 14) as string[];
          doc.text(noteWrap, margin + 5 + badgeW + 3, y);
          y += noteWrap.length * 3.8 + 1.2;
        }
      });

      if (y > bodyStartY) {
        doc.setDrawColor(147, 197, 253);
        doc.setLineWidth(0.7);
        doc.line(margin + 2, bodyStartY - 1.5, margin + 2, y - 1.5);
        doc.setLineWidth(0.2);
      }
      y += 4;
    });
  } else if (q.items.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text('QUOTED SERVICES & PRICING', margin, y);
    y += 4;

    doc.setFillColor(30, 58, 138);
    doc.rect(margin, y, usableW, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('#', margin + 2, y + 4.8);
    doc.text('Description', margin + 12, y + 4.8);
    doc.text('Qty', margin + 115, y + 4.8, { align: 'right' });
    doc.text('Unit Rate', margin + 148, y + 4.8, { align: 'right' });
    doc.text('Total', pageWidth - margin - 2, y + 4.8, { align: 'right' });
    y += 7;

    q.items.forEach((it, idx) => {
      const descLines = doc.splitTextToSize(pdfSafeText(it.description), 96) as string[];
      const rowH = Math.max(6.5, descLines.length * 4.2 + 2.5);
      if (y + rowH > pageHeight - 25) { doc.addPage(); y = 20; }
      if (idx % 2 === 1) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, usableW, rowH, 'F');
      }
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y + rowH, margin + usableW, y + rowH);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(15, 23, 42);
      doc.text(String(idx + 1), margin + 2, y + 4.5);
      doc.text(descLines, margin + 12, y + 4.5);
      doc.text(String(it.qty ?? 1), margin + 115, y + 4.5, { align: 'right' });
      doc.text(moneyPdf(it.unit_rate ?? 0), margin + 148, y + 4.5, { align: 'right' });
      doc.text(moneyPdf(it.total ?? 0), pageWidth - margin - 2, y + 4.5, { align: 'right' });
      y += rowH;
    });
    y += 6;
  }

  // Investment & Bank Summary Card
  if (y > pageHeight - 42) { doc.addPage(); y = 20; }
  const invBoxH = co.bank_details?.bank_name ? 24 : 16;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(margin, y, usableW, invBoxH, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 58, 138);
  doc.text(pdfSafeText((customTotalLabel || 'TOTAL PACKAGE INVESTMENT').toUpperCase()), margin + 4, y + 6);
  doc.setFontSize(12);
  doc.text(moneyPdf(q.grand_total), pageWidth - margin - 4, y + 6.5, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(51, 65, 85);
  doc.text(pdfSafeText(`In Words: ${amountInWordsINR(q.grand_total)}`), margin + 4, y + 12);
  if (co.bank_details?.bank_name) {
    const bankLine = [
      `Bank: ${co.bank_details.bank_name}`,
      co.bank_details.account_name ? `A/C: ${co.bank_details.account_name}` : '',
      co.bank_details.account_number ? `No: ${co.bank_details.account_number}` : '',
      co.bank_details.ifsc ? `IFSC: ${co.bank_details.ifsc}` : '',
    ].filter(Boolean).join('  |  ');
    doc.setFontSize(7.4);
    doc.setTextColor(71, 85, 105);
    doc.text(pdfSafeText(bankLine), margin + 4, y + 18.5);
  }
  y += invBoxH + 6;

  // Inclusions / Exclusions / Terms blocks
  if (q.inclusions || q.exclusions || q.terms || q.cancellation_policy) {
    if (y > pageHeight - 50) { doc.addPage(); y = 20; }
    if (q.inclusions || q.exclusions) {
      const incLines = doc.splitTextToSize(pdfSafeText(q.inclusions || 'As per itinerary above.'), (usableW - 6) / 2 - 6) as string[];
      const excLines = doc.splitTextToSize(pdfSafeText(q.exclusions || 'Personal expenses, airfare unless listed.'), (usableW - 6) / 2 - 6) as string[];
      const blockH = Math.min(72, 12 + Math.max(incLines.length, excLines.length) * 4);
      const halfW = (usableW - 6) / 2;

      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(167, 243, 208);
      doc.roundedRect(margin, y, halfW, blockH, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(6, 95, 70);
      doc.text('PACKAGE INCLUSIONS', margin + 3.5, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(30, 41, 59);
      doc.text(incLines.slice(0, 14), margin + 3.5, y + 11);

      doc.setFillColor(255, 241, 242);
      doc.setDrawColor(254, 205, 211);
      doc.roundedRect(margin + halfW + 6, y, halfW, blockH, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.3);
      doc.setTextColor(159, 18, 57);
      doc.text('PACKAGE EXCLUSIONS', margin + halfW + 9.5, y + 6);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.6);
      doc.setTextColor(30, 41, 59);
      doc.text(excLines.slice(0, 14), margin + halfW + 9.5, y + 11);
      y += blockH + 5;
    }

    if (q.terms || q.cancellation_policy) {
      if (y > pageHeight - 36) { doc.addPage(); y = 20; }
      const policyText = [q.terms, q.cancellation_policy].filter(Boolean).join('\n');
      const polLines = doc.splitTextToSize(pdfSafeText(policyText), usableW - 8) as string[];
      const polH = Math.min(48, 11 + polLines.length * 3.8);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y, usableW, polH, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.2);
      doc.setTextColor(30, 58, 138);
      doc.text('BOOKING TERMS & CANCELLATION POLICY', margin + 4, y + 5.8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(71, 85, 105);
      doc.text(polLines.slice(0, 10), margin + 4, y + 10.5);
    }
  }

  addDocumentFooters(doc, `Prepared by ${co.name || 'JUST Tours & Travels'} · Rates subject to availability at confirmation.`);
  doc.save(`${q.quotation_no.replace(/\//g, '-')}-Rev${q.revision_no}.pdf`);
}

export function generatePackageItineraryPdf(
  pkg: {
    package_code: string;
    name: string;
    duration_days: number;
    duration_nights: number;
    category: string;
    meal_plan?: string | null;
    selling_price: string | number;
    days: Array<{
      day_no: number;
      title?: string | null;
      description?: string | null;
      meals?: string | null;
      transport?: string | null;
      destination?: { name?: string } | null;
      hotel?: { name?: string } | null;
    }>;
  },
  company?: PdfCompanyMeta
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageWidth - margin * 2;
  const co = { ...DEFAULT_COMPANY, ...company };

  let y = drawDocumentHeader(
    doc,
    'TOUR PACKAGE ITINERARY',
    pkg.package_code,
    company,
    `${pkg.duration_days}D / ${pkg.duration_nights}N  |  ${pkg.category.replace(/_/g, ' ').toUpperCase()}`
  );

  // Luxury Package Hero Box
  const routeNames = Array.from(
    new Set(pkg.days.map((d) => d.destination?.name).filter((n): n is string => Boolean(n && n.trim())))
  );
  const routeSummary = routeNames.length > 0 ? routeNames.join(' -> ') : `${pkg.duration_days} Days Curated Holiday`;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, usableW, 22, 2.5, 2.5, 'FD');
  doc.setFillColor(30, 58, 138);
  doc.rect(margin, y, 2.8, 22, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfSafeText(pkg.name).slice(0, 52), margin + 6, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(71, 85, 105);
  doc.text(pdfSafeText(`Route: ${routeSummary}`).slice(0, 68), margin + 6, y + 13);
  doc.text(
    pdfSafeText(`Duration: ${pkg.duration_days} Days / ${pkg.duration_nights} Nights   |   Meal Plan: ${pkg.meal_plan || 'Custom'}`),
    margin + 6,
    y + 18.2
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('PACKAGE INVESTMENT', pageWidth - margin - 4, y + 7, { align: 'right' });
  doc.setFontSize(12);
  doc.setTextColor(30, 58, 138);
  doc.text(moneyPdf(pkg.selling_price), pageWidth - margin - 4, y + 14.5, { align: 'right' });
  y += 28;

  // Section Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 58, 138);
  doc.text('DAY-BY-DAY HOLIDAY HIGHLIGHTS', margin, y);
  y += 4;

  pkg.days.forEach((d) => {
    const metaParts = [
      d.hotel?.name ? `[STAY] ${d.hotel.name}` : '',
      d.meals ? `[MEALS] ${d.meals}` : '',
      d.transport ? `[CAB] ${d.transport}` : '',
    ].filter(Boolean);
    const metaLine = metaParts.join('   |   ');
    const wrappedDesc = d.description
      ? (doc.splitTextToSize(pdfSafeText(d.description), usableW - 10) as string[])
      : [];
    const cardHeight = 11 + (metaLine ? 6 : 0) + (wrappedDesc.length > 0 ? wrappedDesc.length * 4.2 + 3 : 2);

    if (y + cardHeight > pageHeight - 20) {
      doc.addPage();
      y = 18;
    }

    // Card shell
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, usableW, cardHeight, 2, 2, 'FD');

    // Navy Day Pill Header
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(margin, y, usableW, 8, 2, 2, 'F');
    doc.rect(margin, y + 5, usableW, 3, 'F');

    doc.setFillColor(56, 189, 248);
    doc.roundedRect(margin + 3, y + 1.5, 16, 5, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`DAY ${d.day_no}`, margin + 11, y + 5, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(pdfSafeText(d.title || 'Day Itinerary').slice(0, 56), margin + 22, y + 5.2);

    if (d.destination?.name) {
      doc.setFontSize(7.8);
      doc.setTextColor(186, 230, 253);
      doc.text(pdfSafeText(d.destination.name), pageWidth - margin - 3.5, y + 5.1, { align: 'right' });
    }

    let innerY = y + 12;

    if (metaLine) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(30, 58, 138);
      doc.text(pdfSafeText(metaLine).slice(0, 100), margin + 4, innerY);
      innerY += 5.5;
    }

    if (wrappedDesc.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.1);
      doc.setTextColor(51, 65, 85);
      doc.text(wrappedDesc, margin + 4, innerY);
    }

    y += cardHeight + 4;
  });

  addDocumentFooters(doc, `Prepared by ${co.name}  |  Subject to availability at the time of booking.`);
  doc.save(`${pkg.package_code.replace(/\//g, '-')}-itinerary.pdf`);
}
