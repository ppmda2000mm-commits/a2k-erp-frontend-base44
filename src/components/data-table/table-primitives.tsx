import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import type { SortDirection, TableSort } from "@/utils/table";

/** Header cell style used by listing tables with a fixed header height. */
export const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase";

/** Header cell style used by detail-page tables (vertical padding instead of fixed height). */
export const TABLE_HEAD_PADDED_CLASS =
  "text-table-header-text bg-table-header border-border border-b px-3 py-2.5 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase";

/** Scroll container shared by tall listing tables. */
export const TABLE_SCROLL_CLASS =
  "max-h-[520px] overflow-auto [scrollbar-color:var(--a2000-muted-text)_var(--a2000-page)] [scrollbar-width:thin] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-muted-foreground/60 [&::-webkit-scrollbar-track]:bg-muted";

export function SortIndicator({ direction }: { direction: SortDirection | null }) {
  if (direction === "asc") {
    return <ArrowUp className="size-3.5 shrink-0" aria-hidden="true" />;
  }
  if (direction === "desc") {
    return <ArrowDown className="size-3.5 shrink-0" aria-hidden="true" />;
  }
  return <ArrowUpDown className="text-muted-foreground/60 size-3.5 shrink-0" aria-hidden="true" />;
}

type SortableHeadProps<Key extends string> = {
  label: string;
  sortKey: Key;
  sort: TableSort<Key>;
  onSort: (key: Key) => void;
  className?: string;
  headClassName?: string;
  rowSpan?: number;
};

export function SortableHead<Key extends string>({
  label,
  sortKey,
  sort,
  onSort,
  className,
  headClassName = TABLE_HEAD_CLASS,
  rowSpan,
}: SortableHeadProps<Key>) {
  const active = sort.key === sortKey;
  const direction = active ? sort.direction : null;

  return (
    <th
      rowSpan={rowSpan}
      className={cn(headClassName, "p-0", className)}
      aria-sort={active ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="theme-3-focus hover:text-foreground flex h-full w-full items-center gap-1 rounded-[3px] px-3 py-2.5 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase"
        title={`Sort ${label} ${direction === "asc" ? "descending" : "ascending"}`}
      >
        {label}
        <SortIndicator direction={direction} />
      </button>
    </th>
  );
}

type StaticSortHeadProps = {
  label: string;
  className?: string;
  headClassName?: string;
};

/** Header cell showing the neutral sort icon without being interactive. */
export function StaticSortHead({
  label,
  className,
  headClassName = TABLE_HEAD_PADDED_CLASS,
}: StaticSortHeadProps) {
  return (
    <th className={cn(headClassName, className)}>
      <span className="inline-flex items-center gap-1">
        {label}
        <SortIndicator direction={null} />
      </span>
    </th>
  );
}

type InlineInputProps = {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onCommit?: () => void;
  className?: string;
};

/** Compact text input used for inline row editing and quick-add. */
export function InlineInput({
  label,
  placeholder,
  value,
  onChange,
  onCommit,
  className,
}: InlineInputProps) {
  return (
    <Input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={
        onCommit
          ? (event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              onCommit();
            }
          : undefined
      }
      aria-label={label}
      autoComplete="off"
      className={cn("h-8 px-2", className)}
    />
  );
}
