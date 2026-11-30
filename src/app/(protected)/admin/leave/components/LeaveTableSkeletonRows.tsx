import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

/**
 * Mirrors the seven columns of the Admin Leave requests table:
 * Date Submitted, Employee, Leave Type, Leave Date, Additional Info,
 * Status, Actions.
 */
export function LeaveTableSkeletonRows() {
    return [...Array(6)].map((_, index) => (
        <TableRow key={index} aria-hidden="true" className="hover:bg-transparent">
            <TableCell>
                <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-4">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                </div>
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-16" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-7 w-16" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-20 rounded-full" />
            </TableCell>
            <TableCell>
                <Skeleton className="size-7" />
            </TableCell>
        </TableRow>
    ));
}
