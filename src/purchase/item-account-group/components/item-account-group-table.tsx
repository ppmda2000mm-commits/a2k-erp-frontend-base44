import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Pencil,
  RotateCcw,
  Save,
  SearchX,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/components/ui/utils";
import { ItemAccountGroupPagination } from "@/purchase/item-account-group/components/item-account-group-pagination";
import type { ItemAccountGroupState } from "@/purchase/item-account-group/hooks/use-item-account-group";
import type {
  ItemAccountGroupDraft,
  ItemAccountGroupSort,
  ItemAccountGroupSortKey,
  ItemAccountGroupType,
} from "@/purchase/item-account-group/types/item-account-group.types";
import { ACCOUNT_CODE_BADGE_CLASS } from "@/purchase/supplier-account-group/components/account-select";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase";

const DELETE_BUTTON_CLASS =
  "border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700";

const SCROLL_CONTAINER_CLASS =
  "max-h-[520px] overflow-auto [scrollbar-color:#64748b_#e6edf4] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-500/80 [&::-webkit-scrollbar-track]:bg-slate-200";

const TYPE_OPTIONS: ItemAccountGroupType[] = ["Stock", "Service"];

type SortDirection = "asc" | "desc";

type ColumnConfig = {
  key: ItemAccountGroupSortKey;
  label: string;
  className: string;
};

const COLUMNS: ColumnConfig[] = [
  { key: "name", label: "Name", className: "min-w-[120px]" },
  { key: "description", label: "Description", className: "min-w-[220px]" },
  { key: "type", label: "Type", className: "min-w-[100px]" },
  { key: "salesAccount", label: "Sales A/c", className: "min-w-[130px]" },
  { key: "purchaseAccount", label: "Purchase A/c", className: "min-w-[130px]" },
  { key: "costOfSalesAccount", label: "CostofSales A/c", className: "min-w-[150px]" },
  { key: "issueAccount", label: "Issue A/c", className: "min-w-[130px]" },
  { key: "salesReturnAccount", label: "Sales Return A/c", className: "min-w-[150px]" },
  { key: "purchaseReturnAccount", label: "Purchase Return A/c", className: "min-w-[160px]" },
  { key: "stockAdjustAccount", label: "Stk Adjust A/c", className: "min-w-[140px]" },
  { key: "receiptAccount", label: "Receipt A/c", className: "min-w-[130px]" },
  { key: "stockAccount", label: "Stock A/c", className: "min-w-[130px]" },
  { key: "closingStockAccount", label: "Closing Stk A/c", className: "min-w-[140px]" },
];

const ACCOUNT_COLUMNS = COLUMNS.slice(3);

function SortIndicator({ direction }: { direction: SortDirection | null }) {
  if (direction === "asc") {
    return <ArrowUp className="size-3.5 shrink-0" aria-hidden="true" />;
  }
  if (direction === "desc") {
    return <ArrowDown className="size-3.5 shrink-0" aria-hidden="true" />;
  }
  return <ArrowUpDown className="text-muted-foreground/60 size-3.5 shrink-0" aria-hidden="true" />;
}

function SortableHead({
  label,
  sortKey,
  sort,
  onSort,
  className,
}: {
  label: string;
  sortKey: ItemAccountGroupSortKey;
  sort: ItemAccountGroupSort;
  onSort: (key: ItemAccountGroupSortKey) => void;
  className?: string;
}) {
  const active = sort.key === sortKey;
  const direction = active ? sort.direction : null;

  return (
    <th
      className={cn(TABLE_HEAD_CLASS, "p-0", className)}
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="theme-3-focus hover:text-foreground flex h-full w-full items-center gap-1 rounded-[3px] px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase"
        title={`Sort ${label} ${direction === "asc" ? "descending" : "ascending"}`}
      >
        {label}
        <SortIndicator direction={direction} />
      </button>
    </th>
  );
}

function InlineInput({
  label,
  value,
  onChange,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <Input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      autoComplete="off"
      className={cn("h-8 px-2", className)}
    />
  );
}

