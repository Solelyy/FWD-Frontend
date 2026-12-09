"use client"
import { MonthYearPicker } from "@/components/shared/MonthYearPicker";
import { PaginationSimple } from "@/components/shared/Pagination";
import { AttendanceLogsSkeletonRows } from "@/components/skeletons/AttendanceLogsSkeleton";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAttendanceLogs } from "../hooks/useAttendanceLogs";
import { formatTableDate, formatTime } from "@/lib/util/date-format";
import { PencilLine } from "lucide-react";
import { useState, useEffect } from "react";
import AttendanceCards from "./AttendanceCards";
import AttendanceRecordDetailsDialog, { AttendanceStatusBadge } from "./AttendanceRecordDetailsDialog";
import { useAttendanceSummary } from "../hooks/useAttendanceSummary";
import { useQueryClient } from "@tanstack/react-query";
import type { AttendanceLog, AttendanceLogsResponse } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";

export default function AttendanceLogs() { 
    const today = new Date();

    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth());
    const [page, setPage] = useState(1);
    const [selectedLog, setSelectedLog] = useState<AttendanceLog | null>(null);
    const limit = 15;
    const queryClient = useQueryClient();
    const {data, isLoading, isFetching, error, refetch } = useAttendanceLogs(page, limit, year, month);
    const {data: summary, isLoading: isSummaryLoading, isPlaceholderData, isError: isSummaryError } = useAttendanceSummary(month, year);

    const attendanceLogs = data?.logs ?? [];
    // Page 1 belongs to this same period, so its total keeps navigation available
    // while a later page loads or fails without showing another month's records.
    const firstPageMeta = queryClient.getQueryData<AttendanceLogsResponse>(["attendance-logs", 1, limit, year, month])?.meta;

    const handleYearChange = (nextYear: number) => {
        setYear(nextYear);
        setMonth((currentMonth) => nextYear === today.getFullYear() ? Math.min(currentMonth, today.getMonth()) : currentMonth);
        setPage(1);
        setSelectedLog(null);
    };

    const handleMonthChange = (nextMonth: number) => {
        if (year === today.getFullYear() && nextMonth > today.getMonth()) return;
        setMonth(nextMonth);
        setPage(1);
        setSelectedLog(null);
    };

    const handlePageChange = (nextPage: number) => {
        setPage(nextPage);
        setSelectedLog(null);
    };
   
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [page]);

    return (
        <div className="flex flex-col space-y-4 md:space-y-6 lg:space-y-8">
        <AttendanceCards
            data={isPlaceholderData ? undefined : summary}
            isLoading={isSummaryLoading || isPlaceholderData}
            hasError={isSummaryError}
            month={month}
            year={year}
        />
        <Card className="p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between w-full gap-2 mb-4">
                <div className="flex flex-row gap-2 items-center">
                    <p className="text-sm text-nowrap">Filter by</p>
                    <MonthYearPicker year={year} month={month} onYearChange={handleYearChange} onMonthChange={handleMonthChange}/>
                </div>
                <span role="status" aria-live="polite" className="text-xs text-muted-foreground">
                    {isLoading ? "Loading attendance records…" : isFetching ? "Updating attendance records…" : ""}
                </span>
            </div>
           
            <div className="flex-1 overflow-x-auto border rounded-md" aria-busy={isFetching}>
               <Table>
                    <TableHeader className="bg-muted/60">
                        <TableRow>
                            <TableHead>Date</TableHead>
                            <TableHead>Time In</TableHead>
                            <TableHead>Time Out</TableHead>
                            <TableHead>Hours Worked</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    
                    <TableBody>
                        {isLoading && (
                            <AttendanceLogsSkeletonRows count={limit} />
                        )}
                        
                        {!isLoading && error && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-destructive">
                                    <div className="flex flex-col items-center gap-3">
                                        <span>Failed to load attendance records.</span>
                                        <Button variant="outline" size="sm" onClick={() => void refetch()}>
                                            Try again
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}

                        {!isLoading && !error && attendanceLogs?.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    No attendance records yet.
                                </TableCell>
                            </TableRow>
                        )}

                        {!isLoading && !error && attendanceLogs.length > 0 && 
                            attendanceLogs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell>
                                        <div className="flex flex-col items-start gap-1">
                                            <span>{formatTableDate(log.date)}</span>
                                            {log.isChanged === true && (
                                                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                                    <PencilLine className="size-3" aria-hidden="true" />
                                                    Modified
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell>{formatTime(log.timeIn?.timestamp)}</TableCell>
                                    <TableCell>{formatTime(log.timeOut?.timestamp)}</TableCell>
                                    <TableCell>{log.totalHours != null ? `${log.totalHours}h` : "—"}</TableCell>
                                    <TableCell><AttendanceStatusBadge status={log.status} /></TableCell>
                                    <TableCell>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            aria-label={`View details for attendance on ${formatTableDate(log.date)}`}
                                            onClick={() => setSelectedLog(log)}
                                        >
                                            View Details
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        }
                    </TableBody>
               </Table> 
            </div>
            
            <PaginationSimple 
                page={page} 
                total={data?.meta.total ?? firstPageMeta?.total ?? 0}
                limit={data?.meta.limit ?? firstPageMeta?.limit ?? limit}
                onPageChange={handlePageChange}
                isFetching={isFetching}
                disabled={isFetching}
            />
        </Card>
        <AttendanceRecordDetailsDialog log={selectedLog} onOpenChange={(open) => {
            if (!open) setSelectedLog(null);
        }} />
        </div>
    );
}
