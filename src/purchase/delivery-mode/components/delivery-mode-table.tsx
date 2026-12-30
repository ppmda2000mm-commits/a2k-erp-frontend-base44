import { Pencil, RotateCcw, Save, SearchX, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { cn } from "@/components/ui/utils";
import { TablePagination } from "@/components/data-table/table-pagination";
import { InlineInput, SortableHead, TABLE_HEAD_CLASS, TABLE_SCROLL_CLASS } from "@/components/data-table/table-primitives";
import type { DeliveryModeState } from "@/purchase/delivery-mode/hooks/use-delivery-mode";

/** Delivery Mode table with sorting, inline edit, delete and quick-add. */
export function DeliveryModeTable({ state }: { state: DeliveryModeState }) {
  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className={TABLE_SCROLL_CLASS}>
          <table className="w-full min-w-[620px] border-collapse text-sm">
            <thead className="border-border bg-table-header sticky top-0 z-10 border-b">
              <tr>
                <th className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}>
                  Action
                </th>
                <SortableHead
                  label="Mode"
                  sortKey="mode"
                  sort={state.sort}
                  onSort={state.toggleSort}
                  className="w-[200px] min-w-[140px]"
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
                      <td className="h-11 px-3 align-middle">
                        <div className="flex items-center justify-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            onClick={state.saveEdit}
                            aria-label={`Save changes to ${row.mode}`}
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
                            aria-label={`Cancel editing ${row.mode}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Mode"
                          value={state.editDraft.mode}
                          onChange={(value) => state.changeEdit("mode", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[120px]"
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
                          aria-label={`Edit ${row.mode}`}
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
                          aria-label={`Delete ${row.mode}`}
                          title="Delete"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[180px] truncate" title={row.mode}>
                        {row.mode}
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
                        No delivery modes found
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {state.isFiltered
                          ? "No modes match your filter. Try a different mode."
                          : "Add a delivery mode using the row below."}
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
                      aria-label="Save new delivery mode"
                      title="Save"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                  </div>
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Mode"
                    placeholder="Mode"
                    value={state.draft.mode}
                    onChange={(value) => state.changeDraft("mode", value)}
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
                    className="min-w-[280px]"
                  />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        {state.draftError || state.editError ? (
          <p
            className="border-border border-t px-4 py-2 text-xs font-medium text-danger"
            role="alert"
          >
            {state.draftError ?? state.editError}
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
            ? `Delete delivery mode "${state.pendingDeleteRow.mode} - ${state.pendingDeleteRow.description}"?`
            : "Delete this delivery mode?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
