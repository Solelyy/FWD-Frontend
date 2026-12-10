import { getAttendanceApi } from "./getAttendanceApi";
import { getCashAdvanceApi, type CashAdvancePayload } from "./getCashAdvanceApi";
import { getLeaveApi } from "./getLeaveApi";
import { getReimbursementApi } from "./getReimbursementApi";
import type { EmployeeBasicInfo } from "../types/attendance";
import type { ReportFilter } from "../components/FilterButtons";
import type { AdminPdfExportInput } from "@/features/reports/utils/export-report-pdf";
import type { ReportPreview } from "@/app/(protected)/employee/reports/types/report-builder";
import { fullName } from "@/lib/util/name-format";

type Week = CashAdvancePayload["week"];

export type ReportExportSelection = {
  report: ReportFilter;
  year: number;
  month: number; // Zero-based, matching MonthYearPicker and the existing report APIs.
  cutoff: "15" | "30";
  week: Week;
  searchTerm: string;
  page: number;
  limit: number;
};

const exportPageSize = 100;
// Built-in jsPDF Helvetica cannot reliably encode the peso glyph.
const currency = new Intl.NumberFormat("en-PH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

async function collectPages<T extends EmployeeBasicInfo>(
  getPage: (page: number) => Promise<{
    records: T[];
    meta: { limit: number; total?: number; totalPages?: number };
  }>,
): Promise<T[]> {
  const records: T[] = [];
  let previousPageIds = "";
  for (let page = 1; ; page += 1) {
    const result = await getPage(page);
    const pageIds = result.records.map((record) => record.employeeId).join("\u0000");
    if (page > 1 && pageIds && pageIds === previousPageIds) {
      throw new Error("Unable to retrieve all report records for export.");
    }
    previousPageIds = pageIds;
    records.push(...result.records);
    // Attendance supplies totalPages; its total does not always match the
    // number of returned rows, so follow the backend's explicit last page.
    // Leave has neither total nor totalPages and needs one extra request after
    // a full final page.
    if (result.meta.totalPages !== undefined ? page >= result.meta.totalPages
      : result.meta.total !== undefined ? records.length >= result.meta.total
      : result.records.length < result.meta.limit) {
      return records;
    }
    if (result.records.length === 0) {
      throw new Error("Unable to retrieve all report records for export.");
    }
  }
}

async function getSelectedRecords<T extends EmployeeBasicInfo>(
  selection: ReportExportSelection,
  getPage: (page: number, limit: number) => Promise<{
    records: T[];
    meta: { limit: number; total?: number; totalPages?: number };
  }>,
): Promise<T[]> {
  if (selection.searchTerm.trim()) {
    // Table search is local to the visible page; match that same scope.
    return (await getPage(selection.page, selection.limit)).records;
  }
  return collectPages((page) => getPage(page, exportPageSize));
}

function matchesSearch(record: EmployeeBasicInfo, search: string) {
  return !search ||
    fullName(record.firstname, record.lastname).toLowerCase().includes(search) ||
    record.employeeId.toLowerCase().includes(search);
}

export async function getReportExportData(selection: ReportExportSelection): Promise<AdminPdfExportInput> {
  const { report, year, month, cutoff, week } = selection;
  const search = selection.searchTerm.trim().toLowerCase();
  const period = new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  const weekNumber = week.replace("week-", "");
  let columns: string[];
  let rows: ReportPreview["rows"];
  let reportLabel: string;

  switch (report) {
    case "attendance": {
      const records = await getSelectedRecords(selection, (page, limit) =>
        getAttendanceApi({ month, year, cutoff, page, limit }));
      reportLabel = "Attendance Report";
      columns = ["Employee", "Employee ID", "Present", "Absent", "Late", "Undertime",
        "Overtime Hours", "Total Working Hours", "Total Payable Hours"];
      rows = records.filter((record) => matchesSearch(record, search)).map((record) => ({
        Employee: fullName(record.firstname, record.lastname),
        "Employee ID": record.employeeId,
        Present: record.presentDays,
        Absent: record.absentDays,
        Late: record.late,
        Undertime: record.undertime,
        "Overtime Hours": record.overtimeHours,
        "Total Working Hours": record.totalWorkingHours,
        "Total Payable Hours": record.totalPayableHours,
      }));
      break;
    }
    case "leave": {
      const records = await getSelectedRecords(selection, (page, limit) =>
        getLeaveApi({ month, year, page, limit }));
      reportLabel = "Leave Report";
      columns = ["Employee", "Employee ID", "Leave Used", "Sick Leave Balance",
        "Vacation Leave Balance", "Accumulated Leave"];
      rows = records.filter((record) => matchesSearch(record, search)).map((record) => ({
        Employee: fullName(record.firstname, record.lastname),
        "Employee ID": record.employeeId,
        "Leave Used": record.leaveUsed,
        "Sick Leave Balance": record.sickLeaveBalance,
        "Vacation Leave Balance": record.vacationLeaveBalance,
        "Accumulated Leave": record.accumulatedLeave,
      }));
      break;
    }
    case "cash-advance": {
      const records = await getSelectedRecords(selection, (page, limit) =>
        getCashAdvanceApi({ month, year, week, page, limit }));
      reportLabel = "Cash Advance Report";
      columns = ["Employee", "Employee ID", "Total Cash Advance Received"];
      rows = records.filter((record) => matchesSearch(record, search)).map((record) => ({
        Employee: fullName(record.firstname, record.lastname),
        "Employee ID": record.employeeId,
        "Total Cash Advance Received": `PHP ${currency.format(record.totalCashAdvanceReceived)}`,
      }));
      break;
    }
    case "reimbursement": {
      const records = await getSelectedRecords(selection, (page, limit) =>
        getReimbursementApi({ month, year, week, page, limit }));
      reportLabel = "Reimbursement Report";
      columns = ["Employee", "Employee ID", "Total Amount Reimbursed"];
      rows = records.filter((record) => matchesSearch(record, search)).map((record) => ({
        Employee: fullName(record.firstname, record.lastname),
        "Employee ID": record.employeeId,
        "Total Amount Reimbursed": `PHP ${currency.format(record.totalAmountReimbursed)}`,
      }));
      break;
    }
  }

  const filterLabel = report === "attendance" ? `${cutoff}th cutoff`
    : report === "cash-advance" || report === "reimbursement" ? `Week ${weekNumber}` : "Monthly";
  const filterSuffix = report === "attendance" ? `-cutoff-${cutoff}`
    : report === "cash-advance" || report === "reimbursement" ? `-week-${weekNumber}` : "";
  const filenameSuffix = `${filterSuffix}${search ? `-page-${selection.page}` : ""}`;

  return {
    module: report === "cash-advance" ? "CASH_ADVANCE"
      : report === "attendance" ? "ATTENDANCE"
      : report === "leave" ? "LEAVE" : "REIMBURSEMENT",
    year,
    month: month + 1,
    filterSuffix: filenameSuffix,
    filterLabel,
    scopeSuffix: search ? "filtered-employees" : "all-employees",
    preview: {
      employeeName: search ? "Matching Employees" : "All Employees",
      reportLabel,
      dateLabel: `${period} · ${filterLabel}${search ? ` · Page ${selection.page} · Search: ${selection.searchTerm.trim()}` : ""}`,
      columns,
      rows,
    },
  };
}
