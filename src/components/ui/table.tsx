import type { HTMLAttributes, TdHTMLAttributes } from "react";

import { cn } from "@/components/ui/utils";
import {
  ResizableTable,
  ResizableTableHead,
  type ResizableTableProps,
  type ResizableTableHeadProps,
} from "./resizable-table";

function Table({ className, ...props }: ResizableTableProps) {
  return <ResizableTable className={cn("w-full caption-bottom text-sm", className)} {...props} />;
}
function TableHeader({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn("border-border bg-table-header border-b", className)} {...props} />;
}
function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn("divide-border divide-y", className)} {...props} />;
}
function TableRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn("hover:bg-table-row-hover transition-colors", className)} {...props} />;
}
function TableHead({ className, ...props }: ResizableTableHeadProps) {
  return (
    <ResizableTableHead
      className={cn(
        "text-table-header-text h-10 px-3 text-left text-[11px] font-semibold tracking-[0.06em] whitespace-nowrap uppercase",
        className,
      )}
      {...props}
    />
  );
}
function TableCell({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn("text-foreground h-11 px-3 text-[13px] whitespace-nowrap", className)}
      {...props}
    />
  );
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };
