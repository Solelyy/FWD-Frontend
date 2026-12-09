import type { ReportPreview } from "../types/report-builder";

const currencyFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 2,
});

export function formatReportValue(
  value: string | number | null | undefined,
  label: string,
): string | number {
  if (
    typeof value === "number" &&
    (label === "Amount" ||
      label.includes("Cash Advance") ||
      label.includes("Reimbursement"))
  ) {
    return currencyFormatter.format(value);
  }

  return value ?? "-";
}

export function getReportCellValue(
  row: ReportPreview["rows"][number],
  column: string,
): string | number | null {
  if (column in row) return row[column];

  const matchingKey = Object.keys(row).find(
    (key) => key.toLowerCase() === column.toLowerCase(),
  );

  return matchingKey ? row[matchingKey] : null;
}
