import { useState } from "react";

import { cn } from "@/components/ui/utils";
import { toggleTableSort } from "@/utils/table";
import { SortableHead, TABLE_HEAD_CLASS } from "@/components/data-table/table-primitives";
import type { SupplierImportSort, SupplierMappingSortKey, SupplierPreviewSortKey } from "@/purchase/supplier-data-import/types/supplier-data-import.types";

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
              onSort={(key) => setSort((current) => toggleTableSort(current, key))}
            />
            <SortableHead
              label="Code"
              sortKey="code"
              sort={sort}
              onSort={(key) => setSort((current) => toggleTableSort(current, key))}
            />
            <SortableHead
              label="CName"
              sortKey="cname"
              sort={sort}
              onSort={(key) => setSort((current) => toggleTableSort(current, key))}
            />
            <SortableHead
              label="Type"
              sortKey="type"
              sort={sort}
              onSort={(key) => setSort((current) => toggleTableSort(current, key))}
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
              onSort={(key) => setSort((current) => toggleTableSort(current, key))}
            />
            <SortableHead
              label="MappedColumnName"
              sortKey="mappedColumnName"
              sort={sort}
              onSort={(key) => setSort((current) => toggleTableSort(current, key))}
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
