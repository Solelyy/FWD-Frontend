import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

/**
 * Mirrors the eight columns of the Admin Reimbursement table:
 * Date Submitted, Employee, Type, Amount Requested, Amount Approved,
 * Additional Info, Status, Actions.
 */
export function ReimbursementTableSkeletonRows() {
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
                <Skeleton className="h-4 w-20" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-4 w-20" />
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
