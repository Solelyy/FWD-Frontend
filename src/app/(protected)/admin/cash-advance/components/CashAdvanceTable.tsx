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
  EmployeeCARequest,
  EmployeesCARequestsResponse,
} from "../types/cash-advance";
import { CashAdvanceTableSkeletonRows } from "./CashAdvanceTableSkeletonRows";
import { formatTableDate } from "@/lib/util/date-format";
import { fullName } from "@/lib/util/name-format";
import { formatPeso } from "@/lib/util/currency-format";
import CashAdvanceActions from "./CashAdvanceActions";
import { Button } from "@/components/ui/button";
import { LoaderCircleIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/util/utils";
import ViewAdditionalInfo from "../../leave/components/ViewAdditionalInfo";
import { CashAdvanceRequestStatus } from "@/app/(protected)/employee/cash-advance/types/cash-advance";

type Props = {
  data?: EmployeesCARequestsResponse;
  isLoading: boolean;
  isFetching?: boolean;
  error: Error | null;
  page: number;
  setPage: (page: number) => void;
  searchTerm?: string;
  dateLabel?: string;
};
export default function CashAdvanceTable({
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
  const requests = data?.logs ?? [];
  const [showAdditionalInfo, setShowAdditionalInfo] = useState(false);
  const [selectedRecord, setSelectedRecord] =
    useState<EmployeeCARequest | null>(null);

  const handleShowAdditionalInfo = (record: EmployeeCARequest) => {
    setSelectedRecord(record);
    setShowAdditionalInfo(true);
  };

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

  const actionMade =
    selectedRecord?.status !== CashAdvanceRequestStatus.PENDING;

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
                <TableHead>Requested Amount</TableHead>
                <TableHead>Approved Amount</TableHead>
                <TableHead>Additional Info</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading && <CashAdvanceTableSkeletonRows />}

              {error && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="text-center py-8 text-red-400"
                  >
                    Failed to load cash advance records.
                  </TableCell>
                </TableRow>
              )}

              {!isLoading && !error && filteredRequests.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    {normalizedSearch
                      ? "No results found"
                      : "No cash advance records yet."}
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

                    <TableCell>{formatPeso(request.requestedAmount)}</TableCell>

                    <TableCell>{formatPeso(request.approvedAmount)}</TableCell>

                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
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
                            request.status === CashAdvanceRequestStatus.APPROVED
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300"
                              : request.status ===
                                  CashAdvanceRequestStatus.REJECTED
                                ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
                                : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-300"
                          }`}
                        >
                          {request.status}
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <CashAdvanceActions request={request} />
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
