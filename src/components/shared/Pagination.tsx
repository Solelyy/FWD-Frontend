import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination"

type PaginationProps = {
  page: number;
  total: number | null;
  limit: number;
  onPageChange: (page: number) => void;
  // Used when the backend supplies the page count directly.
  totalPages?: number;
  // Only used when the total is unknown: a full page suggests another page exists.
  hasMore?: boolean;
}
export function PaginationSimple({page, total, limit, onPageChange, totalPages, hasMore = false}: PaginationProps) {
  const isTotalUnknown = total == null;
  const resolvedTotalPages = totalPages ?? (isTotalUnknown ? 0 : Math.ceil(total / limit));

  // With a known total, a single page or less needs no pagination.
  if (!isTotalUnknown && resolvedTotalPages <= 1) return null;

  const isNextDisabled = isTotalUnknown ? !hasMore : page >= resolvedTotalPages;
  const isPrevDisabled = page <= 1;
  return (
    <Pagination>
      <PaginationContent>
        {/* Previous */}
        <PaginationItem>
          <PaginationLink
          href="#" isActive
          aria-disabled={isPrevDisabled}
          className={isPrevDisabled ? "pointer-events-none opacity-50" : ""}
          onClick={(e)=> {
            e.preventDefault();
            if (!isPrevDisabled) {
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
              onClick={(e)=> {
                e.preventDefault();
                onPageChange(pageNumber);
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
          aria-disabled={isNextDisabled}
          className={`border rounded-lg px-3 py-1 ${isNextDisabled ? "pointer-events-none opacity-50" : ""}`}
          onClick={(e)=> {
            e.preventDefault();
            if (!isNextDisabled) {
                onPageChange(page + 1);
              }
          }}
          >
            {" > "}
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
