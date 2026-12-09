import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";

export function AttendanceLogsSkeletonRows({ count = 6 }: { count?: number }) {
	return Array.from({ length: count }, (_, index) => (
		<TableRow key={index} aria-hidden="true">
			<TableCell>
				<Skeleton className="h-4 w-full max-w-32.5" />
			</TableCell>
			<TableCell>
				<Skeleton className="h-4 w-full max-w-22.5" />
			</TableCell>
			<TableCell>
				<Skeleton className="h-4 w-full max-w-22.5" />
			</TableCell>
			<TableCell>
				<Skeleton className="h-4 w-full max-w-20" />
			</TableCell>
			<TableCell>
				<Skeleton className="h-6 w-28 rounded-full" />
			</TableCell>
			<TableCell>
				<Skeleton className="h-8 w-24" />
			</TableCell>
		</TableRow>
	));
}
