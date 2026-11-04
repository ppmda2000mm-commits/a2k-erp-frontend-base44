import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { InvoiceLineItem } from "@/features/credit-invoice/types/credit-invoice-create.types";

type InvoiceItemColumn = {
  key: keyof InvoiceLineItem | "actions";
  label: string;
  numeric?: boolean;
  enabled: boolean;
};

const columns: InvoiceItemColumn[] = [
  { key: "id", label: "SrNo", enabled: true },
  { key: "product", label: "Product", enabled: true },
  { key: "productDescription", label: "Product Description", enabled: true },
  { key: "lotId", label: "Lot ID", enabled: true },
  { key: "warehouse", label: "Warehouse", enabled: true },
  { key: "quantity", label: "Quantity", numeric: true, enabled: true },
  { key: "uom", label: "UOM", enabled: true },
  { key: "unitPrice", label: "Unit Price", numeric: true, enabled: true },
  // TODO(API/config): enable the conditional legacy columns when capability data is available.
  { key: "discount", label: "Discount", numeric: true, enabled: false },
  { key: "discountedUnitPrice", label: "Discounted Unit Price", numeric: true, enabled: false },
  { key: "taxAmount", label: "Tax Amount", numeric: true, enabled: false },
  { key: "withholdingTaxAmount", label: "Withholding Tax Amount", numeric: true, enabled: false },
  { key: "valueBeforeDiscount", label: "Value Before Discount", numeric: true, enabled: false },
  { key: "value", label: "Value", numeric: true, enabled: true },
  { key: "taxType", label: "Tax Type", enabled: false },
  { key: "withholdingTaxType", label: "Withholding Tax Type", enabled: false },
  { key: "total", label: "Total", numeric: true, enabled: true },
  { key: "listPrice", label: "List Price", numeric: true, enabled: true },
  { key: "actions", label: "Actions", enabled: true },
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

export function InvoiceItemsTable({ items = [] }: { items?: InvoiceLineItem[] }) {
  return (
    <div className="border-border bg-card border">
      <div className="border-border border-b px-3 py-2">
        <Button type="button" size="sm">
          <Plus />
          Add (F3)
        </Button>
      </div>
      <div className="max-w-full overflow-x-auto">
        <Table className="min-w-[1180px]">
          <TableHeader>
            <TableRow className="hover:bg-table-header">
              {visibleColumns.map((column) => (
                <TableHead key={column.key} className={column.numeric ? "text-right" : undefined}>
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
                  className="text-muted-foreground h-20 text-center"
                >
                  No invoice items added
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.id}>
                  {visibleColumns.map((column) => (
                    <TableCell
                      key={column.key}
                      className={column.numeric ? "text-right tabular-nums" : undefined}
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
