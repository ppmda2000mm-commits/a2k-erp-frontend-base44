import { Pencil, RotateCcw, Save, SearchX, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/components/ui/utils";
import { TablePagination } from "@/components/data-table/table-pagination";
import { InlineInput, SortableHead, TABLE_HEAD_CLASS, TABLE_SCROLL_CLASS } from "@/components/data-table/table-primitives";
import type { ItemAccountGroupState } from "@/purchase/item-account-group/hooks/use-item-account-group";
import type { ItemAccountGroupDraft, ItemAccountGroupSortKey, ItemAccountGroupType } from "@/purchase/item-account-group/types/item-account-group.types";
import { ACCOUNT_CODE_BADGE_CLASS } from "@/purchase/supplier-account-group/components/account-select";

const TYPE_OPTIONS: ItemAccountGroupType[] = ["Stock", "Service"];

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

/** Product Account Group table with sorting, inline edit, delete and quick-add. */
export function ItemAccountGroupTable({ state }: { state: ItemAccountGroupState }) {
  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className={TABLE_SCROLL_CLASS}>
          <table className="w-full min-w-[1880px] border-collapse text-sm">
            <thead className="border-border bg-table-header border-b">
              <tr>
                <th className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}>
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
                            size="sm"
                            onClick={state.saveEdit}
                            aria-label={`Save changes to ${row.name || "new product account group"}`}
                            title="Save"
                          >
                            <Save className="size-3.5" />
                            Save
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
                          variant="destructive"
                          className="size-7"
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
            className="border-border border-t px-4 py-2 text-xs font-medium text-danger"
            role="alert"
          >
            {state.editError}
          </p>
        ) : null}
        <TablePagination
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
