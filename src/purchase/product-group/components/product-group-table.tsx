import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Pencil,
  RotateCcw,
  Save,
  SearchX,
  Upload,
  X,
} from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import { ProductGroupHorizontalScroll } from "@/purchase/product-group/components/product-group-horizontal-scroll";
import { ProductGroupPagination } from "@/purchase/product-group/components/product-group-pagination";
import type { ProductGroupState } from "@/purchase/product-group/hooks/use-product-group";
import type {
  ProductGroupSort,
  ProductGroupSortKey,
} from "@/purchase/product-group/types/product-group.types";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase";

const DELETE_BUTTON_CLASS =
  "border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700";

const SCROLL_CONTAINER_CLASS =
  "max-h-[560px] overflow-auto [scrollbar-color:#64748b_#e6edf4] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-0 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-500/80 [&::-webkit-scrollbar-track]:bg-slate-200";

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
  sortKey: ProductGroupSortKey;
  sort: ProductGroupSort;
  onSort: (key: ProductGroupSortKey) => void;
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

/** Product Group table with sorting, inline edit, delete, quick-add and horizontal scroll. */
export function ProductGroupTable({ state }: { state: ProductGroupState }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <div className="border-primary bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div ref={scrollContainerRef} className={SCROLL_CONTAINER_CLASS}>
          <table className="w-full min-w-[920px] border-collapse text-sm">
            <thead className="border-border bg-table-header sticky top-0 z-10 border-b">
              <tr>
                <th className={cn(TABLE_HEAD_CLASS, "w-[110px] min-w-[110px] text-center")}>
                  Action
                </th>
                <SortableHead
                  label="Group"
                  sortKey="group"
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
                <SortableHead
                  label="Product Manager"
                  sortKey="productManager"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="min-w-[170px]"
                />
                <SortableHead
                  label="Picture Location"
                  sortKey="pictureLocation"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="min-w-[190px]"
                />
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
                            aria-label={`Save changes to ${row.group}`}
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
                            aria-label={`Cancel editing ${row.group}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Group"
                          value={state.editDraft.group}
                          onChange={(value) => state.changeEdit("group", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[130px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Description"
                          value={state.editDraft.description}
                          onChange={(value) => state.changeEdit("description", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[240px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Product Manager"
                          value={state.editDraft.productManager}
                          onChange={(value) => state.changeEdit("productManager", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[140px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Picture Location"
                          value={state.editDraft.pictureLocation}
                          onChange={(value) => state.changeEdit("pictureLocation", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[150px]"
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
                          aria-label={`Edit ${row.group}`}
                          title="Edit"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          className={cn("size-7", DELETE_BUTTON_CLASS)}
                          onClick={() => state.requestDelete(row.id)}
                          aria-label={`Delete ${row.group}`}
                          title="Delete"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[180px] truncate" title={row.group}>
                        {row.group}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span className="block max-w-[520px] truncate" title={row.description}>
                        {row.description}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span
                        className="block max-w-[200px] truncate"
                        title={row.productManager || undefined}
                      >
                        {row.productManager}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span
                        className="block max-w-[200px] truncate"
                        title={row.pictureLocation || undefined}
                      >
                        {row.pictureLocation}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {state.rows.length === 0 ? (
                <tr className="hover:bg-transparent">
                  <td
                    colSpan={5}
                    className="text-muted-foreground px-4 py-14 text-center text-xs whitespace-normal"
                  >
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <span className="border-border bg-muted grid size-10 place-items-center rounded-full border">
                        <SearchX className="text-muted-foreground size-5" aria-hidden="true" />
                      </span>
                      <p className="text-foreground text-sm font-semibold">
                        No product groups found
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {state.isFiltered
                          ? "No groups match your filter. Try a different group."
                          : "Add a product group using the row below."}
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
                      className="h-8 px-2.5"
                      onClick={state.addRow}
                      aria-label="Save new product group"
                      title="Save"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                  </div>
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Group"
                    placeholder="Group"
                    value={state.draft.group}
                    onChange={(value) => state.changeDraft("group", value)}
                    onCommit={state.addRow}
                    className="min-w-[130px]"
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
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Product Manager"
                    placeholder="Product Manager"
                    value={state.draft.productManager}
                    onChange={(value) => state.changeDraft("productManager", value)}
                    onCommit={state.addRow}
                    className="min-w-[140px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <div className="border-input bg-muted/60 flex h-8 min-w-[190px] items-stretch overflow-hidden rounded-[4px] border shadow-sm">
                    <span className="text-muted-foreground flex flex-1 items-center px-2 text-xs">
                      Chose Image
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled
                      className="border-input bg-muted/80 text-muted-foreground h-full w-8 shrink-0 rounded-none border-0 border-l"
                      aria-label="Upload image (disabled)"
                      title="Image upload is not available"
                    >
                      <Upload className="size-3.5" />
                    </Button>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <ProductGroupHorizontalScroll scrollContainerRef={scrollContainerRef} />
        {state.draftError || state.editError ? (
          <p
            className="border-border border-t px-4 py-2 text-xs font-medium text-red-600"
            role="alert"
          >
            {state.draftError ?? state.editError}
          </p>
        ) : null}
        <p className="text-muted-foreground border-border bg-card border-t px-3 py-2 text-[11px]">
          Changes are local to this screen. Records after the eight original entries are
          illustrative demo data.
        </p>
        <ProductGroupPagination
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
            ? `Delete product group "${state.pendingDeleteRow.group} - ${state.pendingDeleteRow.description}"?`
            : "Delete this product group?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
