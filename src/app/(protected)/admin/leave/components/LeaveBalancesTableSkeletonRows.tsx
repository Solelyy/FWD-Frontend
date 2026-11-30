import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

/**
 * Mirrors the four columns of the Admin Leave balances table:
 * Employee, Sick Leave, Vacation Leave, Accumulated Leave.
 */
export function LeaveBalancesTableSkeletonRows() {
    return [...Array(6)].map((_, index) => (
        <TableRow key={index} aria-hidden="true" className="hover:bg-transparent">
            <TableCell>
                <div className="flex items-center gap-4">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                </div>
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-10" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-10" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-10" />
            </TableCell>
        </TableRow>
    ));
}
