import { Filter, Search } from "lucide-react";
import { useState } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { InvoiceSearchBy } from "@/features/credit-invoice/types/credit-invoice.types";

const customers = [
  "All Customers",
  "ACECOM Technologies Pte Ltd",
  "Blue Ocean Trading",
  "Crown Pacific Services",
];

export function CreditInvoiceFilters() {
  const [type, setType] = useState("CR");
  const [customer, setCustomer] = useState("");
  const [searchBy, setSearchBy] = useState<InvoiceSearchBy>("number");

  return (
    <section
      className="border-border bg-card shadow-panel mb-3 border"
      aria-label="Credit invoice filters"
    >
      <div className="border-border border-b px-4 py-2.5">
        <h2 className="text-foreground text-xs font-semibold tracking-wide uppercase">
          Search criteria
        </h2>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 px-4 py-3 sm:grid-cols-2 lg:grid-cols-12 xl:grid-cols-[repeat(14,minmax(0,1fr))]">
        <div className="lg:col-span-2 xl:col-span-1">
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
        <div className="lg:col-span-4 xl:col-span-2">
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
        <div className="lg:col-span-6 xl:col-span-3">
          <FieldLabel htmlFor="invoice-search">Search</FieldLabel>
          <div className="relative">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <Input id="invoice-search" className="pl-9" placeholder="Enter search text" />
          </div>
        </div>
        <div className="min-w-0 lg:col-span-4 xl:col-span-3">
          <FieldLabel>Search by</FieldLabel>
          <RadioGroup
            className="h-9 flex-nowrap gap-x-4 gap-y-0"
            value={searchBy}
            onValueChange={(value) => setSearchBy(value as InvoiceSearchBy)}
            aria-label="Search by"
          >
            {(["number", "reference", "date"] as const).map((option) => (
              <label
                key={option}
                className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap"
              >
                <RadioGroupItem value={option} />
                <span className="capitalize">{option}</span>
              </label>
            ))}
          </RadioGroup>
        </div>
        <div className="lg:col-span-3 xl:col-span-2">
          <FieldLabel htmlFor="from-date">From date</FieldLabel>
          <Input id="from-date" type="date" defaultValue="2026-08-01" />
        </div>
        <div className="lg:col-span-3 xl:col-span-2">
          <FieldLabel htmlFor="to-date">To date</FieldLabel>
          <Input id="to-date" type="date" defaultValue="2026-09-02" />
        </div>
        <div className="flex items-end justify-end sm:col-start-2 lg:col-span-2 lg:col-start-auto xl:col-span-1">
          <Button variant="outline" size="sm" className="h-9">
            <Filter />
            Filter
          </Button>
        </div>
      </div>
    </section>
  );
}
