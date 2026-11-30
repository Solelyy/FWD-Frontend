import { PaginationSimple } from "@/components/shared/Pagination";
import { Table, TableBody, TableHead, TableHeader, TableRow, TableCell } from "@/components/ui/table";
import { EmployeeAttendances } from "../types/attendance";
import { ReportTableSkeletonRows } from "./ReportTableSkeletonRows";
import { fullName } from "@/lib/util/name-format";
import AvatarInitials from "@/lib/components/AvatarInitials";

type Props = {
    data?: EmployeeAttendances;
    isLoading: boolean;
    isFetching: boolean;
    error: Error | null;
    searchTerm?: string
    page: number;
    setPage: (page:number) => void
}
export default function ReportsAttendanceTable({data, isLoading, isFetching, error, searchTerm="", page, setPage}: Props) {
    const records = data?.records ?? [];

    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filteredRecords = records.filter((record) => {
        if (!normalizedSearch) return true;

        const fullName = `${record.firstname} ${record.lastname}`.toLowerCase();
        const employeeId = record.employeeId.toLowerCase();

        return (
            fullName.includes(normalizedSearch) ||
            employeeId.includes(normalizedSearch)
        );
    });

    return (
        <>
        <div className="flex flex-col space-y4">
            <div
                className="flex-1 overflow-x-auto rounded-lg border border-border/70 bg-card"
                aria-busy={isLoading || isFetching}
            >
                <Table>
                    <TableHeader className="bg-muted/60">
                        <TableRow>
                            <TableHead>Employee</TableHead>
                            <TableHead>Present</TableHead>
                            <TableHead>Absent</TableHead>
                            <TableHead>Late </TableHead>
                            <TableHead>Undertime</TableHead>
                            <TableHead>Overtime Hours</TableHead>
                            <TableHead>Total Working Hours</TableHead>
                            <TableHead>Total Payable Hours</TableHead>
                        </TableRow>
                    </TableHeader>
                            
                    <TableBody>
                        {isLoading && (
                            <ReportTableSkeletonRows
                                variant="attendance"
                                rowCount={data?.meta.limit ?? 10}
                            />
                        )}
                            
                        {error && (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center py-8 text-red-400">
                                    Failed to load attendance report.
                                </TableCell>
                            </TableRow>
                        )}

                        {!isLoading && !error && records.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center ">
                                    {normalizedSearch ? "No results found" : "No attendance records yet."}
                                </TableCell>
                            </TableRow>
                        )}          

                        {!isLoading && !error && filteredRecords.length > 0 && filteredRecords.map((record) => (
                            <TableRow key={record.employeeId}>
                                <TableCell>
                                    <div className="flex gap-4 items-center">
                                        <AvatarInitials firstname={record.firstname} lastname={record.lastname}/>
                                        {fullName(record.firstname, record.lastname)}
                                    </div>
                                </TableCell>

                                <TableCell>{record.presentDays}</TableCell>
                                <TableCell>{record.absentDays}</TableCell>
                                <TableCell>{record.late}</TableCell>
                                <TableCell>{record.undertime}</TableCell>
                                <TableCell>{record.overtimeHours}</TableCell>
                                <TableCell>{record.totalWorkingHours}</TableCell>
                                <TableCell>{record.totalPayableHours}</TableCell>
                            </TableRow>
                        ))}             

                    </TableBody>
                </Table> 
            </div>

            </div>
            <PaginationSimple
                page={page}
                total={data?.meta.total ?? 0}
                totalPages={data?.meta.totalPages}
                limit={data?.meta.limit ?? 10}
                onPageChange={setPage}
                isFetching={isFetching}
                disabled={isFetching}
            />
        </>
    ); 
}