/** Product Account Group table with sorting, inline edit, delete and quick-add. */
export function ItemAccountGroupTable({ state }: { state: ItemAccountGroupState }) {
  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className={SCROLL_CONTAINER_CLASS}>
          <table className="w-full min-w-[1880px] border-collapse text-sm">
            <thead className="border-border bg-table-header border-b">
              <tr>
                <th className={cn(TABLE_HEAD_CLASS, "w-[100px] min-w-[100px] text-center")}>
                  Action
                </th>
                {COLUMNS.map((column) => (
                  <SortableHead
                    key={column.key}
                    label={column.label}
                    sortKey={column.key}
                    sort={state.sort}
                    onSort={state.toggleSort}
                    className={column.className}
                  />
                ))}
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {state.rows.map((row) => {
                if (row.id === state.editingId) {
                  return (
                    <tr key={row.id} className="bg-section-surface transition-colors">
                      <td className="h-11 px-3 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="icon"
                            className="size-7"
                            onClick={state.saveEdit}
                            aria-label={`Save changes to ${row.name || "new product account group"}`}
                            title="Save"
                          >
                            <Save className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="size-7"
                            onClick={state.cancelEdit}
                            aria-label={`Cancel editing ${row.name || "new product account group"}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Name"
                          value={state.editDraft.name}
                          onChange={(value) => state.changeEdit("name", value)}
                          className="min-w-[110px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Description"
                          value={state.editDraft.description}
                          onChange={(value) => state.changeEdit("description", value)}
                          className="min-w-[200px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <Select
                          value={state.editDraft.type}
                          onValueChange={(value) =>
                            state.changeEdit("type", value as ItemAccountGroupType)
                          }
                        >
                          <SelectTrigger className="h-8" aria-label="Edit Type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TYPE_OPTIONS.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      {ACCOUNT_COLUMNS.map((column) => (
                        <td key={column.key} className="h-11 px-3 align-middle">
                          <InlineInput
                            label={`Edit ${column.label}`}
                            value={state.editDraft[column.key as keyof ItemAccountGroupDraft]}
                            onChange={(value) =>
                              state.changeEdit(
                                column.key as keyof ItemAccountGroupDraft,
                                value,
                              )
                            }
                            className="min-w-[110px]"
                          />
                        </td>
                      ))}
                    </tr>
                  );
                }

                return (
                  <tr key={row.id} className="hover:bg-table-row-hover transition-colors">
                    <td className="h-11 px-3 align-middle">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          type="button"
                          size="icon"
                          className="size-7"
                          onClick={() => state.startEdit(row)}
                          aria-label={`Edit ${row.name}`}
                          title="Edit"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          className={cn("size-7", DELETE_BUTTON_CLASS)}
                          onClick={() => state.requestDelete(row.id)}
                          aria-label={`Delete ${row.name}`}
                          title="Delete"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[150px] truncate" title={row.name}>
                        {row.name}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span className="block max-w-[260px] truncate" title={row.description}>
                        {row.description}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      {row.type}
                    </td>
                    {ACCOUNT_COLUMNS.map((column) => {
                      const value = row[column.key];
                      return (
                        <td
                          key={column.key}
                          className="text-foreground h-11 px-3 align-middle text-[13px] tabular-nums"
                        >
                          {value ? (
                            <span
                              className={cn(ACCOUNT_CODE_BADGE_CLASS, "max-w-[160px] truncate")}
                              title={value}
                            >
                              {value}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {state.rows.length === 0 ? (
                <tr className="hover:bg-transparent">
                  <td
                    colSpan={14}
                    className="text-muted-foreground px-4 py-14 text-center text-xs whitespace-normal"
                  >
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <span className="border-border bg-muted grid size-10 place-items-center rounded-full border">
                        <SearchX className="text-muted-foreground size-5" aria-hidden="true" />
                      </span>
                      <p className="text-foreground text-sm font-semibold">
                        No product account groups found
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {state.isFiltered
                          ? "No records match the current filters. Try adjusting them."
                          : "Add a product account group using the New button above."}
                      </p>
                      {state.isFiltered ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-1"
                          onClick={state.resetFilters}
                        >
                          <RotateCcw />
                          Clear filters
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        {state.editError ? (
          <p
            className="border-border border-t px-4 py-2 text-xs font-medium text-red-600"
            role="alert"
          >
            {state.editError}
          </p>
        ) : null}
        <ItemAccountGroupPagination
          page={state.page}
          pageSize={state.pageSize}
          totalPages={state.totalPages}
          totalRows={state.totalRows}
          onPageChange={state.setPage}
          onPageSizeChange={state.changePageSize}
        />
      </div>
      <ConfirmationDialog
        open={state.pendingDeleteRow !== null}
        message={
          state.pendingDeleteRow
            ? `Delete product account group "${state.pendingDeleteRow.name}"?`
            : "Delete this product account group?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
