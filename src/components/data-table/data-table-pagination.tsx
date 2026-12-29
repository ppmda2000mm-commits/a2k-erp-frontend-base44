import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DataTablePaginationProps = {
  page: number;
  pageSize: number;
  totalRows: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export function DataTablePagination({
  page,
  pageSize,
  totalRows,
  onPageChange,
  onPageSizeChange,
}: DataTablePaginationProps) {
  const totalPages = Math.ceil(totalRows / pageSize);
  const firstRow = totalRows === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, totalRows);
  const visiblePages = Array.from(
    new Set([1, Math.max(2, page - 1), page, Math.min(totalPages - 1, page + 1), totalPages]),
  )
    .filter((value) => value >= 1 && value <= totalPages)
    .sort((a, b) => a - b);

  return (
    <div className="border-border bg-section-surface text-muted-foreground flex flex-col gap-3 border-t px-3 py-3 text-xs font-medium sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <span>Rows per page</span>
          <Select
            value={String(pageSize)}
            onValueChange={(value) => onPageSizeChange(Number(value))}
          >
            <SelectTrigger className="bg-card h-8 w-18">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 25, 50, 100].map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <span>
          Showing {firstRow.toLocaleString()} to {lastRow.toLocaleString()} of{" "}
          {totalRows.toLocaleString()} entries
        </span>
      </div>
      <nav className="flex items-center gap-1" aria-label="Table pagination">
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        {visiblePages.map((pageNumber, index) => {
          const previous = visiblePages[index - 1];
          return (
            <span key={pageNumber} className="contents">
              {previous && pageNumber - previous > 1 ? (
                <span className="text-muted-foreground px-1">…</span>
              ) : null}
              <Button
                variant={pageNumber === page ? "default" : "outline"}
                size="icon"
                className="size-8"
                onClick={() => onPageChange(pageNumber)}
                aria-current={pageNumber === page ? "page" : undefined}
              >
                {pageNumber}
              </Button>
            </span>
          );
        })}
        <Button
          variant="outline"
          size="icon"
          className="size-8"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
      </nav>
    </div>
  );
}
