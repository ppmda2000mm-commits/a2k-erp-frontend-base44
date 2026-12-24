import { PackageOpen, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/components/ui/utils";
import type { InvoiceLineItem } from "@/features/credit-invoice/types/credit-invoice-create.types";

type InvoiceItemColumn = {
  key: keyof InvoiceLineItem | "actions";
  label: string;
  numeric?: boolean;
  width: number;
  enabled: boolean;
};

const columns: InvoiceItemColumn[] = [
  { key: "id", label: "SrNo", width: 64, enabled: true },
  { key: "product", label: "Product", width: 150, enabled: true },
  { key: "productDescription", label: "Product Description", width: 210, enabled: true },
  { key: "lotId", label: "Lot ID", width: 100, enabled: true },
  { key: "warehouse", label: "Warehouse", width: 120, enabled: true },
  { key: "quantity", label: "Quantity", numeric: true, width: 92, enabled: true },
  { key: "uom", label: "UOM", width: 64, enabled: true },
  { key: "unitPrice", label: "Unit Price", numeric: true, width: 100, enabled: true },
  // TODO(API/config): enable the conditional legacy columns when capability data is available.
  { key: "discount", label: "Discount", numeric: true, width: 100, enabled: false },
  {
    key: "discountedUnitPrice",
    label: "Discounted Unit Price",
    numeric: true,
    width: 120,
    enabled: false,
  },
  { key: "taxAmount", label: "Tax Amount", numeric: true, width: 100, enabled: false },
  {
    key: "withholdingTaxAmount",
    label: "Withholding Tax Amount",
    numeric: true,
    width: 120,
    enabled: false,
  },
  {
    key: "valueBeforeDiscount",
    label: "Value Before Discount",
    numeric: true,
    width: 120,
    enabled: false,
  },
  { key: "value", label: "Value", numeric: true, width: 110, enabled: true },
  { key: "taxType", label: "Tax Type", width: 100, enabled: false },
  { key: "withholdingTaxType", label: "Withholding Tax Type", width: 120, enabled: false },
  { key: "total", label: "Total", numeric: true, width: 110, enabled: true },
  { key: "listPrice", label: "List Price", numeric: true, width: 100, enabled: true },
  { key: "actions", label: "Actions", width: 80, enabled: true },
];

const visibleColumns = columns.filter((column) => column.enabled);

function formatCell(item: InvoiceLineItem, column: InvoiceItemColumn): string {
  if (column.key === "actions") {
    return "—";
  }

  const value = item[column.key];
  if (column.numeric && typeof value === "number") {
    return value.toLocaleString("en-SG", { minimumFractionDigits: 2 });
  }

  return String(value ?? "");
}

type InvoiceItemsTableProps = {
  items?: InvoiceLineItem[];
};

export function InvoiceItemsTable({ items = [] }: InvoiceItemsTableProps) {
  return (
    <div className="bg-card">
      <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" size="sm">
            <Plus />
            Add (F3)
          </Button>
          <span className="text-muted-foreground hidden text-xs sm:inline">
            Add a product line, or import lines with Load Excel.
          </span>
        </div>
        <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.08em] uppercase tabular-nums">
          {items.length} {items.length === 1 ? "line" : "lines"}
        </span>
      </div>
      <div className="max-w-full overflow-x-auto">
        <Table className="min-w-[1080px] [&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
          <TableHeader>
            <TableRow className="hover:bg-table-header">
              {visibleColumns.map((column) => (
                <TableHead
                  key={column.key}
                  className={column.numeric || column.key === "actions" ? "text-right" : undefined}
                  initialColumnWidth={column.width}
                  minColumnWidth={column.numeric ? 72 : 80}
                >
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow className="hover:bg-card">
                <TableCell
                  colSpan={visibleColumns.length}
                  className="h-32 text-center whitespace-normal"
                >
                  <div className="flex flex-col items-center gap-1.5">
                    <PackageOpen className="text-muted-foreground/60 size-6" aria-hidden="true" />
                    <p className="text-foreground text-[13px] font-semibold">
                      No invoice items added
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Press F3 to add the first line.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id}>
                  {visibleColumns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={cn(
                        "h-12",
                        column.numeric && "text-right font-medium tabular-nums",
                        column.key === "id" && "text-muted-foreground tabular-nums",
                        column.key === "actions" && "text-muted-foreground text-right",
                      )}
                    >
                      {formatCell(item, column)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
