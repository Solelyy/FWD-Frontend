"use client";

import { PaginationSimple } from "@/components/shared/Pagination";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { LeaveRequestsResponse, EmployeeLeaveRequest } from "../types/leave";
import { LeaveTableSkeletonRows } from "./LeaveTableSkeletonRows";
import { formatTableDate, formatDateWithoutYear } from "@/lib/util/date-format";
import { fullName } from "@/lib/util/name-format";
import { leaveTypeFormatText } from "@/app/(protected)/employee/leave/types/leave";
import LeaveActions from "./LeaveActions";
import { leaveRequestStatusStyle } from "../types/leave-status";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/util/utils";
import ViewAdditionalInfo from "./ViewAdditionalInfo";
import { LeaveRequestStatus } from "../types/leave";

type Props = {
  data?: LeaveRequestsResponse;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: Error | null;
  page: number;
  setPage: (page: number) => void;
  searchTerm?: string;
  dateLabel?: string;
};
export default function LeaveTable({
  data,
  isLoading,
  isFetching,
  error,
  page,
  setPage,
  searchTerm = "",
  dateLabel,
}: Props) {
  const isBusy = Boolean(isLoading || isFetching);
  const [showAdditionalInfo, setShowAdditionalInfo] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<EmployeeLeaveRequest | null>(null);

  const requests = data?.logs ?? [];
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredRequests = requests.filter((request) => {
    if (!normalizedSearch) return true;

    const fullName = `${request.firstname} ${request.lastname}`.toLowerCase();
    const employeeId = request.employeeId.toLowerCase();

    return (
      fullName.includes(normalizedSearch) ||
      employeeId.includes(normalizedSearch)
    );
  });

  const handleShowAdditionalInfo = (record: EmployeeLeaveRequest) => {
    setSelectedRecord(record);
    setShowAdditionalInfo(true);
  };

  const actionMade = selectedRecord?.status !== LeaveRequestStatus.PENDING;

  return (
    <>
      <div className="flex flex-col space-y-4">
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
                <LoaderCircleIcon
                  className="size-3.5 animate-spin"
                  aria-hidden="true"
                />
                {isLoading ? "Loading…" : "Updating…"}
              </>
            )}
          </span>
        </div>

        <div
          className="min-w-0 flex-1 overflow-x-auto rounded-lg border border-border/70 bg-card"
          aria-busy={isBusy}
        >
          <Table className="min-w-[680px]">
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Leave Type</TableHead>
                <TableHead>Leave Date</TableHead>
                <TableHead>Additional Info</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading && <LeaveTableSkeletonRows />}

              {error && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-red-400"
                  >
                    Failed to load leave records.
                  </TableCell>
                </TableRow>
              )}

              {!isLoading && !error && filteredRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    {normalizedSearch
                      ? "No results found"
                      : "No leave records yet."}
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                !error &&
                filteredRequests.length > 0 &&
                filteredRequests.map((req) => (
                  <TableRow key={req.id} className="group">
                    <TableCell>{formatTableDate(req.date)}</TableCell>

                    <TableCell>
                      {fullName(req.firstname, req.lastname)}
                    </TableCell>

                    <TableCell>{leaveTypeFormatText[req.leaveType]}</TableCell>

                    <TableCell>
                      {`${formatDateWithoutYear(req.startDate)} - ${formatDateWithoutYear(req.endDate)}`}
                    </TableCell>

                    <TableCell>
                      <Button
                        variant="outline"
                        className="px-6"
                        onClick={() => handleShowAdditionalInfo(req)}
                      >
                        View
                      </Button>
                    </TableCell>

                    <TableCell>
                      {req.status && leaveRequestStatusStyle[req.status] && (
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${leaveRequestStatusStyle[req.status]}`}
                        >
                          {req.status}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <LeaveActions leaveRequest={req} />
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <div className="max-w-full overflow-x-auto">
        <PaginationSimple
          page={page}
          total={data?.meta.total ?? 0}
          limit={data?.meta.limit ?? 10}
          onPageChange={setPage}
          isFetching={isFetching}
          disabled={isFetching}
        />
      </div>

      <ViewAdditionalInfo
        open={showAdditionalInfo}
        setOpen={setShowAdditionalInfo}
        reason={selectedRecord?.reason}
        attachment={selectedRecord?.attachment}
        isWithAttachment={true}
        actionMade={actionMade}
        status={selectedRecord?.status}
        actionDetails={selectedRecord?.actionMade}
      />
    </>
  );
}
