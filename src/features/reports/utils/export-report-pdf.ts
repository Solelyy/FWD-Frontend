import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

import type { GenerateReportPayload, ReportPreview } from "@/app/(protected)/employee/reports/types/report-builder";
import { formatReportValue, getReportCellValue } from "@/app/(protected)/employee/reports/utils/report-display";

type EmployeePdfExportInput = {
  preview: ReportPreview;
  payload: GenerateReportPayload;
  employeeId: string;
};

export type AdminPdfExportInput = {
  preview: ReportPreview;
  module: GenerateReportPayload["module"];
  year: number;
  month: number;
  filterSuffix: string;
  filterLabel: string;
  scopeSuffix: "all-employees" | "filtered-employees";
};

const margin = 12;
const footerSpace = 14;
const ink: [number, number, number] = [32, 41, 52];
const muted: [number, number, number] = [85, 95, 107];
const border: [number, number, number] = [205, 211, 218];

async function loadLogo(): Promise<string> {
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Unable to load the FWD logo for the PDF."));
    image.src = "/assets/icons/icon.svg";
  });

  // jsPDF cannot reliably render this nested SVG directly. Rasterize the
  // original square artwork at print resolution without changing its proportions.
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 320;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to prepare the FWD logo for the PDF.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

export async function exportReportPdf({ preview, payload, employeeId }: EmployeePdfExportInput) {
  return renderReportPdf({ preview, payload, employeeId });
}

export async function exportAdminReportPdf(input: AdminPdfExportInput) {
  return renderReportPdf(input);
}

