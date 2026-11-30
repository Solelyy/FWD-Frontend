import { getMockReportPreview } from "../mock-data/report-preview";
import {
  moduleOptions,
  type GenerateReportPayload,
  type ModuleKey,
  type ReportPreview,
} from "../types/report-builder";
import { normalizeReportRows } from "../utils/report-format";

const noRecordMessages: Partial<Record<ModuleKey, string>> = {
  LEAVE: "user doesnt have any record for leave yet",
  REIMBURSEMENT: "user doesnt have any record for reimbursements yet",
};

function getEmptyReportPreview(
  payload: GenerateReportPayload,
  message: unknown,
): ReportPreview | null {
  const expectedMessage = noRecordMessages[payload.module];
  if (!expectedMessage || message !== expectedMessage) {
    return null;
  }

  const monthLabel = new Date(
    payload.period.year,
    payload.period.month - 1,
    1,
  ).toLocaleDateString("en-US", { month: "long" });

  return {
    employeeName: "",
    reportLabel:
      moduleOptions.find((option) => option.value === payload.module)?.label ?? "",
    dateLabel: `${monthLabel} ${payload.period.year}`,
    columns: [],
    rows: [],
    totals: [],
  };
}

export async function previewReportApi(payload: GenerateReportPayload): Promise<ReportPreview> {
    if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
        return getMockReportPreview(payload);
    }

    const { employeeId, ...reportPayload } = payload;
    const query = new URLSearchParams({ employeeId });
    const response = await fetch(`/api/employee/reports/preview?${query}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(reportPayload),
    });

    const result = await response.json().catch(() => null);

    if (response.status === 404) {
        const emptyPreview = getEmptyReportPreview(payload, result?.message);
        if (emptyPreview) {
            return emptyPreview;
        }
    }

    if (!response.ok) {
        throw new Error(result?.message || "Unable to generate report preview.");
    }

    if (
        !result ||
        typeof result !== "object" ||
        !Array.isArray(result.columns) ||
        !Array.isArray(result.rows) ||
        typeof result.employeeName !== "string" ||
        typeof result.reportLabel !== "string" ||
        typeof result.dateLabel !== "string"
    ) {
        throw new Error("The report preview response has an invalid format.");
    }

    return {
        ...result,
        rows: normalizeReportRows(result.rows),
    } satisfies ReportPreview;
}
