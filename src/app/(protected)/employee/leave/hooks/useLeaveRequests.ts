import { useQuery } from "@tanstack/react-query";
import { leaveRequestsApi } from "../api/leaveRequestsApi";
import { sortRequestsBySubmissionDate } from "@/lib/util/request-sort";

export function useLeaveRequests() {
    return useQuery({
        queryKey: ["leave-requests"],
        queryFn: leaveRequestsApi,
        select: (data) => ({
            ...data,
            // The leave API names its submission timestamp `date`.
            leaveRequests: sortRequestsBySubmissionDate(data.leaveRequests, (request) => request.date),
        }),
        retry: 1,
        refetchOnWindowFocus: false,
        staleTime: 2 * 60 * 60 * 1000, // 2hrs
    });
}
