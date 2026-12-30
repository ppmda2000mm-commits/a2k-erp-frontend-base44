import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import {
  CODE_BADGE_CLASS,
  CodeNameSelect,
} from "@/purchase/supplier-maintenance/components/code-name-select";
import {
  IM_GROUP_OPTIONS,
  ROUND_OPTIONS,
} from "@/purchase/supplier-maintenance/data/discount-group-options";
import type { CodeNameOption } from "@/purchase/supplier-maintenance/data/supplier-form-options";
import type { SupplierDiscountGroupState } from "@/purchase/supplier-maintenance/hooks/use-supplier-discount-group";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b px-3 py-2.5 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase";

type SortDirection = "asc" | "desc";

function getOptionName(options: readonly CodeNameOption[], code: string) {
  return options.find((option) => option.code === code)?.name ?? code;
}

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

function InlineTextInput({
  label,
  placeholder,
  value,
  onChange,
  onCommit,
  disabled,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  disabled: boolean;
}) {
  return (
    <Input
      type="text"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onCommit();
        }
      }}
      aria-label={label}
      placeholder={placeholder}
      disabled={disabled}
      className="h-8 px-2 text-right tabular-nums"
    />
  );
}

type SupplierDiscountGroupTableProps = {
  state: SupplierDiscountGroupState;
};

