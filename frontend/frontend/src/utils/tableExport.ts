import { jsPDF } from 'jspdf';

export interface ExportColumn<T = any> {
  key: string;
  label: string;
  accessor?: (row: T) => string | number;
}

/**
 * Sanitizes text for jsPDF built-in Helvetica font (replaces ₹ with INR and normalizes dashes).
 */
export function pdfSafeText(val: unknown): string {
  return String(val ?? '—')
    .replace(/₹\s*/g, 'INR ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013|\u2014/g, '-')
    .replace(/[^\x20-\x7E\n]/g, ' ')
    .trim();
}

function cValue<T>(col: ExportColumn<T>, row: T): string | number {
  return col.accessor ? col.accessor(row) : (row as Record<string, unknown>)[col.key] as string | number;
}

function xmlEscape(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates a styled Excel 2003 SpreadsheetML (.xls) workbook with branded title banner,
 * bold navy column headers, borders, alternating row shading, and auto-sized column widths.
 */
export function exportToExcelCSV<T>(filename: string, columns: ExportColumn<T>[], rows: T[]): void {
  const safeTitle = filename.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const generatedAt = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';

  const colWidths = columns.map((col) => {
    let maxLen = String(col.label).length + 4;
    for (const r of rows.slice(0, 200)) {
      const len = String(cValue(col, r) ?? '').length;
      if (len > maxLen) maxLen = len;
    }
    return Math.min(Math.max(maxLen * 6.5, 75), 240);
  });

  const colsXml = colWidths.map((w) => `<Column ss:AutoFitWidth="0" ss:Width="${w.toFixed(0)}"/>`).join('');

  const headerCells = columns
    .map(
      (c) =>
        `<Cell ss:StyleID="sHeader"><Data ss:Type="String">${xmlEscape(String(c.label))}</Data></Cell>`
    )
    .join('');

  const dataRows = rows
    .map((row, rIdx) => {
      const styleId = rIdx % 2 === 1 ? 'sCellAlt' : 'sCell';
      const cells = columns
        .map((c) => {
          const raw = cValue(colOrSelf(c), row);
          const str = String(raw ?? '');
          const isPlainNum = typeof raw === 'number' && Number.isFinite(raw);
          if (isPlainNum) {
            return `<Cell ss:StyleID="${styleId}Num"><Data ss:Type="Number">${raw}</Data></Cell>`;
          }
          return `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${xmlEscape(str)}</Data></Cell>`;
        })
        .join('');
      return `<Row ss:Height="20">${cells}</Row>`;
    })
    .join('');

  const mergeAcross = Math.max(columns.length - 1, 0);
  const workbook = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#0F172A"/>
  </Style>
  <Style ss:ID="sTitle">
   <Font ss:FontName="Calibri" ss:Size="13" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#17233F" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:Horizontal="Left"/>
  </Style>
  <Style ss:ID="sSub">
   <Font ss:FontName="Calibri" ss:Size="9" ss:Italic="1" ss:Color="#4B5670"/>
   <Interior ss:Color="#FAFBF9" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:Horizontal="Left"/>
  </Style>
  <Style ss:ID="sHeader">
   <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
   <Interior ss:Color="#17233F" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:Horizontal="Left" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#D99A2B"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#2B3B5E"/>
   </Borders>
  </Style>
  <Style ss:ID="sCell">
   <Alignment ss:Vertical="Center" ss:Horizontal="Left" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
   </Borders>
  </Style>
  <Style ss:ID="sCellAlt">
   <Interior ss:Color="#FAFBF9" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:Horizontal="Left" ss:WrapText="1"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
   </Borders>
  </Style>
  <Style ss:ID="sCellNum">
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
   </Borders>
  </Style>
  <Style ss:ID="sCellAltNum">
   <Interior ss:Color="#FAFBF9" ss:Pattern="Solid"/>
   <Alignment ss:Vertical="Center" ss:Horizontal="Right"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#EBECE6"/>
   </Borders>
  </Style>
 </Styles>
 <Worksheet ss:Name="Export">
  <Table>
   ${colsXml}
   <Row ss:Height="26">
    <Cell ss:MergeAcross="${mergeAcross}" ss:StyleID="sTitle"><Data ss:Type="String">${xmlEscape(`JUST Tours CRM — ${safeTitle}`)}</Data></Cell>
   </Row>
   <Row ss:Height="18">
    <Cell ss:MergeAcross="${mergeAcross}" ss:StyleID="sSub"><Data ss:Type="String">${xmlEscape(`Generated: ${generatedAt}  |  Total Records: ${rows.length}`)}</Data></Cell>
   </Row>
   <Row ss:Height="24">${headerCells}</Row>
   ${dataRows}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob(['\uFEFF' + workbook], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function colOrSelf<T>(c: ExportColumn<T>): ExportColumn<T> {
  return c;
}

/**
 * Generates a corporate PDF table report with branded Vyapaargo Navy + Gold header,
 * proportional column widths, wrapped cells, alternating row fills, and page numbers.
 */
export function exportToPDF<T>(title: string, filename: string, columns: ExportColumn<T>[], rows: T[]): void {
  const orientation = columns.length > 5 ? 'landscape' : 'portrait';
  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const usableWidth = pageWidth - margin * 2;

  // Proportional column widths based on label + sample cell length
  const rawWeights = columns.map((col) => {
    let maxLen = Math.max(String(col.label).length, 6);
    for (const r of rows.slice(0, 100)) {
      const len = pdfSafeText(cValue(col, r) ?? '').length;
      if (len > maxLen) maxLen = Math.min(len, 42);
    }
    return Math.min(Math.max(maxLen, 8), 42);
  });
  const totalWeight = rawWeights.reduce((a, b) => a + b, 0) || 1;
  const colWidths = rawWeights.map((w) => (w / totalWeight) * usableWidth);
  const colOffsets: number[] = [];
  let accX = margin;
  for (const w of colWidths) {
    colOffsets.push(accX);
    accX += w;
  }

  const drawTopBanner = (isFirstPage: boolean) => {
    doc.setFillColor(23, 35, 63); // Deep Navy Ink #17233F
    doc.rect(0, 0, pageWidth, isFirstPage ? 24 : 14, 'F');
    doc.setFillColor(217, 154, 43); // Khatabook Gold #D99A2B
    doc.rect(0, isFirstPage ? 24 : 14, pageWidth, 1.3, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isFirstPage ? 13 : 10);
    doc.text(pdfSafeText(title), margin, isFirstPage ? 11 : 9);

    if (isFirstPage) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(203, 213, 225);
      const ts = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST';
      doc.text(`JUST Tours CRM  |  Generated: ${ts}  |  Records: ${rows.length}`, margin, 18.5);
    }
  };

  const drawTableHeader = (yPos: number): number => {
    doc.setFillColor(23, 35, 63);
    doc.rect(margin, yPos, usableWidth, 8.5, 'F');
    doc.setDrawColor(217, 154, 43);
    doc.line(margin, yPos + 8.5, margin + usableWidth, yPos + 8.5);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    columns.forEach((col, idx) => {
      const label = pdfSafeText(col.label).toUpperCase();
      const wrapped = doc.splitTextToSize(label, Math.max(colWidths[idx] - 3, 8)) as string[];
      doc.text(wrapped[0] || '', colOffsets[idx] + 1.5, yPos + 5.5);
    });
    return yPos + 8.5;
  };

  drawTopBanner(true);
  let y = drawTableHeader(30);

  if (rows.length === 0) {
    doc.setTextColor(75, 86, 112);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.text('No records available for the selected criteria.', margin, y + 8);
  } else {
    rows.forEach((row, rIdx) => {
      const wrappedCells = columns.map((col, idx) => {
        const txt = pdfSafeText(cValue(col, row) ?? '—');
        return doc.splitTextToSize(txt, Math.max(colWidths[idx] - 3, 8)) as string[];
      });
      const maxLines = Math.max(1, ...wrappedCells.map((lines) => Math.min(lines.length, 4)));
      const rowHeight = Math.max(6.8, maxLines * 3.9 + 2.6);

      if (y + rowHeight > pageHeight - 16) {
        doc.addPage();
        drawTopBanner(false);
        y = drawTableHeader(19);
      }

      if (rIdx % 2 === 1) {
        doc.setFillColor(250, 251, 249); // #FAFBF9
        doc.rect(margin, y, usableWidth, rowHeight, 'F');
      }

      doc.setDrawColor(235, 236, 230); // #EBECE6
      doc.line(margin, y + rowHeight, margin + usableWidth, y + rowHeight);

      doc.setTextColor(23, 35, 63);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.8);

      wrappedCells.forEach((lines, idx) => {
        doc.text(lines.slice(0, 4), colOffsets[idx] + 1.5, y + 4.3);
      });

      y += rowHeight;
    });
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(235, 236, 230);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(75, 86, 112);
    doc.text('JUST Tours CRM · System Generated Report', margin, pageHeight - 6.5);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 6.5, { align: 'right' });
  }

  doc.save(`${filename}.pdf`);
}
