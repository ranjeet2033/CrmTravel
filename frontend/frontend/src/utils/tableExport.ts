import { jsPDF } from 'jspdf';

export interface ExportColumn<T = any> {
  key: string;
  label: string;
  accessor?: (row: T) => string | number;
}

export function exportToExcelCSV<T>(filename: string, columns: ExportColumn<T>[], rows: T[]): void {
  const escape = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = columns.map((c) => escape(c.label)).join(',');
  const body = rows.map((row) =>
    columns
      .map((c) => {
        const val = c.accessor ? c.accessor(row) : (row as any)[c.key];
        return escape(val);
      })
      .join(',')
  );

  const csv = '\uFEFF' + [header, ...body].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportToPDF<T>(title: string, filename: string, columns: ExportColumn<T>[], rows: T[]): void {
  const doc = new jsPDF({ orientation: columns.length > 5 ? 'landscape' : 'portrait' });
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  doc.setFontSize(8);
  doc.text(`Generated: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`, 14, 22);

  let y = 30;
  const pageHeight = doc.internal.pageSize.getHeight();
  const colWidth = (doc.internal.pageSize.getWidth() - 28) / Math.max(columns.length, 1);

  doc.setFont('helvetica', 'bold');
  columns.forEach((col, idx) => {
    doc.text(String(col.label).slice(0, 22), 14 + idx * colWidth, y);
  });
  y += 6;
  doc.setFont('helvetica', 'normal');

  rows.forEach((row) => {
    if (y > pageHeight - 16) {
      doc.addPage();
      y = 18;
    }
    columns.forEach((col, idx) => {
      const val = cValue(col, row);
      doc.text(String(val ?? '—').slice(0, 24), 14 + idx * colWidth, y);
    });
    y += 5.5;
  });

  doc.save(`${filename}.pdf`);
}

function cValue<T>(col: ExportColumn<T>, row: T): string | number {
  return col.accessor ? col.accessor(row) : (row as any)[col.key];
}
