import type { HTMLAttributes, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from "react"

import { cn } from "@/components/ui/utils"

function Table({ className, ...props }: TableHTMLAttributes<HTMLTableElement>) { return <table className={cn("w-full caption-bottom text-sm", className)} {...props} /> }
function TableHeader({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) { return <thead className={cn("border-b border-border bg-table-header", className)} {...props} /> }
function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) { return <tbody className={cn("divide-y divide-border", className)} {...props} /> }
function TableRow({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) { return <tr className={cn("transition-colors hover:bg-table-row-hover", className)} {...props} /> }
function TableHead({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) { return <th className={cn("h-10 whitespace-nowrap px-3 text-left text-[11px] font-semibold tracking-wide text-muted-foreground uppercase", className)} {...props} /> }
function TableCell({ className, ...props }: TdHTMLAttributes<HTMLTableCellElement>) { return <td className={cn("h-11 whitespace-nowrap px-3 text-[13px] text-foreground", className)} {...props} /> }

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow }
