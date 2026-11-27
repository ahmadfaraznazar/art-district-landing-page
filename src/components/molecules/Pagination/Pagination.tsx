"use client";

import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  total?: number;
  pageSize?: number;
  itemLabel?: string;
  className?: string;
}

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  total,
  pageSize = 10,
  itemLabel = "items",
  className,
}: PaginationProps) {
  const getVisiblePages = (): (number | "ellipsis")[] => {
    const pages: (number | "ellipsis")[] = [];
    const delta = 0;

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== "ellipsis") {
        pages.push("ellipsis");
      }
    }

    return pages;
  };

  const hasPages = totalPages > 1;
  const from = total == null ? undefined : (currentPage - 1) * pageSize + 1;
  const to = total == null ? undefined : Math.min(currentPage * pageSize, total);

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-4 border-t border-border-warm bg-canvas-subtle/60 px-5 py-3 text-xs text-slate-500",
        className,
      )}
    >
      <span className="tabular-nums">
        {from != null && to != null
          ? total === 0
            ? `Showing 0 of 0 ${itemLabel}`
            : `Showing ${from}–${to} of ${total} ${itemLabel}`
          : `Showing 1–${totalPages * pageSize || 0} of ${total ?? 0} ${itemLabel}`}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          aria-label="Previous page"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-2xs transition-all duration-150 hover:border-border-subtle hover:bg-canvas-subtle active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          Previous
        </button>

        {hasPages &&
          getVisiblePages().map((page, i) =>
            page === "ellipsis" ? (
              <span
                key={`ellipsis-${i}`}
                className="px-1 text-xs text-slate-400 select-none"
              >
                ...
              </span>
            ) : (
              <button
                key={page}
                type="button"
                onClick={() => onPageChange(page)}
                aria-current={page === currentPage ? "page" : undefined}
                className={cn(
                  "inline-flex cursor-pointer items-center justify-center rounded-xl px-3 py-1.5 text-xs font-semibold tabular-nums transition-all duration-150 active:scale-95",
                  page === currentPage
                    ? "border border-navy bg-navy text-white shadow-xs"
                    : "border border-border-warm bg-white text-navy shadow-2xs hover:border-border-subtle hover:bg-canvas-subtle",
                )}
              >
                {page}
              </button>
            ),
          )}

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={!hasPages || currentPage === totalPages}
          aria-label="Next page"
          className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border-warm bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-2xs transition-all duration-150 hover:border-border-subtle hover:bg-canvas-subtle active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
        >
          Next
        </button>
      </div>
    </div>
  );
}

export { Pagination, type PaginationProps };