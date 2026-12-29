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
import { cn } from "@/components/ui/utils";
import { SupplierCategoryPagination } from "@/purchase/supplier-category/components/supplier-category-pagination";
import type { SupplierCategoryState } from "@/purchase/supplier-category/hooks/use-supplier-category";
import type {
  SupplierCategorySort,
  SupplierCategorySortKey,
} from "@/purchase/supplier-category/types/supplier-category.types";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase";

const DELETE_BUTTON_CLASS =
  "border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700";

type SortDirection = "asc" | "desc";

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
  sortKey: SupplierCategorySortKey;
  sort: SupplierCategorySort;
  onSort: (key: SupplierCategorySortKey) => void;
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
  placeholder,
  value,
  onChange,
  onCommit,
  className,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  className?: string;
}) {
  return (
    <Input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        onCommit();
      }}
      aria-label={label}
      autoComplete="off"
      className={cn("h-8 px-2", className)}
    />
  );
}

/** Supplier Category table with sorting, inline edit, delete and quick-add. */
export function SupplierCategoryTable({ state }: { state: SupplierCategoryState }) {
  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead className="border-border bg-table-header border-b">
              <tr>
                <th className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}>
                  Action
                </th>
                <SortableHead
                  label="Category"
                  sortKey="category"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="w-[180px] min-w-[160px]"
                />
                <SortableHead
                  label="Description"
                  sortKey="description"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="min-w-[280px]"
                />
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {state.rows.map((row) => {
                if (row.id === state.editingId) {
                  return (
                    <tr key={row.id} className="bg-muted/30">
                      <td className="px-3 py-2 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            onClick={state.saveEdit}
                            aria-label={`Save ${row.category}`}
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
                            aria-label={`Cancel editing ${row.category}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                      <td className="px-3 py-2 align-middle">
                        <InlineInput
                          label="Edit Category"
                          value={state.editDraft.category}
                          onChange={(value) => state.changeEdit("category", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[120px]"
                        />
                      </td>
                      <td className="px-3 py-2 align-middle">
                        <InlineInput
                          label="Edit Description"
                          value={state.editDraft.description}
                          onChange={(value) => state.changeEdit("description", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[240px]"
                        />
                      </td>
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
                          aria-label={`Edit ${row.category}`}
                          title="Edit"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          className={cn("size-7", DELETE_BUTTON_CLASS)}
                          onClick={() => state.requestDelete(row.id)}
                          aria-label={`Delete ${row.category}`}
                          title="Delete"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[160px] truncate" title={row.category}>
                        {row.category}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span className="block max-w-[520px] truncate" title={row.description}>
                        {row.description}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {state.rows.length === 0 ? (
                <tr className="hover:bg-transparent">
                  <td
                    colSpan={3}
                    className="text-muted-foreground px-4 py-14 text-center text-xs whitespace-normal"
                  >
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <span className="border-border bg-muted grid size-10 place-items-center rounded-full border">
                        <SearchX className="text-muted-foreground size-5" aria-hidden="true" />
                      </span>
                      <p className="text-foreground text-sm font-semibold">
                        No supplier categories found
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {state.isFiltered
                          ? "No categories match your filter. Try a different category."
                          : "Add a supplier category using the row below."}
                      </p>
                      {state.isFiltered ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="mt-1"
                          onClick={() => state.setFilterText("")}
                        >
                          <RotateCcw />
                          Clear filter
                        </Button>
                      ) : null}
                    </div>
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
                      size="sm"
                      onClick={state.addRow}
                      aria-label="Save new supplier category"
                      title="Save"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                  </div>
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Category"
                    placeholder="Category"
                    value={state.draft.category}
                    onChange={(value) => state.changeDraft("category", value)}
                    onCommit={state.addRow}
                    className="min-w-[120px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Description"
                    placeholder="Description"
                    value={state.draft.description}
                    onChange={(value) => state.changeDraft("description", value)}
                    onCommit={state.addRow}
                    className="min-w-[240px]"
                  />
                </td>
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
        <SupplierCategoryPagination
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
            ? `Delete supplier category "${state.pendingDeleteRow.category}"?`
            : "Delete this supplier category?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
