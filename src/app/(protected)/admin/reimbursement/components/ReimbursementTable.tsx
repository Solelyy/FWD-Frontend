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
import {
  EmployeeReimbursementRequests,
  EmployeeReimbursementRequest,
} from "../types/reimbursement";
import { ReimbursementTableSkeletonRows } from "./ReimbursementTableSkeletonRows";
import { formatTableDate } from "@/lib/util/date-format";
import { fullName } from "@/lib/util/name-format";
import {
  ReimbursementRequestStatus,
  ReimbursementType,
} from "@/app/(protected)/employee/reimbursement/types/reimbursement";
import ReimbursementActions from "./ReimbursementActions";
import { formatPeso } from "@/lib/util/currency-format";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/util/utils";
import ViewAdditionalInfo from "../../leave/components/ViewAdditionalInfo";

type Props = {
  data?: EmployeeReimbursementRequests;
  isLoading: boolean;
  isFetching?: boolean;
  error: Error | null;
  page: number;
  setPage: (page: number) => void;
  searchTerm?: string;
  dateLabel?: string;
};
export default function ReimbursementTable({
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
    useState<EmployeeReimbursementRequest | null>(null);

  const handleShowAdditionalInfo = (record: EmployeeReimbursementRequest) => {
    setSelectedRecord(record);
    setShowAdditionalInfo(true);
  };

  const requests = data?.requests ?? [];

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

  const formatText = (type: ReimbursementType) => {
    const format =
      type === ReimbursementType.FOOD
        ? "Food"
        : ReimbursementType.OTHER
          ? "Other"
          : "Transportation";

    return format;
  };

  const actionMade =
    selectedRecord?.status !== ReimbursementRequestStatus.PENDING;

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
          <Table className="min-w-[760px]">
            <TableHeader className="bg-muted/60">
              <TableRow>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount Requested</TableHead>
                <TableHead>Amount Approved</TableHead>
                <TableHead>Additional Info</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading && <ReimbursementTableSkeletonRows />}

              {error && (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-8 text-red-400"
                  >
                    Failed to load reimbursement records.
                  </TableCell>
                </TableRow>
              )}

              {!isLoading && !error && filteredRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">
                    {normalizedSearch
                      ? "No results found"
                      : "No reimbursement records yet."}
                  </TableCell>
                </TableRow>
              )}

              {!isLoading &&
                !error &&
                filteredRequests.length > 0 &&
                filteredRequests.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell>
                      {formatTableDate(request.dateSubmitted)}
                    </TableCell>

                    <TableCell>
                      {fullName(request.firstname, request.lastname)}
                    </TableCell>

                    <TableCell>{formatText(request.type)}</TableCell>

                    <TableCell>{formatPeso(request.requestedAmount)}</TableCell>

                    <TableCell>{formatPeso(request.approvedAmount)}</TableCell>

                    <TableCell>
                      <Button
                        variant="outline"
                        className="px-6"
                        onClick={() => handleShowAdditionalInfo(request)}
                      >
                        View
                      </Button>
                    </TableCell>

                    <TableCell>
                      {request.status && (
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${
                            request.status ===
                            ReimbursementRequestStatus.APPROVED
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                              : request.status ===
                                  ReimbursementRequestStatus.REJECTED
                                ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                                : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300"
                          }`}
                        >
                          {request.status}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <ReimbursementActions request={request} />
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
