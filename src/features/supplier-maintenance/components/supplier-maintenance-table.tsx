import { RotateCcw, SearchX } from "lucide-react";

import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/components/ui/utils";
import type { Supplier } from "@/features/supplier-maintenance/types/supplier-maintenance.types";

const COLUMN_COUNT = 6;
const SKELETON_WIDTHS = ["70%", "90%", "55%", "70%", "60%", "50%"];

type SupplierMaintenanceTableProps = {
  rows: Supplier[];
  totalRows: number;
  page: number;
  pageSize: number;
  isLoading: boolean;
  isFiltered: boolean;
  selectedId: number | null;
  onSelect: (supplier: Supplier) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onResetFilters: () => void;
};

export function SupplierMaintenanceTable({
  rows,
  totalRows,
  page,
  pageSize,
  isLoading,
  isFiltered,
  selectedId,
  onSelect,
  onPageChange,
  onPageSizeChange,
  onResetFilters,
}: SupplierMaintenanceTableProps) {
  return (
    <div className="border-border bg-card shadow-panel overflow-hidden rounded-b-[6px] border border-t-0">
      <div className="overflow-x-auto">
        <Table
          fillColumnIndex={1}
          className="min-w-[980px] [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4"
        >
          <TableHeader>
            <TableRow className="hover:bg-table-header">
              <TableHead initialColumnWidth={145} minColumnWidth={125}>
                Supplier Code
              </TableHead>
              <TableHead minColumnWidth={240}>Supplier Name</TableHead>
              <TableHead initialColumnWidth={130}>Group</TableHead>
              <TableHead initialColumnWidth={165}>Account Group</TableHead>
              <TableHead initialColumnWidth={150}>Buyer</TableHead>
              <TableHead initialColumnWidth={150}>Short Name</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody aria-busy={isLoading}>
            {isLoading
              ? SKELETON_WIDTHS.map((_, rowIndex) => (
                  <TableRow key={`skeleton-${rowIndex}`} className="hover:bg-transparent">
                    {SKELETON_WIDTHS.map((width, columnIndex) => (
                      <TableCell key={`skeleton-${rowIndex}-${columnIndex}`}>
                        <span
                          className="bg-muted block h-3 animate-pulse rounded"
                          style={{ width }}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : rows.map((supplier) => {
                  const isSelected = supplier.id === selectedId;
                  return (
                    <TableRow
                      key={supplier.id}
                      tabIndex={0}
                      aria-selected={isSelected}
                      data-state={isSelected ? "selected" : undefined}
                      onClick={() => onSelect(supplier)}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter" && event.key !== " ") return;
                        event.preventDefault();
                        onSelect(supplier);
                      }}
                      className={cn(
                        "theme-3-focus cursor-pointer",
                        isSelected
                          ? "bg-primary/8 shadow-[inset_2px_0_0_0_var(--primary)]"
                          : "hover:shadow-[inset_2px_0_0_0_var(--primary)]",
                      )}
                    >
                      <TableCell className="text-primary overflow-hidden font-semibold tabular-nums">
                        <span className="block truncate" title={supplier.code}>
                          {supplier.code}
                        </span>
                      </TableCell>
                      <TableCell className="overflow-hidden font-medium">
                        <span className="flex min-w-0 items-center gap-2">
                          <span className="truncate" title={supplier.name}>
                            {supplier.name}
                          </span>
                          {supplier.status === "Inactive" ? (
                            <span className="border-border/80 bg-muted/70 text-muted-foreground inline-flex shrink-0 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                              Inactive
                            </span>
                          ) : null}
                        </span>
                      </TableCell>
                      <TableCell className="text-foreground/80 overflow-hidden">
                        <span className="block truncate" title={supplier.group || undefined}>
                          {supplier.group || <span className="text-muted-foreground/70">—</span>}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="border-border/80 bg-muted/70 text-muted-foreground inline-flex rounded-[3px] border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap">
                          {supplier.accountGroup}
                        </span>
                      </TableCell>
                      <TableCell className="text-foreground/80 overflow-hidden">
                        <span className="block truncate" title={supplier.buyer || undefined}>
                          {supplier.buyer || <span className="text-muted-foreground/70">—</span>}
                        </span>
                      </TableCell>
                      <TableCell className="text-foreground/80 overflow-hidden">
                        <span
                          className="block truncate tabular-nums"
                          title={supplier.shortName || undefined}
                        >
                          {supplier.shortName || (
                            <span className="text-muted-foreground/70">—</span>
                          )}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
            {!isLoading && rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={COLUMN_COUNT}
                  className="h-auto py-14 text-center whitespace-normal"
                >
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <span className="border-border bg-muted grid size-10 place-items-center rounded-full border">
                      <SearchX className="text-muted-foreground size-5" aria-hidden="true" />
                    </span>
                    <p className="text-foreground text-sm font-semibold">
                      No suppliers match your filters
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Adjust the code, name, short name, group or status criteria and try again.
                    </p>
                    {isFiltered ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-1"
                        onClick={onResetFilters}
                      >
                        <RotateCcw />
                        Reset filters
                      </Button>
                    ) : null}
                  </div>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination
        page={page}
        pageSize={pageSize}
        totalRows={totalRows}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
