import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

/**
 * Mirrors the six columns of the Admin Attendance table:
 * Employee, Time In, Time Out, Status, Changes, Actions.
 */
export function AttendanceTableSkeletonRows() {
    return [...Array(6)].map((_, index) => (
        <TableRow key={index} aria-hidden="true" className="hover:bg-transparent">
            <TableCell>
                <div className="flex items-center gap-4">
                    <Skeleton className="size-9 shrink-0 rounded-full" />
                    <Skeleton className="h-4 w-28" />
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-2.5">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-6 w-12" />
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-2.5">
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-6 w-12" />
                </div>
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-28 rounded-full" />
            </TableCell>
            <TableCell>
                <Skeleton className="h-6 w-20" />
            </TableCell>
            <TableCell>
                <Skeleton className="size-7" />
            </TableCell>
        </TableRow>
    ));
}
