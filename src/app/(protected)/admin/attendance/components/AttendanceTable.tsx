"use client"

import { PaginationSimple } from "@/components/shared/Pagination";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/components/ui/table";
import { EmployeeAttendance, EmployeesAttendanceResponse } from "../types/attendance-types";
import { AttendanceTableSkeletonRows } from "./AttendanceTableSkeletonRows";
import { formatTime } from "@/lib/util/date-format";
import Actions from "./Actions";
import { ViewDialog } from "@/features/dashboard/components/employee/components/ViewDialog";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/util/utils";
import { AttendanceType, } from "@/app/(protected)/employee/attendance/submit-attendance/types/attendanceType";
import {overtimeStatusStyle, formatOvertimeText} from "@/app/(protected)/admin/attendance/types/status-format"
import { getAttendanceRowPresentation, type AttendanceSessionState } from "../types/actions";
import AvatarInitials from "@/lib/components/AvatarInitials";
import { fullName } from "@/lib/util/name-format";
import ViewChangesDialog from "./ViewChangesDialog";

type Props = {
    data?: EmployeesAttendanceResponse
    selectedDate: Date
    isLoading?: boolean;
    isFetching?: boolean;
    isPlaceholderData?: boolean;
    error?: Error | null
    page: number
    setPage: (page: number)=> void
    searchTerm?: string
    dateLabel?: string
    attendanceSessionStates?: ReadonlyMap<string, AttendanceSessionState>
    onAttendanceChanged: (employeeId: EmployeeAttendance["employeeId"], date: Date, state: AttendanceSessionState) => void
}

