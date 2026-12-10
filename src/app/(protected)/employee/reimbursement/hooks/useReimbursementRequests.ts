import { useQuery } from "@tanstack/react-query";
import { reimbursementRequestsApi } from "../api/reimbursementRequestsApi";
import { sortRequestsBySubmissionDate } from "@/lib/util/request-sort";

export function useReimbursementRequests() {
    return useQuery({
        queryKey: ["reimbursement-requests"],
        queryFn: reimbursementRequestsApi,
        select: (data) => ({
            ...data,
            records: sortRequestsBySubmissionDate(data.records, (request) => request.dateSubmitted),
        }),
        staleTime: 2 * 60 * 60 * 1000,
        placeholderData: (prev) => prev,
        refetchOnWindowFocus: false
    })
}
