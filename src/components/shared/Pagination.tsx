import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination"
import { LoaderCircleIcon } from "lucide-react"
import { cn } from "@/lib/util/utils"

type PaginationProps = {
  page: number;
  total: number | null;
  limit: number;
  onPageChange: (page: number) => void;
  // Used when the backend supplies the page count directly.
  totalPages?: number;
  // Only used when the total is unknown: a full page suggests another page exists.
  hasMore?: boolean;
  // Opt-in fetch feedback. Callers that omit this keep the previous markup.
  isFetching?: boolean;
  // Temporarily blocks page changes while the next page is being fetched.
  disabled?: boolean;
}
export function PaginationSimple({page, total, limit, onPageChange, totalPages, hasMore = false, isFetching, disabled = false}: PaginationProps) {
  const isTotalUnknown = total == null;
  const resolvedTotalPages = totalPages ?? (isTotalUnknown ? 0 : Math.ceil(total / limit));

  // With a known total, a single page or less needs no pagination.
  if (!isTotalUnknown && resolvedTotalPages <= 1) return null;

  const showFetchingStatus = isFetching !== undefined;
  const isFetchingPage = isFetching === true;
  const isNextDisabled = isTotalUnknown ? !hasMore : page >= resolvedTotalPages;
  const isPrevDisabled = page <= 1;
  const prevDisabled = isPrevDisabled || disabled;
  const nextDisabled = isNextDisabled || disabled;
  const disabledClass = "pointer-events-none opacity-50";
  return (
    <Pagination>
      {/* Visual-only: the report header owns the single polite live announcement. */}
      {showFetchingStatus && (
        <span
          aria-hidden="true"
          className={cn(
            "hidden w-28 shrink-0 items-center gap-1.5 text-xs text-muted-foreground sm:flex",
            !isFetchingPage && "invisible"
          )}
        >
          {isFetchingPage && (
            <>
              <LoaderCircleIcon className="size-3.5 animate-spin" aria-hidden="true" />
              <span>Loading page…</span>
            </>
          )}
        </span>
      )}

      <PaginationContent>
        {/* Previous */}
        <PaginationItem>
          <PaginationLink
          href="#" isActive
          aria-disabled={prevDisabled}
          className={prevDisabled ? disabledClass : ""}
          onClick={(e)=> {
            e.preventDefault();
            if (!prevDisabled) {
                onPageChange(page - 1);
              }
          }}>
            {" < "}
          </PaginationLink>
        </PaginationItem>

        {/* Page numbers require an exact total; never infer one from a full page. */}
        {!isTotalUnknown && Array.from({length: resolvedTotalPages }, (_,i) => {
          const pageNumber = i +1

          return (
            <PaginationItem key={pageNumber}>
              <PaginationLink href="#"
              isActive= {page === pageNumber}
              aria-disabled={disabled || undefined}
              className={disabled ? disabledClass : ""}
              onClick={(e)=> {
                e.preventDefault();
                if (!disabled) {
                    onPageChange(pageNumber);
                }
              }}
              >
                {pageNumber}
              </PaginationLink>
            </PaginationItem>
          )
        })}

        {/* Next */}
        <PaginationItem>
          <PaginationLink href="#"
          aria-disabled={nextDisabled}
          className={`border rounded-lg px-3 py-1 ${nextDisabled ? disabledClass : ""}`}
          onClick={(e)=> {
            e.preventDefault();
            if (!nextDisabled) {
                onPageChange(page + 1);
              }
          }}
          >
            {" > "}
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>

      {showFetchingStatus && <span className="hidden w-28 shrink-0 sm:block" aria-hidden="true" />}
    </Pagination>
  )
}