async function renderReportPdf(input: EmployeePdfExportInput | AdminPdfExportInput) {
  const { preview } = input;
  if (preview.columns.length === 0 || preview.rows.length === 0) {
    throw new Error("There are no report records to export.");
  }

  const logo = await loadLogo();
  const isEmployee = "payload" in input;
  const reportModule = isEmployee ? input.payload.module : input.module;
  const year = isEmployee ? input.payload.period.year : input.year;
  const month = isEmployee ? input.payload.period.month : input.month;
  const isAttendance = reportModule === "ATTENDANCE";
  const documentTitle = isAttendance && isEmployee ? "DAILY TIME RECORD" : preview.reportLabel;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const usableWidth = pageWidth - 2 * margin;
  const monthLabel = new Date(year, month - 1, 1)
    .toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const filenamePeriod = `${year}-${String(month).padStart(2, "0")}`;
  const filename = isEmployee
    ? isAttendance
      ? `FWD-DTR-${filenamePeriod}-cutoff-${input.payload.filter.type === "cutoff" ? input.payload.filter.value : "report"}.pdf`
      : `FWD-${reportModule.toLowerCase().replaceAll("_", "-")}-${filenamePeriod}.pdf`
    : `FWD-${reportModule.toLowerCase().replaceAll("_", "-")}-${filenamePeriod}${input.filterSuffix}-${input.scopeSuffix}.pdf`;

  const drawContinuationHeader = () => {
    doc.addImage(logo, "PNG", margin, 8, 12, 12);
    doc.setTextColor(...ink);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text("FWD TECHNOLOGIES INC.", margin + 16, 13);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...muted);
    doc.text(documentTitle, margin + 16, 18, { maxWidth: usableWidth - 16 });
  };

  doc.addImage(logo, "PNG", margin, 8, 17, 17);
  doc.setTextColor(...ink);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("FWD TECHNOLOGIES INC.", margin + 22, 14);
  doc.setFontSize(13);
  doc.text(documentTitle, margin + 22, 21);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...muted);
  const reportLines = doc.splitTextToSize(`Report: ${preview.reportLabel}`, usableWidth - 22);
  doc.text(reportLines, margin + 22, 26);
  const monthY = 27 + reportLines.length * 3.6;
  doc.text(`Reporting month: ${monthLabel}`, margin + 22, monthY);
  doc.setDrawColor(...border);
  doc.line(margin, monthY + 4, pageWidth - margin, monthY + 4);

  const employeeLabelY = monthY + 10;
  doc.setFontSize(7.5);
  doc.text(isEmployee ? "Employee Name" : "Report Scope", margin, employeeLabelY);
  doc.text(isEmployee ? "Employee ID" : "Selected Filter", pageWidth / 2, employeeLabelY);
  doc.setTextColor(...ink);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  const nameLines = doc.splitTextToSize(preview.employeeName, pageWidth / 2 - margin - 8);
  const idLines = doc.splitTextToSize(isEmployee ? input.employeeId : input.filterLabel, pageWidth / 2 - margin - 8);
  doc.text(nameLines, margin, employeeLabelY + 5);
  doc.text(idLines, pageWidth / 2, employeeLabelY + 5);

  const coverageY = employeeLabelY + 5 + Math.max(nameLines.length, idLines.length) * 4 + 2;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...muted);
  doc.text("Covered Period", margin, coverageY);
  doc.setFontSize(9);
  doc.setTextColor(...ink);
  const coverageLines = doc.splitTextToSize(preview.dateLabel, usableWidth);
  doc.text(coverageLines, margin, coverageY + 5);
  const tableStartY = coverageY + 5 + coverageLines.length * 4 + 4;

  let tableEndY = tableStartY;
  autoTable(doc, {
    head: [preview.columns],
    body: preview.rows.map((row) =>
      preview.columns.map((column) =>
        String(isEmployee
          ? formatReportValue(getReportCellValue(row, column), column)
          : getReportCellValue(row, column) ?? "-"),
      ),
    ),
    startY: tableStartY,
    margin: { top: 26, right: margin, bottom: footerSpace, left: margin },
    theme: "grid",
    showHead: "everyPage",
    rowPageBreak: "avoid",
    horizontalPageBreak: preview.columns.length > 8,
    horizontalPageBreakRepeat: 0,
    styles: {
      font: "helvetica",
      fontSize: preview.columns.length > 8 ? 7.5 : 8,
      textColor: ink,
      lineColor: border,
      lineWidth: 0.12,
      cellPadding: { top: 1.5, right: 1.2, bottom: 1.5, left: 1.2 },
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: [238, 241, 244],
      textColor: ink,
      fontStyle: "bold",
      lineColor: border,
      fontSize: 7.5,
    },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    didParseCell: (data) => {
      if (data.section === "body") {
        const row = preview.rows[data.row.index];
        const column = preview.columns[data.column.index];
        if (typeof getReportCellValue(row, column) === "number" ||
          (!isEmployee && (column === "Total Amount Reimbursed" ||
            column === "Total Cash Advance Received"))) {
          data.cell.styles.halign = "right";
        }
      }
    },
    willDrawPage: (data) => {
      if (data.pageNumber > 1) drawContinuationHeader();
    },
    didDrawPage: (data) => {
      tableEndY = data.cursor?.y ?? tableEndY;
    },
  });

  let y = tableEndY + 5;
  const ensureSpace = (height: number) => {
    if (y + height <= pageHeight - footerSpace) return;
    doc.addPage();
    drawContinuationHeader();
    y = 28;
  };

  if (preview.totals?.length) {
    ensureSpace(11);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...ink);
    doc.text(isAttendance && isEmployee ? "Attendance Summary" : "Report Summary", margin, y);
    y += 5;

    for (const total of preview.totals) {
      const value = String(formatReportValue(total.value, total.label));
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      const labelLines = doc.splitTextToSize(total.label, usableWidth * 0.6);
      const valueLines = doc.splitTextToSize(value, usableWidth * 0.35);
      const rowHeight = Math.max(labelLines.length, valueLines.length) * 3.8 + 1.5;
      ensureSpace(rowHeight);
      doc.setTextColor(...muted);
      doc.text(labelLines, margin, y);
      doc.setTextColor(...ink);
      doc.text(valueLines, pageWidth - margin - usableWidth * 0.35, y);
      y += rowHeight;
    }
  }

  if (isAttendance && isEmployee) {
    ensureSpace(20);
    y += 8;
    const signatureWidth = (usableWidth - 12) / 2;
    doc.setDrawColor(...border);
    doc.line(margin, y, margin + signatureWidth, y);
    doc.line(pageWidth - margin - signatureWidth, y, pageWidth - margin, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    doc.text("Employee Signature", margin, y + 4);
    doc.text("Authorized Representative / Approver Signature", pageWidth - margin - signatureWidth, y + 4, {
      maxWidth: signatureWidth,
    });
  }

  const generatedOn = new Date().toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(...border);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...muted);
    doc.text(`Generated ${generatedOn}`, margin, pageHeight - 7);
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - margin, pageHeight - 7, { align: "right" });
  }

  await doc.save(filename, { returnPromise: true });
}
