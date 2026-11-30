import { PaginationSimple } from "@/components/shared/Pagination";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { EmployeesLeaveReports } from "../types/leave";
import { ReportTableSkeletonRows } from "./ReportTableSkeletonRows";
import { fullName } from "@/lib/util/name-format";
import AvatarInitials from "@/lib/components/AvatarInitials";

type Props = {
  data?: EmployeesLeaveReports;
  isLoading: boolean;
  isFetching: boolean;
  error: Error | null;
  searchTerm?: string;
  page: number;
  setPage: (page: number) => void;
};

export default function ReportsLeaveTable({
  data,
  isLoading,
  isFetching,
  error,
  searchTerm = "",
  page,
  setPage,
}: Props) {
  const records = data?.records ?? [];
  const limit = data?.meta.limit ?? 10;

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredRecords = records.filter((record) => {
    if (!normalizedSearch) return true;

    const fullEmployeeName =
      `${record.firstname} ${record.lastname}`.toLowerCase();
    const employeeId = record.employeeId.toLowerCase();

    return (
      fullEmployeeName.includes(normalizedSearch) ||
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
                <TableHead>Leave Used</TableHead>
                <TableHead>Sick Leave Balance</TableHead>
                <TableHead>Vacation Leave Balance</TableHead>
                <TableHead>Accumulated Leave</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading && (
                <ReportTableSkeletonRows
                  variant="leave"
                  rowCount={data?.meta.limit ?? 10}
                />
              )}

              {error && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="text-center py-8 text-red-400"
                  >
                    Failed to load leave report.
                  </TableCell>
                </TableRow>
              )}

              {!isLoading && !error && records.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    {normalizedSearch
                      ? "No results found"
                      : "No leave records yet."}
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                !error &&
                filteredRecords.length > 0 &&
                filteredRecords.map((record) => (
                  <TableRow key={record.employeeId}>
                    <TableCell>
                      <div className="flex gap-4 items-center">
                        <AvatarInitials
                          firstname={record.firstname}
                          lastname={record.lastname}
                        />
                        {fullName(record.firstname, record.lastname)}
                      </div>
                    </TableCell>

                    <TableCell>{record.leaveUsed}</TableCell>
                    <TableCell>{record.sickLeaveBalance}</TableCell>
                    <TableCell>{record.vacationLeaveBalance}</TableCell>
                    <TableCell>{record.accumulatedLeave}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </div>
      {(records.length > 0 || page > 1) && (
        <PaginationSimple
          page={page}
          total={null}
          limit={limit}
          hasMore={records.length === limit}
          onPageChange={setPage}
          isFetching={isFetching}
          disabled={isFetching}
        />
      )}
    </>
  );
}
