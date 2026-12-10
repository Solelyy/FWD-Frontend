import { useQuery } from "@tanstack/react-query";
import { cashAdvanceRequestsApi } from "../api/cashAdvanceRequestsApi";
import { sortRequestsBySubmissionDate } from "@/lib/util/request-sort";

export function useCashAdvanceRequests() {
    return useQuery({
        queryKey: ["cash-advance-requests"],
        queryFn: cashAdvanceRequestsApi,
        select: (data) => ({
            ...data,
            records: sortRequestsBySubmissionDate(data.records, (request) => request.dateSubmitted),
        }),
        staleTime: 2 * 60 * 60 * 1000,
        placeholderData: (prev) => prev,
        refetchOnWindowFocus: false
    });
}
