import {
    EmployeesReimbursementReports,
    EmployeesReimbursementReportsResponse,
} from "../types/reimbursement";
import { mockEmployeesReimbursementReportsByWeek } from "../mock-data/reimbursement";

export type ReimbursementPayload = {
  month: number;
  year: number;
  week: "week-1" | "week-2" | "week-3" | "week-4";
  page: number;
  limit: number;
};

export async function getReimbursementApi({
  month,
  year,
  week,
  page,
  limit,
}: ReimbursementPayload): Promise<EmployeesReimbursementReports> {
  if (process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true") {
    const report = mockEmployeesReimbursementReportsByWeek[week];
    const start = (page - 1) * limit;
    return {
      ...report,
      records: report.records.slice(start, start + limit),
      meta: { page, limit, total: report.records.length },
    };
  }

  const weekNumber = Number(week.replace("week-", ""));
  const endpoint = `/api/admin/cash-reimbursements?month=${month + 1}&year=${year}&week=${weekNumber}&page=${page}&limit=${limit}`;
  const response = await fetch(`${endpoint}`, {
    method: "GET",
    credentials: "include",
  });

  const result: EmployeesReimbursementReportsResponse & { message?: string } =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Unable to fetch employees reimbursement report.",
    );
  }

  return {
    records: result.records,
    meta: {
      page: result.page,
      limit: result.limit,
      total: result.total,
    },
  };
}
