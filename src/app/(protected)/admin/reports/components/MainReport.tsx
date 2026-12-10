"use client"

import { useMemo, useRef, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import ReportsAttendanceTable from "./AttendanceTable";
import ReportsCashAdvanceTable from "./CashAdvanceTable";
import FilterButtons, { type ReportFilter } from "./FilterButtons";
import ReportsLeaveTable from "./LeaveTable";
import ReportsReimbursementTable from "./ReimbursementTable";
import ReportsTableWrapper from "./ReportsTableWrapper";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { useAttendanceReports } from "../hooks/useAttendanceReports";
import { useLeaveReports } from "../hooks/useLeaveReports";
import { useCashAdvanceReports } from "../hooks/useCashAdvanceReports";
import { useReimbursementReports } from "../hooks/useReimbursementReports";
import { getReportExportData } from "../api/getReportExportData";

export default function MainReport() {
    const [activeFilter, setActiveFilter] = useState<ReportFilter>("attendance");
    const today = new Date();
    const [attendanceYear, setAttendanceYear] = useState(today.getFullYear());
    const [attendanceMonth, setAttendanceMonth] = useState(today.getMonth());
    const [leaveYear, setLeaveYear] = useState(today.getFullYear());
    const [leaveMonth, setLeaveMonth] = useState(today.getMonth());
    const [cashAdvanceYear, setCashAdvanceYear] = useState(today.getFullYear());
    const [cashAdvanceMonth, setCashAdvanceMonth] = useState(today.getMonth());
    const [cashAdvanceWeek, setCashAdvanceWeek] = useState<"week-1" | "week-2" | "week-3" | "week-4">("week-1");
    const [reimbursementYear, setReimbursementYear] = useState(today.getFullYear());
    const [reimbursementMonth, setReimbursementMonth] = useState(today.getMonth());
    const [reimbursementWeek, setReimbursementWeek] = useState<"week-1" | "week-2" | "week-3" | "week-4">("week-1");
    const [cutoff, setCutoff] = useState<"15" | "30">("15");
    const [pages, setPages] = useState<Record<ReportFilter, number>>({
        attendance: 1,
        leave: 1,
        "cash-advance": 1,
        reimbursement: 1,
    });
    const limit = 10;
    const [searchTerm, setSearchTerm] = useState("");
    const [isExporting, setIsExporting] = useState(false);
    const exportInProgress = useRef(false);

    const setPage = (report: ReportFilter, page: number) => {
        setPages((currentPages) => ({ ...currentPages, [report]: page }));
    };

    const handleFilterChange = (filter: ReportFilter) => {
        setActiveFilter(filter);
        setSearchTerm("");
    };

    const attendancePage = pages.attendance;
    const leavePage = pages.leave;
    const cashAdvancePage = pages["cash-advance"];
    const reimbursementPage = pages.reimbursement;

    const {
        data: attendanceReport,
        isLoading: loadingAttendance,
        isFetching: fetchingAttendance,
        error: errorAttendance,
    } = useAttendanceReports({
        cutoff,
        month: attendanceMonth,
        year: attendanceYear,
        page: attendancePage,
        limit,
    });

    const {
        data: leaveReport,
        isLoading: loadingLeave,
        isFetching: fetchingLeave,
        error: errorLeave,
    } = useLeaveReports({
        month: leaveMonth,
        year: leaveYear,
        page: leavePage,
        limit,
    });

    const {
        data: cashAdvanceReport,
        isLoading: loadingCashAdvance,
        isFetching: fetchingCashAdvance,
        error: errorCashAdvance,
    } = useCashAdvanceReports({
        month: cashAdvanceMonth,
        year: cashAdvanceYear,
        week: cashAdvanceWeek,
        page: cashAdvancePage,
        limit,
    });

    const {
        data: reimbursementReport,
        isLoading: loadingReimbursement,
        isFetching: fetchingReimbursement,
        error: errorReimbursement,
    } = useReimbursementReports({
        month: reimbursementMonth,
        year: reimbursementYear,
        week: reimbursementWeek,
        page: reimbursementPage,
        limit,
    });

    const reportContent = useMemo(() => {
        switch (activeFilter) {
            case "reimbursement":
                return {
                    title: "Reimbursement Report",
                    description: "Track total reimbursement amounts per employee by selected week.",
                    table: (
                        <ReportsReimbursementTable
                            data={reimbursementReport}
                            isLoading={loadingReimbursement}
                            isFetching={fetchingReimbursement}
                            error={errorReimbursement}
                            searchTerm={searchTerm}
                            page={reimbursementPage}
                            setPage={(nextPage) => setPage("reimbursement", nextPage)}
                        />
                    ),
                };
            case "cash-advance":
                return {
                    title: "Cash Advance Report",
                    description: "Monitor cash advances of the employees by selected week.",
                    table: (
                        <ReportsCashAdvanceTable
                            data={cashAdvanceReport}
                            isLoading={loadingCashAdvance}
                            isFetching={fetchingCashAdvance}
                            error={errorCashAdvance}
                            searchTerm={searchTerm}
                            page={cashAdvancePage}
                            setPage={(nextPage) => setPage("cash-advance", nextPage)}
                        />
                    ),
                };
            case "leave":
                return {
                    title: "Leave Report",
                    description: "Review leave usage and remaining balances.",
                    table: (
                        <ReportsLeaveTable
                            data={leaveReport}
                            isLoading={loadingLeave}
                            isFetching={fetchingLeave}
                            error={errorLeave}
                            searchTerm={searchTerm}
                            page={leavePage}
                            setPage={(nextPage) => setPage("leave", nextPage)}
                        />
                    ),
                };
            case "attendance":
            default:
                return {
                    title: "Attendance Report",
                    description: "View employee attendance and working time summary.",
                    table: (
                        <ReportsAttendanceTable
                            data={attendanceReport}
                            isLoading={loadingAttendance}
                            isFetching={fetchingAttendance}
                            error={errorAttendance}
                            searchTerm={searchTerm}
                            page={attendancePage}
                            setPage={(nextPage) => setPage("attendance", nextPage)}
                        />
                    ),
                };
        }
    }, [
        activeFilter,
        attendanceReport,
        cashAdvanceReport,
        leaveReport,
        reimbursementReport,
        loadingAttendance,
        loadingCashAdvance,
        loadingLeave,
        loadingReimbursement,
        fetchingAttendance,
        fetchingCashAdvance,
        fetchingLeave,
        fetchingReimbursement,
        errorAttendance,
        errorCashAdvance,
        errorLeave,
        errorReimbursement,
        attendancePage,
        cashAdvancePage,
        leavePage,
        reimbursementPage,
        searchTerm,
    ]);

    const isAttendance = activeFilter === "attendance";
            const isLeave = activeFilter === "leave";
            const isCashAdvance = activeFilter === "cash-advance";
            const isReimbursement = activeFilter === "reimbursement";

    const activeLoading = isAttendance
        ? loadingAttendance
        : isLeave
          ? loadingLeave
          : isCashAdvance
            ? loadingCashAdvance
            : loadingReimbursement;

    const activeFetching = isAttendance
        ? fetchingAttendance
        : isLeave
          ? fetchingLeave
          : isCashAdvance
            ? fetchingCashAdvance
            : fetchingReimbursement;

    const activeError = isAttendance ? errorAttendance
        : isLeave ? errorLeave
        : isCashAdvance ? errorCashAdvance : errorReimbursement;

            const selectedYear = isAttendance
            ? attendanceYear
            : isLeave
              ? leaveYear
              : isCashAdvance
                ? cashAdvanceYear
                : reimbursementYear;

            const selectedMonth = isAttendance
            ? attendanceMonth
            : isLeave
              ? leaveMonth
              : isCashAdvance
                ? cashAdvanceMonth
                : reimbursementMonth;

        const selectedPeriodLabel = [
            format(new Date(selectedYear, selectedMonth, 1), "MMMM yyyy"),
            isAttendance ? `${cutoff}th cutoff` : null,
            isCashAdvance ? cashAdvanceWeek.replace("week-", "Week ") : null,
            isReimbursement ? reimbursementWeek.replace("week-", "Week ") : null,
        ]
            .filter(Boolean)
            .join(" · ");

        // Changing the period of a report invalidates its current page.
        const resetActivePage = () => setPage(activeFilter, 1);

        const onYearChange = (year: number) => {
            if (isAttendance) setAttendanceYear(year);
            else if (isLeave) setLeaveYear(year);
            else if (isCashAdvance) setCashAdvanceYear(year);
            else setReimbursementYear(year);
            resetActivePage();
        };

        const onMonthChange = (month: number) => {
            if (isAttendance) setAttendanceMonth(month);
            else if (isLeave) setLeaveMonth(month);
            else if (isCashAdvance) setCashAdvanceMonth(month);
            else setReimbursementMonth(month);
            resetActivePage();
        };

        const onAttendanceCutoffChange = (nextCutoff: "15" | "30") => {
            setCutoff(nextCutoff);
            resetActivePage();
        };

        const onCashAdvanceWeekChange = (
            week: "week-1" | "week-2" | "week-3" | "week-4",
        ) => {
            setCashAdvanceWeek(week);
            resetActivePage();
        };

        const onReimbursementWeekChange = (
            week: "week-1" | "week-2" | "week-3" | "week-4",
        ) => {
            setReimbursementWeek(week);
            resetActivePage();
        };

            const showMonthYear =
            activeFilter === "attendance" ||
            activeFilter === "leave" ||
            activeFilter === "cash-advance" ||
            activeFilter === "reimbursement";

    const handleExport = async () => {
        if (exportInProgress.current || activeLoading || activeFetching || activeError) return;
        exportInProgress.current = true;
        setIsExporting(true);
        try {
            const input = await getReportExportData({
                report: activeFilter,
                year: selectedYear,
                month: selectedMonth,
                cutoff,
                week: isCashAdvance ? cashAdvanceWeek : reimbursementWeek,
                searchTerm,
                page: pages[activeFilter],
                limit,
            });
            if (input.preview.rows.length === 0) {
                toast.warning("No records to export for the selected filters.");
                return;
            }
            const { exportAdminReportPdf } = await import("@/features/reports/utils/export-report-pdf");
            await exportAdminReportPdf(input);
            toast.success("Report exported as PDF.");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Unable to export report.");
        } finally {
            exportInProgress.current = false;
            setIsExporting(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <FilterButtons activeFilter={activeFilter} onFilterChange={handleFilterChange} />
            
            <ReportsTableWrapper
                title={reportContent.title}
                description={
                    isAttendance
                        ? `${reportContent.description} Showing ${cutoff}th cutoff.`
                        : reportContent.description
                }
                table={reportContent.table}
                selectedPeriodLabel={selectedPeriodLabel}
                isLoading={activeLoading}
                isFetching={activeFetching}
                showMonthYear={showMonthYear}
                isAttendance={isAttendance}
                isCashAdvance={isCashAdvance}
                isReimbursement={isReimbursement}
                selectedYear={selectedYear}
                selectedMonth={selectedMonth}
                onYearChange={onYearChange}
                onMonthChange={onMonthChange}
                attendanceCutoff={cutoff}
                onAttendanceCutoffChange={onAttendanceCutoffChange}
                cashAdvanceWeek={cashAdvanceWeek}
                onCashAdvanceWeekChange={onCashAdvanceWeekChange}
                reimbursementWeek={reimbursementWeek}
                onReimbursementWeekChange={onReimbursementWeekChange}
                searchTerm={searchTerm}
                onSearchTermChange={(value) => {
                    setSearchTerm(value);
                    setPage(activeFilter, 1);
                }}
            />
            
            <div className="flex flex-col items-end gap-2">
               {searchTerm.trim() && (
                   <p className="text-xs text-muted-foreground">
                       Search matches the current page; the PDF includes matching rows from this page only.
                   </p>
               )}
               <Button
                   variant="outline"
                   onClick={handleExport}
                   disabled={isExporting || activeLoading || activeFetching || !!activeError}
               >
                    <Download aria-hidden="true" />
                    {isExporting ? "Preparing PDF..." : "Export PDF"}
                </Button> 
            </div>
            <span className="sr-only" role="status" aria-live="polite">
                {isExporting ? "Preparing PDF download" : ""}
            </span>
        </div>
    );
}
