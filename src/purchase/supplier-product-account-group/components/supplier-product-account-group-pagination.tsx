import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SUPPLIER_PRODUCT_ACCOUNT_GROUP_PAGE_SIZES } from "@/purchase/supplier-product-account-group/hooks/use-supplier-product-account-group";

type SupplierProductAccountGroupPaginationProps = {
  page: number;
  pageSize: number;
  totalPages: number;
  totalRows: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

export function SupplierProductAccountGroupPagination({
  page,
  pageSize,
  totalPages,
  totalRows,
  onPageChange,
  onPageSizeChange,
}: SupplierProductAccountGroupPaginationProps) {
  const commitPageInput = (input: HTMLInputElement) => {
    const nextPage = Number.parseInt(input.value, 10);
    if (Number.isFinite(nextPage) && nextPage >= 1 && nextPage <= totalPages) {
      onPageChange(nextPage);
      if (nextPage === page) input.value = String(page);
      return;
    }
    input.value = String(page);
  };

  return (
    <div className="border-border bg-section-surface text-muted-foreground flex flex-col gap-3 border-t px-3 py-3 text-xs font-medium sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <Select value={String(pageSize)} onValueChange={(value) => onPageSizeChange(Number(value))}>
          <SelectTrigger className="bg-card h-8 w-18" aria-label="Records per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUPPLIER_PRODUCT_ACCOUNT_GROUP_PAGE_SIZES.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span>
          records ({totalRows.toLocaleString()})
        </span>
      </div>
      <nav className="flex items-center gap-1" aria-label="Table pagination">
        <span>Page</span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft />
        </Button>
        <Input
          key={page}
          type="text"
          inputMode="numeric"
          defaultValue={String(page)}
          onBlur={(event) => commitPageInput(event.currentTarget)}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            commitPageInput(event.currentTarget);
            event.currentTarget.blur();
          }}
          aria-label="Page number"
          className="h-8 w-12 px-2 text-center tabular-nums"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight />
        </Button>
        <span>of {totalPages}</span>
      </nav>
    </div>
  );
}
