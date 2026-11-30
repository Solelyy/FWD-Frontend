import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/util/utils";

export type ReportSkeletonVariant =
  | "attendance"
  | "leave"
  | "cash-advance"
  | "reimbursement";

/**
 * Bar widths mirror the values rendered in each report's table body.
 * The first column is always the Employee cell (avatar + name).
 */
const reportColumns: Record<ReportSkeletonVariant, string[]> = {
  attendance: ["w-32", "w-10", "w-10", "w-10", "w-12", "w-14", "w-16", "w-16"],
  leave: ["w-32", "w-14", "w-20", "w-20", "w-16"],
  "cash-advance": ["w-32", "w-24"],
  reimbursement: ["w-32", "w-24"],
};

type ReportTableSkeletonRowsProps = {
  variant: ReportSkeletonVariant;
  /** Matches the report page size so real rows do not change the table height. */
  rowCount?: number;
};

export function ReportTableSkeletonRows({
  variant,
  rowCount = 10,
}: ReportTableSkeletonRowsProps) {
  const columns = reportColumns[variant];

  return (
    <>
      {Array.from({ length: rowCount }, (_, rowIndex) => (
        <TableRow
          key={rowIndex}
          aria-hidden="true"
          className="hover:bg-transparent"
        >
          {columns.map((width, columnIndex) => (
            <TableCell key={columnIndex}>
              {columnIndex === 0 ? (
                <div className="flex items-center gap-4">
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <Skeleton className={cn("h-5", width)} />
                </div>
              ) : (
                <Skeleton className={cn("h-5", width)} />
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}
