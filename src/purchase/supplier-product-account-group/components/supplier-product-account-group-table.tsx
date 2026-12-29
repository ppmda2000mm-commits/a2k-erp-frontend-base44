import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Save, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { cn } from "@/components/ui/utils";
import { CodeSelect } from "@/purchase/supplier-product-account-group/components/code-select";
import { SupplierProductAccountGroupPagination } from "@/purchase/supplier-product-account-group/components/supplier-product-account-group-pagination";
import {
  ACCOUNT_CODE_OPTIONS,
  PRODUCT_GROUP_OPTIONS,
  SUPPLIER_GROUP_OPTIONS,
} from "@/purchase/supplier-product-account-group/data/supplier-product-account-group-mock-data";
import type { SupplierProductAccountGroupState } from "@/purchase/supplier-product-account-group/hooks/use-supplier-product-account-group";
import type {
  SupplierProductAccountGroupDraft,
  SupplierProductAccountGroupSort,
  SupplierProductAccountGroupSortKey,
} from "@/purchase/supplier-product-account-group/types/supplier-product-account-group.types";
import { CODE_BADGE_CLASS } from "@/purchase/supplier-maintenance/components/code-name-select";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase";

const DELETE_BUTTON_CLASS =
  "border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700";

type SortDirection = "asc" | "desc";

type ColumnConfig = {
  key: SupplierProductAccountGroupSortKey;
  label: string;
  options: readonly string[];
  placeholder: string;
  className?: string;
};

const COLUMNS: ColumnConfig[] = [
  {
    key: "suppGroup",
    label: "Supp Group",
    options: SUPPLIER_GROUP_OPTIONS,
    placeholder: "Select Supp Group",
    className: "min-w-[150px]",
  },
  {
    key: "productGroup",
    label: "Product Group",
    options: PRODUCT_GROUP_OPTIONS,
    placeholder: "Select Product Group",
    className: "min-w-[170px]",
  },
  {
    key: "purchAccount",
    label: "Purch Account",
    options: ACCOUNT_CODE_OPTIONS,
    placeholder: "Select Purch Account",
    className: "min-w-[180px]",
  },
  {
    key: "purchReturnAccount",
    label: "Purch Return Account",
    options: ACCOUNT_CODE_OPTIONS,
    placeholder: "Select Purch Return Account",
    className: "min-w-[200px]",
  },
];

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
  sortKey: SupplierProductAccountGroupSortKey;
  sort: SupplierProductAccountGroupSort;
  onSort: (key: SupplierProductAccountGroupSortKey) => void;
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

/** Supplier/Product Account Group table with sorting, inline edit, delete and quick-add. */
export function SupplierProductAccountGroupTable({
  state,
}: {
  state: SupplierProductAccountGroupState;
}) {
  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead className="border-border bg-table-header border-b">
              <tr>
                <th
                  className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}
                >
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
                            aria-label={`Save changes to ${row.suppGroup}`}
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
                            aria-label={`Cancel editing ${row.suppGroup}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                      {COLUMNS.map((column) => (
                        <td key={column.key} className="h-11 px-3 align-middle">
                          <CodeSelect
                            value={state.editDraft[column.key]}
                            options={column.options}
                            onValueChange={(value) =>
                              state.changeEdit(
                                column.key as keyof SupplierProductAccountGroupDraft,
                                value,
                              )
                            }
                            placeholder={column.placeholder}
                            ariaLabel={`Edit ${column.label}`}
                            triggerClassName="h-8"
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
                          aria-label={`Edit ${row.suppGroup} ${row.productGroup}`}
                          title="Edit"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          className={cn("size-7", DELETE_BUTTON_CLASS)}
                          onClick={() => state.requestDelete(row.id)}
                          aria-label={`Delete ${row.suppGroup} ${row.productGroup}`}
                          title="Delete"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[160px] truncate" title={row.suppGroup}>
                        {row.suppGroup}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span className={cn(CODE_BADGE_CLASS, "max-w-[160px] truncate")} title={row.productGroup}>
                        {row.productGroup}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px] tabular-nums">
                      <span className={cn(CODE_BADGE_CLASS, "max-w-[160px] truncate")} title={row.purchAccount}>
                        {row.purchAccount}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px] tabular-nums">
                      <span
                        className={cn(CODE_BADGE_CLASS, "max-w-[180px] truncate")}
                        title={row.purchReturnAccount}
                      >
                        {row.purchReturnAccount}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {state.rows.length === 0 ? (
                <tr className="hover:bg-transparent">
                  <td
                    colSpan={5}
                    className="text-muted-foreground px-4 py-10 text-center text-xs whitespace-normal"
                  >
                    No supplier/product account groups. Add a combination using the row below.
                  </td>
                </tr>
              ) : null}
            </tbody>
            <tfoot className="border-border bg-section-header/60 border-t">
              <tr>
                <td className="px-3 py-2 align-middle">
                  <div className="flex items-center justify-center">
                    <Button
                      type="button"
                      size="icon"
                      className="size-7"
                      onClick={state.addRow}
                      aria-label="Save new supplier/product account group"
                      title="Save"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                  </div>
                </td>
                {COLUMNS.map((column) => (
                  <td key={column.key} className="px-3 py-2 align-middle">
                    <CodeSelect
                      value={state.draft[column.key]}
                      options={column.options}
                      onValueChange={(value) =>
                        state.changeDraft(
                          column.key as keyof SupplierProductAccountGroupDraft,
                          value,
                        )
                      }
                      placeholder={column.placeholder}
                      ariaLabel={`New ${column.label}`}
                    />
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
        {state.draftError || state.editError ? (
          <p
            className="border-border border-t px-4 py-2 text-xs font-medium text-red-600"
            role="alert"
          >
            {state.draftError ?? state.editError}
          </p>
        ) : null}
        <SupplierProductAccountGroupPagination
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
            ? `Delete supplier/product account group "${state.pendingDeleteRow.suppGroup} / ${state.pendingDeleteRow.productGroup}"?`
            : "Delete this supplier/product account group?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
