import { ArrowDown, ArrowUp, ArrowUpDown, Check, Pencil, Save, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import type { SupplierDepartmentsState } from "@/purchase/supplier-maintenance/hooks/use-supplier-departments";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase";

const DELETE_BUTTON_CLASS =
  "border-red-600 bg-red-600 text-white hover:border-red-700 hover:bg-red-700";

const TEXT_FIELDS = [
  { key: "department", label: "Department", className: "min-w-[170px]" },
  { key: "telephone", label: "Telephone", className: "min-w-[140px]" },
  { key: "fax", label: "Fax", className: "min-w-[130px]" },
  { key: "email", label: "Email", className: "min-w-[250px] max-w-[250px]" },
  { key: "personInCharge", label: "Person InCharge", className: "min-w-[170px]" },
  { key: "address1", label: "Address 1", className: "min-w-[170px]" },
  { key: "address2", label: "Address 2", className: "min-w-[140px]" },
  { key: "address3", label: "Address 3", className: "min-w-[140px]" },
  { key: "address4", label: "Address 4", className: "min-w-[140px]" },
] as const;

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

function StaticSortHead({ label, className }: { label: string; className?: string }) {
  return (
    <th className={cn(TABLE_HEAD_CLASS, className)}>
      <span className="inline-flex items-center gap-1">
        {label}
        <SortIndicator direction={null} />
      </span>
    </th>
  );
}

function CellValue({ value, label }: { value: string; label: string }) {
  if (value === "") {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <span className="block truncate" title={value} aria-label={`${label}: ${value}`}>
      {value}
    </span>
  );
}

function DefaultMark({ isDefault }: { isDefault: boolean }) {
  if (!isDefault) {
    return <span className="text-muted-foreground">—</span>;
  }
  return (
    <span
      className="text-primary inline-flex items-center justify-center"
      title="Default department"
      aria-label="Default department"
    >
      <Check className="size-4" aria-hidden="true" />
    </span>
  );
}

function InlineInput({
  label,
  value,
  onChange,
  onCommit,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onCommit?: () => void;
  className?: string;
}) {
  return (
    <Input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={
        onCommit
          ? (event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onCommit();
              }
            }
          : undefined
      }
      aria-label={label}
      className={cn("h-8 px-2", className)}
    />
  );
}

function DefaultCheckbox({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <input
      id={id}
      type="checkbox"
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      aria-label={label}
      className="border-input accent-primary theme-3-focus size-4 cursor-pointer rounded-[3px]"
    />
  );
}

type SupplierDepartmentTableProps = {
  state: SupplierDepartmentsState;
};

