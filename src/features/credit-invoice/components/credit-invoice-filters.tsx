import { Filter, RotateCcw } from "lucide-react";
import { useState } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditInvoiceSectionHeading } from "@/features/credit-invoice/components/credit-invoice-section-heading";

const customers = [
  "All Customers",
  "ACECOM Technologies Pte Ltd",
  "Blue Ocean Trading",
  "Crown Pacific Services",
];

const defaultFilters = {
  type: "CR",
  customer: "",
  fromDate: "2026-08-01",
  toDate: "2026-09-02",
};

export function CreditInvoiceFilters() {
  const [type, setType] = useState(defaultFilters.type);
  const [customer, setCustomer] = useState(defaultFilters.customer);
  const [fromDate, setFromDate] = useState(defaultFilters.fromDate);
  const [toDate, setToDate] = useState(defaultFilters.toDate);

  const resetFilters = () => {
    setType(defaultFilters.type);
    setCustomer(defaultFilters.customer);
    setFromDate(defaultFilters.fromDate);
    setToDate(defaultFilters.toDate);
  };

  return (
    <section
      className="border-border bg-card shadow-panel mb-3 rounded-[6px] border"
      aria-label="Credit invoice filters"
    >
      <div className="border-border flex items-center gap-3 border-b px-4 py-2.5">
        <CreditInvoiceSectionHeading className="text-[11px] tracking-[0.08em]">
          Search criteria
        </CreditInvoiceSectionHeading>
        <span className="bg-border h-px flex-1" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-1 gap-x-3 gap-y-3 px-4 py-3 sm:grid-cols-2 lg:grid-cols-[minmax(110px,0.6fr)_minmax(200px,1.4fr)_minmax(150px,0.9fr)_minmax(150px,0.9fr)_auto] lg:items-end">
        <div>
          <FieldLabel htmlFor="invoice-type">Type</FieldLabel>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger id="invoice-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CR">CR</SelectItem>
              <SelectItem value="CN">CN</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <FieldLabel htmlFor="customer">Customer</FieldLabel>
          <Select value={customer} onValueChange={setCustomer}>
            <SelectTrigger id="customer">
              <SelectValue placeholder="Select Customer" />
            </SelectTrigger>
            <SelectContent>
              {customers.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <FieldLabel htmlFor="from-date">From date</FieldLabel>
          <Input
            id="from-date"
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="to-date">To date</FieldLabel>
          <Input
            id="to-date"
            type="date"
            value={toDate}
            onChange={(event) => setToDate(event.target.value)}
          />
        </div>
        <div className="flex items-center justify-end gap-2 sm:col-span-2 lg:col-span-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 px-3"
            onClick={resetFilters}
          >
            <RotateCcw />
            Reset
          </Button>
          <Button type="button" size="sm" className="h-9 px-4">
            <Filter />
            Filter
          </Button>
        </div>
      </div>
    </section>
  );
}
