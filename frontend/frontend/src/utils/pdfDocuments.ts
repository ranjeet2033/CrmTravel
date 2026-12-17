import { jsPDF } from 'jspdf';
import { formatDate, formatINR } from './formatters';
import { pdfSafeText } from './tableExport';

export interface PdfCompanyMeta {
  name?: string;
  gstin?: string | null;
  state_code?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
}

const DEFAULT_COMPANY: PdfCompanyMeta = {
  name: 'JUST Tours & Travels Pvt Ltd',
  gstin: '27AAACJ1234F1Z5',
  state_code: '27',
  address: 'Mumbai, Maharashtra, India',
  phone: '+91 22 4000 1234',
  email: 'accounts@justtours.in',
};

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

  // Top dark navy header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setFillColor(37, 99, 235);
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
  doc.setTextColor(96, 165, 250);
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

  const docTypeLabel = inv.invoice_type.replace(/_/g, ' ').toUpperCase();
  let y = drawDocumentHeader(
    doc,
    docTypeLabel,
    inv.invoice_no || 'DRAFT INVOICE',
    company,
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
      `GSTIN / UIN: ${partyGstin}`,
      `Address: ${partyAddr}`,
      ...(partyEmail ? [`Email: ${partyEmail}`] : []),
    ],
    'INVOICE DETAILS',
    [
      `Invoice No: ${inv.invoice_no || 'DRAFT'}`,
      `Invoice Date: ${formatDate(inv.invoice_date)}  |  Due: ${inv.due_date ? formatDate(inv.due_date) : 'On Receipt'}`,
      `Place of Supply: State Code ${inv.place_of_supply}`,
      ...(inv.booking?.booking_no ? [`Booking Ref: ${inv.booking.booking_no}`] : []),
    ]
  );

  // Table columns: #, Description, SAC, Qty, Taxable, CGST, SGST, IGST, Total
  const cols = [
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

    const vals = [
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
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, leftW, 42, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(30, 58, 138);
  doc.text('BANK / REMITTANCE DETAILS', margin + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(51, 65, 85);
  doc.text('Bank: HDFC Bank Ltd · Branch: Nariman Point, Mumbai', margin + 4, y + 11.5);
  doc.text('A/C Name: JUST Tours & Travels Pvt Ltd · IFSC: HDFC0000001', margin + 4, y + 16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text('TERMS & DECLARATION', margin + 4, y + 23);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text('1. Please quote Invoice No. on all NEFT/RTGS/UPI transfers.', margin + 4, y + 28);
  doc.text('2. Interest @ 18% p.a. applicable on overdue balances.', margin + 4, y + 32.5);
  doc.text('3. Subject to Mumbai jurisdiction only.', margin + 4, y + 37);

  // Right: Tax & Grand Total Breakup
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(boxX, y, boxW, 42, 2, 2, 'FD');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(51, 65, 85);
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

export function generateBookingVoucherPdf(
  detail: {
    booking_no: string;
    booking_type: string;
    booking_date?: string;
    travel_start?: string | null;
    travel_end?: string | null;
    total: string | number;
    advance_received: string | number;
    balance: string | number;
    financial_status?: string;
    operations_status?: string;
    customer?: { name?: string } | null;
    agent?: { trading_name?: string } | null;
    lead?: { contact_name?: string } | null;
    travellers: Array<{ full_name: string; nationality: string; document_ref_masked?: string | null }>;
    services: Array<{ description: string; service_type: string; selling_value: string | number }>;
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
    'BOOKING CONFIRMATION',
    detail.booking_no,
    company,
    `${detail.booking_type.toUpperCase()}  |  ${(detail.operations_status || 'confirmed').toUpperCase()}`
  );

  const clientName = detail.customer?.name || detail.agent?.trading_name || detail.lead?.contact_name || '—';
  y = drawKeyValueGrid(
    doc,
    y,
    'CLIENT & TRAVEL DETAILS',
    [
      `Client / Agency: ${clientName}`,
      `Travel Dates: ${formatDate(detail.travel_start)} to ${formatDate(detail.travel_end)}`,
      `Booking Date: ${detail.booking_date ? formatDate(detail.booking_date) : '—'}`,
    ],
    'PAYMENT SUMMARY',
    [
      `Total Package Value: ${moneyPdf(detail.total)}`,
      `Advance Received: ${moneyPdf(detail.advance_received)}`,
      `Balance Due: ${moneyPdf(detail.balance)} (${detail.financial_status || 'unpaid'})`,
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

  if (detail.services.length > 0) {
    if (y > pageHeight - 40) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(30, 58, 138);
    doc.text(`CONFIRMED SERVICES (${detail.services.length})`, margin, y);
    y += 4;

    doc.setFillColor(30, 58, 138);
    doc.rect(margin, y, usableW, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text('#', margin + 2, y + 4.8);
    doc.text('Service Description', margin + 12, y + 4.8);
    doc.text('Type', margin + 120, y + 4.8);
    doc.text('Amount', pageWidth - margin - 2, y + 4.8, { align: 'right' });
    y += 7;

    detail.services.forEach((s, idx) => {
      const descLines = doc.splitTextToSize(pdfSafeText(s.description), 102) as string[];
      const rowH = Math.max(6.5, descLines.length * 4.2 + 2.5);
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
      doc.text(String(idx + 1), margin + 2, y + 4.5);
      doc.text(descLines, margin + 12, y + 4.5);
      doc.text(pdfSafeText(s.service_type), margin + 120, y + 4.5);
      doc.text(moneyPdf(s.selling_value), pageWidth - margin - 2, y + 4.5, { align: 'right' });
      y += rowH;
    });
  }

  addDocumentFooters(doc, 'Please carry a valid government photo ID / passport during travel.');
  doc.save(`${detail.booking_no.replace(/\//g, '-')}-Voucher.pdf`);
}

export function generateServiceVoucherPdf(
  v: {
    voucher_no: string;
    voucher_type: string;
    issued_at?: string | null;
    booking_id: string;
    booking?: { booking_no?: string; customer?: { name?: string }; agent?: { trading_name?: string } } | null;
  },
  company?: PdfCompanyMeta
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 14;
  const pageWidth = doc.internal.pageSize.getWidth();

  let y = drawDocumentHeader(
    doc,
    'SERVICE VOUCHER',
    v.voucher_no,
    company,
    `Type: ${v.voucher_type.toUpperCase()}`
  );

  y = drawKeyValueGrid(
    doc,
    y,
    'VOUCHER DETAILS',
    [
      `Voucher No: ${v.voucher_no}`,
      `Service Type: ${v.voucher_type.toUpperCase()}`,
      `Issued On: ${v.issued_at ? formatDate(v.issued_at, true) : '—'}`,
    ],
    'BOOKING REFERENCE',
    [
      `Booking No: ${v.booking?.booking_no || v.booking_id}`,
      `Guest / Agency: ${v.booking?.customer?.name || v.booking?.agent?.trading_name || 'Confirmed Guest'}`,
      `Status: CONFIRMED / PREPAID`,
    ]
  );

  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 26, 2, 2, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 58, 138);
  doc.text('SUPPLIER PRESENTATION INSTRUCTIONS', margin + 4, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text(
    'Please provide the confirmed services as per booking schedule. Any extra incidentals, minibar, or personal',
    margin + 4,
    y + 13.5
  );
  doc.text(
    'expenses must be settled directly by the guest at check-out / drop-off.',
    margin + 4,
    y + 18.5
  );

  addDocumentFooters(doc);
  doc.save(`${v.voucher_no.replace(/\//g, '-')}.pdf`);
}

export function generateQuotationPdf(
  q: {
    quotation_no: string;
    revision_no: number;
    title?: string | null;
    issue_date?: string | null;
    valid_until?: string | null;
    status?: string;
    destinations_route?: string | null;
    pax_adults?: number;
    pax_children?: number;
    pax_infants?: number;
    grand_total: string | number;
    isB2B?: boolean;
    agent?: { trading_name?: string } | null;
    customer?: { name?: string } | null;
    lead?: { contact_name?: string } | null;
    days?: Array<{ day_no: number; destination_name?: string | null; title?: string | null }>;
    items: Array<{ day_no?: number | null; service_type?: string; description: string; hotel_option?: string | number | null; qty?: number | string; unit_rate?: string | number; total?: string | number }>;
  },
  company?: PdfCompanyMeta,
  customTotalLabel?: string
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const usableW = pageWidth - margin * 2;

  let y = drawDocumentHeader(
    doc,
    'TRAVEL PROPOSAL',
    `${q.quotation_no} (Rev ${q.revision_no})`,
    company,
    q.status ? `Status: ${q.status.toUpperCase()}` : undefined
  );

  if (q.title) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(pdfSafeText(q.title), margin, y);
    y += 7;
  }

  const party = q.agent?.trading_name || q.lead?.contact_name || q.customer?.name || 'Valued Guest';
  const paxLine = `Pax: ${q.pax_adults ?? 2} Adults, ${q.pax_children ?? 0} Children, ${q.pax_infants ?? 0} Infants`;

  y = drawKeyValueGrid(
    doc,
    y,
    'PREPARED FOR',
    [
      `${q.isB2B ? 'B2B Partner' : 'Client'}: ${party}`,
      `Route: ${q.destinations_route || 'Custom Itinerary'}`,
      paxLine,
    ],
    'PROPOSAL SUMMARY',
    [
      `Issue Date: ${q.issue_date ? formatDate(q.issue_date) : '—'}`,
      `Valid Until: ${q.valid_until ? formatDate(q.valid_until) : '—'}`,
      `${customTotalLabel || 'Total Quote'}: ${moneyPdf(q.grand_total)}`,
    ]
  );

  if (q.days && q.days.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(30, 58, 138);
    doc.text('DAY-WISE ITINERARY', margin, y);
    y += 5;

    q.days.forEach((day) => {
      if (y > pageHeight - 30) { doc.addPage(); y = 20; }
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, y, usableW, 7, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(pdfSafeText(`Day ${day.day_no}: ${day.destination_name || ''} - ${day.title || 'Itinerary'}`), margin + 3, y + 4.8);
      y += 9;

      const dItems = q.items.filter((it) => Number(it.day_no || 1) === day.day_no);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(51, 65, 85);
      dItems.forEach((it) => {
        if (y > pageHeight - 18) { doc.addPage(); y = 20; }
        const opt = it.hotel_option ? ` [Option ${it.hotel_option}]` : '';
        const text = `• ${it.service_type || 'Service'}: ${it.description}${opt}`;
        const wrapped = doc.splitTextToSize(pdfSafeText(text), usableW - 8) as string[];
        doc.text(wrapped, margin + 4, y);
        y += wrapped.length * 4.3 + 1;
      });
      y += 2;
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
  }

  addDocumentFooters(doc, 'Rates are subject to availability at the time of booking confirmation.');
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

  let y = drawDocumentHeader(
    doc,
    'TOUR PACKAGE ITINERARY',
    pkg.package_code,
    company,
    `${pkg.duration_days}D / ${pkg.duration_nights}N  |  ${pkg.category.toUpperCase()}`
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(pdfSafeText(pkg.name), margin, y);
  y += 6;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, usableW, 11, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    pdfSafeText(`Duration: ${pkg.duration_days} Days / ${pkg.duration_nights} Nights   |   Meal Plan: ${pkg.meal_plan || 'Custom'}`),
    margin + 4,
    y + 7
  );
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text(`Selling Price: ${moneyPdf(pkg.selling_price)}`, pageWidth - margin - 4, y + 7, { align: 'right' });
  y += 17;

  pkg.days.forEach((d) => {
    if (y > pageHeight - 35) { doc.addPage(); y = 20; }
    doc.setFillColor(30, 58, 138);
    doc.rect(margin, y, usableW, 7, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    const destLabel = d.destination?.name ? ` [${d.destination.name}]` : '';
    doc.text(pdfSafeText(`Day ${d.day_no}: ${d.title || 'Itinerary'}${destLabel}`), margin + 3, y + 4.8);
    y += 9;

    const metaLine = [
      d.hotel?.name ? `Hotel: ${d.hotel.name}` : '',
      d.meals ? `Meals: ${d.meals}` : '',
      d.transport ? `Transport: ${d.transport}` : '',
    ].filter(Boolean).join('  |  ');

    if (metaLine) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 58, 138);
      doc.text(pdfSafeText(metaLine), margin + 2, y);
      y += 5;
    }

    if (d.description) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(51, 65, 85);
      const wrapped = doc.splitTextToSize(pdfSafeText(d.description), usableW - 4) as string[];
      doc.text(wrapped, margin + 2, y);
      y += wrapped.length * 4.3 + 2;
    }
    y += 3;
  });

  addDocumentFooters(doc);
  doc.save(`${pkg.package_code.replace(/\//g, '-')}-itinerary.pdf`);
}
