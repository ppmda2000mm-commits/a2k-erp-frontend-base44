import { useState } from "react";

import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreditInvoiceRowActions } from "@/features/credit-invoice/components/credit-invoice-row-actions";
import type { CreditInvoice } from "@/features/credit-invoice/types/credit-invoice.types";

const invoices: CreditInvoice[] = [
  {
    id: 1,
    type: "CR",
    transactionNumber: "CR-2608-01104",
    referenceNumber: "DN-2608-00872",
    customerPO: "PO-88419",
    transactionDate: "31 Aug 2026",
    currency: "SGD",
    customer: "ACECOM Technologies Pte Ltd",
    amount: 12480.0,
    salesPerson: "Alicia Tan",
  },
  {
    id: 2,
    type: "CR",
    transactionNumber: "CR-2608-01103",
    referenceNumber: "SO-2608-01854",
    customerPO: "PO-77302",
    transactionDate: "31 Aug 2026",
    currency: "SGD",
    customer: "Blue Ocean Trading",
    amount: 3485.5,
    salesPerson: "Marcus Lim",
  },
  {
    id: 3,
    type: "CR",
    transactionNumber: "CR-2608-01102",
    referenceNumber: "DN-2608-00869",
    customerPO: "PO-2026-441",
    transactionDate: "30 Aug 2026",
    currency: "USD",
    customer: "Crown Pacific Services",
    amount: 8960.0,
    salesPerson: "Janice Goh",
  },
  {
    id: 4,
    type: "CR",
    transactionNumber: "CR-2608-01101",
    referenceNumber: "SO-2608-01841",
    customerPO: "VERBAL",
    transactionDate: "29 Aug 2026",
    currency: "SGD",
    customer: "Dynamic Office Solutions",
    amount: 1268.4,
    salesPerson: "Alicia Tan",
  },
  {
    id: 5,
    type: "CR",
    transactionNumber: "CR-2608-01100",
    referenceNumber: "DN-2608-00851",
    customerPO: "PO-660183",
    transactionDate: "28 Aug 2026",
    currency: "SGD",
    customer: "Everbright Engineering",
    amount: 21750.0,
    salesPerson: "Marcus Lim",
  },
  {
    id: 6,
    type: "CR",
    transactionNumber: "CR-2608-01099",
    referenceNumber: "SO-2608-01828",
    customerPO: "PO-90338",
    transactionDate: "28 Aug 2026",
    currency: "MYR",
    customer: "First Choice Supplies Sdn Bhd",
    amount: 6420.75,
    salesPerson: "Kelvin Ong",
  },
  {
    id: 7,
    type: "CR",
    transactionNumber: "CR-2608-01098",
    referenceNumber: "DN-2608-00847",
    customerPO: "PO-12811",
    transactionDate: "27 Aug 2026",
    currency: "SGD",
    customer: "Global Link Logistics",
    amount: 5788.2,
    salesPerson: "Janice Goh",
  },
  {
    id: 8,
    type: "CR",
    transactionNumber: "CR-2608-01097",
    referenceNumber: "SO-2608-01816",
    customerPO: "PO-7285",
    transactionDate: "27 Aug 2026",
    currency: "USD",
    customer: "Horizon Marine Pte Ltd",
    amount: 15340.0,
    salesPerson: "Kelvin Ong",
  },
  {
    id: 9,
    type: "CR",
    transactionNumber: "CR-2608-01096",
    referenceNumber: "DN-2608-00831",
    customerPO: "PO-44092",
    transactionDate: "26 Aug 2026",
    currency: "SGD",
    customer: "Integrated Retail Systems",
    amount: 2947.8,
    salesPerson: "Alicia Tan",
  },
  {
    id: 10,
    type: "CR",
    transactionNumber: "CR-2608-01095",
    referenceNumber: "SO-2608-01798",
    customerPO: "PO-018852",
    transactionDate: "25 Aug 2026",
    currency: "SGD",
    customer: "Jade Precision Industries",
    amount: 9625.0,
    salesPerson: "Marcus Lim",
  },
];

export function CreditInvoiceTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  return (
    <div className="border-border bg-card shadow-panel overflow-hidden border">
      <div className="overflow-x-auto">
        <Table className="min-w-[1180px]">
          <TableHeader>
            <TableRow className="hover:bg-table-header">
              <TableHead>Type</TableHead>
              <TableHead>Trn No</TableHead>
              <TableHead>Ref No</TableHead>
              <TableHead>Customer PO</TableHead>
              <TableHead>Trn Date</TableHead>
              <TableHead>Curr</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead>SalesPerson</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell>
                  <span className="border-primary/20 bg-primary/8 text-primary inline-flex rounded-[3px] border px-1.5 py-0.5 text-[11px] font-semibold">
                    {invoice.type}
                  </span>
                </TableCell>
                <TableCell className="text-primary font-medium">
                  {invoice.transactionNumber}
                </TableCell>
                <TableCell>{invoice.referenceNumber}</TableCell>
                <TableCell>{invoice.customerPO}</TableCell>
                <TableCell>{invoice.transactionDate}</TableCell>
                <TableCell className="text-muted-foreground text-xs font-medium">
                  {invoice.currency}
                </TableCell>
                <TableCell className="max-w-60 overflow-hidden text-ellipsis">
                  {invoice.customer}
                </TableCell>
                <TableCell className="text-foreground text-right font-medium tabular-nums">
                  {invoice.amount.toLocaleString("en-SG", { minimumFractionDigits: 2 })}
                </TableCell>
                <TableCell>{invoice.salesPerson}</TableCell>
                <TableCell>
                  <CreditInvoiceRowActions />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <DataTablePagination
        page={page}
        pageSize={pageSize}
        totalRows={1104}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
      />
    </div>
  );
}