/** Discount group table with sortable IM Group header, empty state and inline entry row. */
export function SupplierDiscountGroupTable({ state }: SupplierDiscountGroupTableProps) {
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const sortedRows = [...state.rows].sort((first, second) => {
    const comparison = getOptionName(IM_GROUP_OPTIONS, first.imGroupCode).localeCompare(
      getOptionName(IM_GROUP_OPTIONS, second.imGroupCode),
    );
    return sortDirection === "asc" ? comparison : -comparison;
  });

  return (
    <div className="border-border mt-3 overflow-x-auto rounded-[6px] border">
      <table className="w-full min-w-[1040px] border-collapse text-sm">
        <thead>
          <tr>
            <th
              className={cn(TABLE_HEAD_CLASS, "min-w-[220px] p-0")}
              aria-sort={sortDirection === "asc" ? "ascending" : "descending"}
            >
              <button
                type="button"
                onClick={() =>
                  setSortDirection((current) => (current === "asc" ? "desc" : "asc"))
                }
                className="theme-3-focus hover:text-foreground flex w-full items-center gap-1 rounded-[3px] px-3 py-2.5 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase"
                title={`Sort IM Group ${sortDirection === "asc" ? "descending" : "ascending"}`}
              >
                IM Group
                <SortIndicator direction={sortDirection} />
              </button>
            </th>
            <StaticSortHead label="Level 1" className="min-w-[120px] text-right" />
            <StaticSortHead label="Level 2" className="min-w-[130px] text-right" />
            <StaticSortHead label="Level 3" className="min-w-[130px] text-right" />
            <StaticSortHead label="Exchange Rate" className="min-w-[150px] text-right" />
            <StaticSortHead label="Round" className="min-w-[220px]" />
            <th className={cn(TABLE_HEAD_CLASS, "w-[72px] min-w-[72px] text-center")}>Action</th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {sortedRows.map((row) => {
            const imGroupName = getOptionName(IM_GROUP_OPTIONS, row.imGroupCode);
            const roundName = row.roundCode ? getOptionName(ROUND_OPTIONS, row.roundCode) : "";
            return (
              <tr key={row.id} className="hover:bg-table-row-hover transition-colors">
                <td className="px-3 py-2 align-middle">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={CODE_BADGE_CLASS}>{row.imGroupCode}</span>
                    <span className="text-foreground truncate text-[13px] font-medium">
                      {imGroupName}
                    </span>
                  </span>
                </td>
                <td className="text-foreground px-3 py-2 text-right align-middle text-[13px] tabular-nums">
                  {row.level1 || "—"}
                </td>
                <td className="text-foreground px-3 py-2 text-right align-middle text-[13px] tabular-nums">
                  {row.level2 || "—"}
                </td>
                <td className="text-foreground px-3 py-2 text-right align-middle text-[13px] tabular-nums">
                  {row.level3 || "—"}
                </td>
                <td className="text-foreground px-3 py-2 text-right align-middle text-[13px] tabular-nums">
                  {row.exchangeRate || "—"}
                </td>
                <td className="px-3 py-2 align-middle">
                  {row.roundCode ? (
                    <span className="flex min-w-0 items-center gap-2">
                      <span className={CODE_BADGE_CLASS}>{row.roundCode}</span>
                      <span className="text-foreground truncate text-[13px] font-medium">
                        {roundName}
                      </span>
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-[13px]">—</span>
                  )}
                </td>
                <td className="px-3 py-2 text-center align-middle">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    disabled={!state.enabled}
                    onClick={() => state.removeRow(row.id)}
                    aria-label={`Remove ${imGroupName} discount group`}
                    title="Remove discount group"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </td>
              </tr>
            );
          })}
          {state.rows.length === 0 ? (
            <tr className="hover:bg-transparent">
              <td
                colSpan={7}
                className="text-muted-foreground px-4 py-16 text-center text-xs whitespace-normal"
              >
                No data available in table
              </td>
            </tr>
          ) : null}
        </tbody>
        <tfoot className="border-border bg-section-header/60 border-t">
          <tr className={cn(!state.enabled && "opacity-70")}>
            <td className="px-3 py-2 align-middle">
              <CodeNameSelect
                id="discount-group-entry-im-group"
                value={state.draft.imGroupCode}
                options={IM_GROUP_OPTIONS}
                valueKey="code"
                onValueChange={(value) => state.changeDraft("imGroupCode", value)}
                placeholder="Select IMGroup"
                disabled={!state.enabled}
                searchable
              />
            </td>
            <td className="px-3 py-2 align-middle">
              <InlineTextInput
                label="Level 1 discount"
                placeholder="Discount"
                value={state.draft.level1}
                onChange={(value) => state.changeDraft("level1", value)}
                onCommit={state.addRow}
                disabled={!state.enabled}
              />
            </td>
            <td className="px-3 py-2 align-middle">
              <InlineTextInput
                label="Level 2 discount"
                placeholder="Add Dist 1"
                value={state.draft.level2}
                onChange={(value) => state.changeDraft("level2", value)}
                onCommit={state.addRow}
                disabled={!state.enabled}
              />
            </td>
            <td className="px-3 py-2 align-middle">
              <InlineTextInput
                label="Level 3 discount"
                placeholder="Add Dist 2"
                value={state.draft.level3}
                onChange={(value) => state.changeDraft("level3", value)}
                onCommit={state.addRow}
                disabled={!state.enabled}
              />
            </td>
            <td className="px-3 py-2 align-middle">
              <InlineTextInput
                label="Exchange rate"
                placeholder="Exchange"
                value={state.draft.exchangeRate}
                onChange={(value) => state.changeDraft("exchangeRate", value)}
                onCommit={state.addRow}
                disabled={!state.enabled}
              />
            </td>
            <td className="px-3 py-2 align-middle">
              <CodeNameSelect
                id="discount-group-entry-round"
                value={state.draft.roundCode}
                options={ROUND_OPTIONS}
                valueKey="code"
                onValueChange={(value) => state.changeDraft("roundCode", value)}
                placeholder="Select RoundOff"
                disabled={!state.enabled}
                searchable
              />
            </td>
            <td className="px-3 py-2 text-center align-middle">
              {state.canAddRow ? (
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-7"
                  onClick={state.addRow}
                  aria-label="Add discount group row"
                  title="Add discount group row"
                >
                  <Plus className="size-3.5" />
                </Button>
              ) : null}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
