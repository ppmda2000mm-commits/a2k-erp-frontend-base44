import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Save, X } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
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
import { CODE_BADGE_CLASS } from "@/purchase/supplier-maintenance/components/code-name-select";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";
import { UnitOfMeasurePagination } from "@/purchase/unit-of-measure/components/unit-of-measure-pagination";
import { PEPPOL_CODE_OPTIONS } from "@/purchase/unit-of-measure/data/unit-of-measure-mock-data";
import type { UnitOfMeasureState } from "@/purchase/unit-of-measure/hooks/use-unit-of-measure";
import type {
  UnitOfMeasureSort,
  UnitOfMeasureSortKey,
} from "@/purchase/unit-of-measure/types/unit-of-measure.types";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase";

const DELETE_BUTTON_CLASS =
  "border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700";

const ALT_LANG_BUTTON_CLASS =
  "border-slate-600 bg-slate-600 text-white hover:border-slate-700 hover:bg-slate-700 h-7 rounded-full px-3 text-[11px] font-semibold";

const SCROLL_CONTAINER_CLASS =
  "max-h-[520px] overflow-auto [scrollbar-color:#64748b_#e6edf4] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-500/80 [&::-webkit-scrollbar-track]:bg-slate-200";

type SortDirection = "asc" | "desc";

type ColumnConfig = {
  key: UnitOfMeasureSortKey;
  label: string;
  className?: string;
};

const COLUMNS: ColumnConfig[] = [
  { key: "code", label: "Code", className: "min-w-[130px]" },
  { key: "description", label: "Description", className: "min-w-[220px]" },
  { key: "remarks", label: "Remarks", className: "min-w-[220px]" },
  { key: "peppolCode", label: "Peppol Code", className: "min-w-[150px]" },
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
  sortKey: UnitOfMeasureSortKey;
  sort: UnitOfMeasureSort;
  onSort: (key: UnitOfMeasureSortKey) => void;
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

function PeppolCodeSelect({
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
  const options =
    value !== "" && !PEPPOL_CODE_OPTIONS.includes(value)
      ? [...PEPPOL_CODE_OPTIONS, value]
      : PEPPOL_CODE_OPTIONS;

  return (
    <Select value={value || undefined} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={cn("bg-card h-8", className)}>
        <SelectValue placeholder="Select Peppol code" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {option}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Unit Of Measure table with sorting, inline edit, delete and quick-add. */
export function UnitOfMeasureTable({ state }: { state: UnitOfMeasureState }) {
  const message = useAppMessage();

  return (
    <>
      <div className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border">
        <div className={SCROLL_CONTAINER_CLASS}>
          <table className="w-full min-w-[960px] border-collapse text-sm">
            <thead className="border-border bg-table-header sticky top-0 z-10 border-b">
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
                <th className={cn(TABLE_HEAD_CLASS, "w-[110px] min-w-[110px]")}>
                  <span className="sr-only">Alt-Lang</span>
                </th>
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
                            aria-label={`Save changes to ${row.code}`}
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
                            aria-label={`Cancel editing ${row.code}`}
                            title="Cancel"
                          >
                            <X className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Code"
                          value={state.editDraft.code}
                          onChange={(value) => state.changeEdit("code", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[100px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Description"
                          value={state.editDraft.description}
                          onChange={(value) => state.changeEdit("description", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[200px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <InlineInput
                          label="Edit Remarks"
                          value={state.editDraft.remarks}
                          onChange={(value) => state.changeEdit("remarks", value)}
                          onCommit={state.saveEdit}
                          className="min-w-[200px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle">
                        <PeppolCodeSelect
                          label="Edit Peppol Code"
                          value={state.editDraft.peppolCode}
                          onChange={(value) => state.changeEdit("peppolCode", value)}
                          className="min-w-[130px]"
                        />
                      </td>
                      <td className="h-11 px-3 align-middle" />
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
                          aria-label={`Edit ${row.code}`}
                          title="Edit"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          className={cn("size-7", DELETE_BUTTON_CLASS)}
                          onClick={() => state.requestDelete(row.id)}
                          aria-label={`Delete ${row.code}`}
                          title="Delete"
                        >
                          <X className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                    <td className="text-primary h-11 px-3 align-middle text-[13px] font-semibold">
                      <span className="block max-w-[160px] truncate" title={row.code}>
                        {row.code}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      <span className="block max-w-[420px] truncate" title={row.description}>
                        {row.description}
                      </span>
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      {row.remarks ? (
                        <span className="block max-w-[420px] truncate" title={row.remarks}>
                          {row.remarks}
                        </span>
                      ) : null}
                    </td>
                    <td className="text-foreground h-11 px-3 align-middle text-[13px]">
                      {row.peppolCode ? (
                        <span
                          className={cn(CODE_BADGE_CLASS, "max-w-[160px] truncate")}
                          title={row.peppolCode}
                        >
                          {row.peppolCode}
                        </span>
                      ) : null}
                    </td>
                    <td className="h-11 px-3 align-middle">
                      <Button
                        type="button"
                        size="sm"
                        className={ALT_LANG_BUTTON_CLASS}
                        onClick={() => message.info(hostOnlyNotice("Alt-Lang"))}
                        aria-label={`Alt-Lang for ${row.code}`}
                      >
                        Alt-Lang
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {state.rows.length === 0 ? (
                <tr className="hover:bg-transparent">
                  <td
                    colSpan={6}
                    className="text-muted-foreground px-4 py-10 text-center text-xs whitespace-normal"
                  >
                    No units of measure. Add a unit using the row below.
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
                      aria-label="Save new unit of measure"
                      title="Save"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                  </div>
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Code"
                    placeholder="Code"
                    value={state.draft.code}
                    onChange={(value) => state.changeDraft("code", value)}
                    onCommit={state.addRow}
                    className="min-w-[100px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Description"
                    placeholder="Description"
                    value={state.draft.description}
                    onChange={(value) => state.changeDraft("description", value)}
                    onCommit={state.addRow}
                    className="min-w-[200px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <InlineInput
                    label="New Remarks"
                    placeholder="Remarks"
                    value={state.draft.remarks}
                    onChange={(value) => state.changeDraft("remarks", value)}
                    onCommit={state.addRow}
                    className="min-w-[200px]"
                  />
                </td>
                <td className="px-3 py-2 align-middle">
                  <PeppolCodeSelect
                    label="New Peppol Code"
                    value={state.draft.peppolCode}
                    onChange={(value) => state.changeDraft("peppolCode", value)}
                    className="min-w-[130px]"
                  />
                </td>
                <td className="bg-slate-200/70 px-3 py-2 align-middle" />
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
        <UnitOfMeasurePagination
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
            ? `Delete unit of measure "${state.pendingDeleteRow.code} - ${state.pendingDeleteRow.description}"?`
            : "Delete this unit of measure?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
