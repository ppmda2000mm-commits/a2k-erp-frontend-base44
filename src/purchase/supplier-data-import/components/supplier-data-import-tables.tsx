import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";

import { cn } from "@/components/ui/utils";
import type {
  SupplierImportSort,
  SupplierImportSortDirection,
  SupplierMappingSortKey,
  SupplierPreviewSortKey,
} from "@/purchase/supplier-data-import/types/supplier-data-import.types";

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b h-10 px-3 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase";

function SortIndicator({ direction }: { direction: SupplierImportSortDirection | null }) {
  if (direction === "asc") return <ArrowUp className="size-3.5 shrink-0" aria-hidden="true" />;
  if (direction === "desc") return <ArrowDown className="size-3.5 shrink-0" aria-hidden="true" />;
  return <ArrowUpDown className="text-muted-foreground/60 size-3.5 shrink-0" aria-hidden="true" />;
}

function SortableHead<Key extends string>({
  label,
  sortKey,
  sort,
  onSort,
}: {
  label: string;
  sortKey: Key;
  sort: SupplierImportSort<Key>;
  onSort: (key: Key) => void;
}) {
  const active = sort.key === sortKey;
  const direction = active ? sort.direction : null;

  return (
    <th
      className={cn(TABLE_HEAD_CLASS, "p-0")}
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

function EmptyTableRow({ colSpan }: { colSpan: number }) {
  return (
    <tr className="hover:bg-transparent">
      <td
        colSpan={colSpan}
        className="text-muted-foreground px-4 py-14 text-center text-sm whitespace-normal"
      >
        No data available in table
      </td>
    </tr>
  );
}

function toggleSort<Key extends string>(
  current: SupplierImportSort<Key>,
  key: Key,
): SupplierImportSort<Key> {
  return current.key === key
    ? { key, direction: current.direction === "asc" ? "desc" : "asc" }
    : { key, direction: "asc" };
}

/** Preview of the file contents; empty until the host application supplies imported rows. */
export function SupplierDataImportPreviewTable() {
  const [sort, setSort] = useState<SupplierImportSort<SupplierPreviewSortKey>>({
    key: "company",
    direction: "asc",
  });

  return (
    <div className="border-border overflow-x-auto border-b">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead className="border-border bg-table-header border-b">
          <tr>
            <SortableHead
              label="Company"
              sortKey="company"
              sort={sort}
              onSort={(key) => setSort((current) => toggleSort(current, key))}
            />
            <SortableHead
              label="Code"
              sortKey="code"
              sort={sort}
              onSort={(key) => setSort((current) => toggleSort(current, key))}
            />
            <SortableHead
              label="CName"
              sortKey="cname"
              sort={sort}
              onSort={(key) => setSort((current) => toggleSort(current, key))}
            />
            <SortableHead
              label="Type"
              sortKey="type"
              sort={sort}
              onSort={(key) => setSort((current) => toggleSort(current, key))}
            />
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          <EmptyTableRow colSpan={4} />
        </tbody>
      </table>
    </div>
  );
}

/** Field mapping result; empty until the host application returns mapped columns. */
export function SupplierDataImportMappingTable() {
  const [sort, setSort] = useState<SupplierImportSort<SupplierMappingSortKey>>({
    key: "mappedColumnName",
    direction: "asc",
  });

  return (
    <div className="border-border overflow-x-auto border-t">
      <table className="w-full min-w-[680px] border-collapse text-sm">
        <thead className="border-border bg-table-header border-b">
          <tr>
            <SortableHead
              label="Column Name"
              sortKey="columnName"
              sort={sort}
              onSort={(key) => setSort((current) => toggleSort(current, key))}
            />
            <SortableHead
              label="MappedColumnName"
              sortKey="mappedColumnName"
              sort={sort}
              onSort={(key) => setSort((current) => toggleSort(current, key))}
            />
            <th className={cn(TABLE_HEAD_CLASS, "w-[140px] min-w-[140px] text-center")}>Action</th>
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          <EmptyTableRow colSpan={3} />
        </tbody>
      </table>
    </div>
  );
}
