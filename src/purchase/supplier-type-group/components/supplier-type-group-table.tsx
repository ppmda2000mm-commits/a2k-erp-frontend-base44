import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Save, SearchX, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import { SupplierTypeGroupPagination } from "@/purchase/supplier-type-group/components/supplier-type-group-pagination";
import type { SupplierTypeGroupState } from "@/purchase/supplier-type-group/hooks/use-supplier-type-group";
import type {
  SupplierTypeGroupSort,
  SupplierTypeGroupSortKey,
} from "@/purchase/supplier-type-group/types/supplier-type-group.types";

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
  sortKey: SupplierTypeGroupSortKey;
  sort: SupplierTypeGroupSort;
  onSort: (key: SupplierTypeGroupSortKey) => void;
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

/** Supplier Type Group table with sorting, inline edit, delete and quick-add. */
export function SupplierTypeGroupTable({ state }: { state: SupplierTypeGroupState }) {
  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead className="border-border bg-table-header border-b">
              <tr>
                <SortableHead
                  label="Group"
                  sortKey="group"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="w-[140px] min-w-[120px]"
                />
                <SortableHead
                  label="Description"
                  sortKey="description"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="min-w-[240px]"
                />
                <th className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}>
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-border divide-y">
              {state.rows.map((row) => {
                if (row.id === state.editingId) {
                  return (
                    <tr key={row.id} className="bg-muted/30">
                      <td className="px-3 py-2 align-middle">
                        <InlineInput
                          label="Edit Group"
                          value={state.editDraft.group}
                          onChange={(value) => state.changeEdit("group", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[100px]"
                        />
                      </td>
                      <td className="px-3 py-2 align-middle">
                        <InlineInput
                          label="Edit Description"
                          value={state.editDraft.description}
                          onChange={(value) => state.changeEdit("description", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[220px]"
                        />
                      </td>
                      <td className="px-3 py-2 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            onClick={state.saveEdit}
                            aria-label={`Save ${row.group}`}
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
                            aria-label={`Cancel editing ${row.group}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={row.id} className="hover:bg-table-row-hover transition-colors">
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[160px] truncate" title={row.group}>
                        {row.group}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span className="block max-w-[520px] truncate" title={row.description}>
                        {row.description}
                      </span>
                    </td>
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
                        No supplier type groups found
                      </p>
                      <p className="text-muted-foreground text-xs">
                        Add a supplier type group using the row below.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : null}
            </tbody>
            <tfoot className="border-border bg-section-header/60 border-t">
              <tr>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Group"
                    placeholder="Code/"
                    value={state.draft.group}
                    onChange={(value) => state.changeDraft("group", value)}
                    onCommit={state.addRow}
                    className="min-w-[100px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Description"
                    placeholder="Description/"
                    value={state.draft.description}
                    onChange={(value) => state.changeDraft("description", value)}
                    onCommit={state.addRow}
                    className="min-w-[220px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <div className="flex items-center justify-center">
                    <Button
                      type="button"
                      size="icon"
                      className="size-7"
                      onClick={state.addRow}
                      aria-label="Save new supplier type group"
                      title="Save"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                  </div>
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
        <SupplierTypeGroupPagination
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
            ? `Delete supplier type group "${state.pendingDeleteRow.group}"?`
            : "Delete this supplier type group?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
      <ConfirmationDialog
        open={state.pendingCancelEdit}
        message={
          state.editingRow
            ? `Discard changes to supplier type group "${state.editingRow.group}"?`
            : "Discard changes to this supplier type group?"
        }
        onCancel={state.dismissCancelEdit}
        onConfirm={state.discardEdit}
      />
    </>
  );
}