export default function AttendanceTable({data, selectedDate, isLoading, isFetching, isPlaceholderData, error, page, setPage, searchTerm = "", dateLabel, attendanceSessionStates, onAttendanceChanged} : Props) {
    const [ attendanceType, setAttendanceType ] = useState<AttendanceType>();
    const [ isViewDialogOpen, setViewDialogOpen ] = useState(false);
    const [selectedLog, setSelectedLog] = useState<EmployeeAttendance | null>(null);
    const [viewChanges, setViewChanges] = useState(false);

    const isBusy = Boolean(isLoading || isFetching);
    const logs = data?.logs ?? [];
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filteredLogs = logs.filter((log) => {
        if (!normalizedSearch) return true;

        const fullName = `${log.firstname} ${log.lastname}`.toLowerCase();
        const employeeId = log.employeeId.toLowerCase();

        return (
            fullName.includes(normalizedSearch) ||
            employeeId.includes(normalizedSearch)
        );
    });
    const displayedLogs = filteredLogs.map((log) => ({
        log,
        ...getAttendanceRowPresentation(log, attendanceSessionStates?.get(log.employeeId)),
    }));

        
    const handleViewTimein = (log: EmployeeAttendance) => {
        setSelectedLog(log);
        setViewDialogOpen(true);
        setAttendanceType(AttendanceType.TIME_IN);
    }
    
    const handleViewTimeout = (log: EmployeeAttendance) => {
        setSelectedLog(log);
        setViewDialogOpen(true);
        setAttendanceType(AttendanceType.TIME_OUT);
    }

    const handleViewChanges = (log: EmployeeAttendance) => {
        setSelectedLog(log);
        setViewChanges(true);
    }

    return (
        <div className="space-y-4">
            <div className="flex min-h-4 items-center gap-2 text-xs text-muted-foreground">
                {dateLabel && <span>{dateLabel}</span>}
                {/* Separate from the date; keep the live region mounted while idle. */}
                <span
                    role="status"
                    aria-live="polite"
                    className={cn(
                        "inline-flex items-center gap-1.5",
                        !isBusy && "opacity-0",
                    )}
                >
                    {isBusy && (
                        <>
                            <LoaderCircleIcon className="size-3.5 animate-spin" aria-hidden="true" />
                            {isLoading ? "Loading…" : "Updating…"}
                        </>
                    )}
                </span>
            </div>

            <div
                className="flex-1 overflow-x-auto rounded-lg border border-border/70 bg-card"
                aria-busy={isBusy}
            >
                <Table>
                    <TableHeader className="bg-muted/60">
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Time In</TableHead>
                            <TableHead>Time Out</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Changes</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                            
                    <TableBody>
                        {isLoading && (
                            <AttendanceTableSkeletonRows />
                        )}

                        {error && (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-red-400">
                                    Failed to load attendance records.
                                </TableCell>
                            </TableRow>
                        )}

                        {!isLoading && !error && filteredLogs.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="py-8 text-center">
                                    {normalizedSearch ? "No results found" : "No attendance records yet."}
                                </TableCell>
                            </TableRow>
                        )}

                        {!isLoading && !error && filteredLogs.length > 0 && 
                            displayedLogs.map(({log, statusLabel, statusStyle, isMarkedAbsent, actions}) => (
                                <TableRow key={log.attendanceId} className="group">
                                    <TableCell>
                                        <div className="flex gap-4 items-center">
                                            <AvatarInitials firstname={log.firstname} lastname={log.lastname}/>
                                            {fullName(log.firstname, log.lastname)}
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex items-center justify-start gap-2.5">
                                            {formatTime(log?.timeIn?.timestamp)}
                                            <Button size="xs" className="px-4" 
                                                variant="outline" onClick={() => handleViewTimein(log)}>
                                                View
                                            </Button>
                                        </div>
                                        
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex items-center justify-start gap-2.5">
                                            {formatTime(log?.timeOut?.timestamp)}
                                            <Button size="xs" className="px-4" 
                                                variant="outline" onClick={() => handleViewTimeout(log)}>
                                                View
                                            </Button>
                                        </div>
                                        
                                    </TableCell>

                                    <TableCell>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {statusLabel && (
                                                <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle}`}>
                                                    {statusLabel}
                                                </span>
                                            )}

                                            {!isMarkedAbsent && log.overtimeStatus && formatOvertimeText[log.overtimeStatus] && (
                                                <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${overtimeStatusStyle[log.overtimeStatus]}`}>
                                                    {formatOvertimeText[log.overtimeStatus]}
                                                </span>
                                            )}
                                        </div>
                                    </TableCell>

                                    <TableCell>
                                        {log.isChanged 
                                        ? <Button 
                                            variant="outline" size="sm" onClick={() => handleViewChanges(log)}>View Changes</Button>
                                        : <span className="pl-2"></span>
                                        }

                                    </TableCell>
                                    <TableCell>
                                        <Actions attendanceLog={log} selectedDate={selectedDate} actions={actions} onAttendanceChanged={onAttendanceChanged} disabled={isPlaceholderData}/>
                                    </TableCell>
                                </TableRow>
                            ))
                        }
                        </TableBody>
                    </Table> 
            </div>

            <PaginationSimple
                page={page}
                total={data?.meta?.total ?? 0}
                limit={data?.meta?.limit ?? 10}
                onPageChange={setPage}
                isFetching={isFetching}
                disabled={isFetching}
            />
            <ViewDialog open={isViewDialogOpen} setOpen={setViewDialogOpen} 
                attendanceType={attendanceType} 
                timeInLocation={selectedLog?.timeIn?.location}
                timeOutLocation={selectedLog?.timeOut?.location}
                timeInImage={selectedLog?.timeIn?.image}
                timeOutImage={selectedLog?.timeOut?.image}
            />

            <ViewChangesDialog 
                open={viewChanges} 
                setOpen={setViewChanges} 
                adminFirstName={selectedLog?.changes?.adminFirstname}
                adminLastName={selectedLog?.changes?.adminLastname}
                reason={selectedLog?.changes?.reason}
                timestamp={selectedLog?.changes?.timestamp}
                status={selectedLog?.status}
            />
        </div>
    ); 
}