/** Department table with sortable Department column, inline row editing, delete confirm and quick-add row. */
export function SupplierDepartmentTable({ state }: SupplierDepartmentTableProps) {
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const sortedRows = state.rows
    .map((row, index) => ({ row, index }))
    .sort((first, second) => {
      const comparison = first.row.department.localeCompare(second.row.department);
      if (comparison === 0) return first.index - second.index;
      return sortDirection === "asc" ? comparison : -comparison;
    })
    .map(({ row }) => row);

  const pendingRow = state.rows.find((row) => row.id === state.pendingDeleteId) ?? null;

  return (
    <>
      <div className="border-border overflow-x-auto rounded-[6px] border">
        <table className="w-full min-w-[1760px] border-collapse text-sm">
          <thead>
            <tr>
              <th
                className={cn(TABLE_HEAD_CLASS, "min-w-[170px] p-0")}
                aria-sort={sortDirection === "asc" ? "ascending" : "descending"}
              >
                <button
                  type="button"
                  onClick={() =>
                    setSortDirection((current) => (current === "asc" ? "desc" : "asc"))
                  }
                  className="theme-3-focus hover:text-foreground flex w-full items-center gap-1 rounded-[3px] px-3 py-2.5 text-left text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase"
                  title={`Sort Department ${sortDirection === "asc" ? "descending" : "ascending"}`}
                >
                  Department
                  <SortIndicator direction={sortDirection} />
                </button>
              </th>
              {TEXT_FIELDS.slice(1).map((field) => (
                <StaticSortHead key={field.key} label={field.label} className={field.className} />
              ))}
              <StaticSortHead label="Default Department" className="min-w-[160px] text-center" />
              <th className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}>
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {sortedRows.map((row) => {
              const isEditing = state.editingId === row.id;

              if (isEditing) {
                return (
                  <tr key={row.id} className="bg-muted/30">
                    {TEXT_FIELDS.map((field) => (
                      <td key={field.key} className={cn("px-3 py-2 align-middle", field.className)}>
                        <InlineInput
                          label={`Edit ${field.label}`}
                          value={state.editDraft[field.key]}
                          onChange={(value) => state.changeEdit(field.key, value)}
                          onCommit={state.saveEdit}
                        />
                      </td>
                    ))}
                    <td className="px-3 py-2 text-center align-middle">
                      <DefaultCheckbox
                        id={`department-edit-default-${row.id}`}
                        label="Edit Default Department"
                        checked={state.editDraft.isDefault}
                        onChange={(checked) => state.changeEdit("isDefault", checked)}
                      />
                    </td>
                    <td className="px-3 py-2 align-middle">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          type="button"
                          size="sm"
                          onClick={state.saveEdit}
                          aria-label={`Save ${row.department}`}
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
                          aria-label={`Cancel editing ${row.department}`}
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
                  {TEXT_FIELDS.map((field) => (
                    <td
                      key={field.key}
                      className={cn(
                        "text-foreground px-3 py-2 align-middle text-[13px]",
                        field.className,
                      )}
                    >
                      <CellValue value={row[field.key]} label={field.label} />
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center align-middle">
                    <DefaultMark isDefault={row.isDefault} />
                  </td>
                  <td className="px-3 py-2 align-middle">
                    <div className="flex items-center justify-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        className="size-7"
                        onClick={() => state.startEdit(row)}
                        aria-label={`Edit ${row.department}`}
                        title="Edit"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        className={cn("size-7", DELETE_BUTTON_CLASS)}
                        onClick={() => state.requestDelete(row.id)}
                        aria-label={`Delete ${row.department}`}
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
                  colSpan={11}
                  className="text-muted-foreground px-4 py-16 text-center text-xs whitespace-normal"
                >
                  No data available in table
                </td>
              </tr>
            ) : null}
          </tbody>
          <tfoot className="border-border bg-section-header/60 border-t">
            <tr>
              {TEXT_FIELDS.map((field) => (
                <td key={field.key} className={cn("px-3 py-2 align-middle", field.className)}>
                  <InlineInput
                    label={`New ${field.label}`}
                    value={state.draft[field.key]}
                    onChange={(value) => state.changeDraft(field.key, value)}
                    onCommit={state.addDepartment}
                  />
                </td>
              ))}
              <td className="px-3 py-2 text-center align-middle">
                <DefaultCheckbox
                  id="department-add-default"
                  label="New Default Department"
                  checked={state.draft.isDefault}
                  onChange={(checked) => state.changeDraft("isDefault", checked)}
                />
              </td>
              <td className="px-3 py-2 text-center align-middle">
                <Button
                  type="button"
                  size="icon"
                  className="size-7"
                  onClick={state.addDepartment}
                  aria-label="Save new department"
                  title="Save department"
                >
                  <Save className="size-3.5" />
                  Save
                </Button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      {state.draftError || state.editError ? (
        <p className="mt-2 text-xs font-medium text-red-600" role="alert">
          {state.draftError ?? state.editError}
        </p>
      ) : null}
      <ConfirmationDialog
        open={pendingRow !== null}
        message={
          pendingRow
            ? `Delete department "${pendingRow.department}"?`
            : "Delete this department?"
        }
        onCancel={state.cancelDelete}
        onConfirm={state.confirmDelete}
      />
    </>
  );
}
