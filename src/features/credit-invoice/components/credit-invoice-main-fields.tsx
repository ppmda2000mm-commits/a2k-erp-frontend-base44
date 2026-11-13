import { FileSpreadsheet, Plus, SlidersHorizontal } from "lucide-react";
import { useFormContext } from "react-hook-form";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import type { CreditInvoiceFormValues } from "@/features/credit-invoice/types/credit-invoice-create.types";
import {
  InvoiceInputField,
  InvoiceSelectField,
} from "@/features/credit-invoice/components/credit-invoice-form-controls";

const typeOptions = [
  { label: "CR", value: "CR" },
  { label: "CN", value: "CN" },
];
const customerOptions = [
  { label: "ACECOM Technologies Pte Ltd", value: "acecom" },
  { label: "Blue Ocean Trading", value: "blue-ocean" },
];
const salesPersonOptions = [
  { label: "Alicia Tan", value: "alicia" },
  { label: "Marcus Lim", value: "marcus" },
];
const currencyOptions = [
  { label: "Singapore Dollars", value: "SGD" },
  { label: "US Dollars", value: "USD" },
  { label: "Malaysian Ringgit", value: "MYR" },
];
const selfCollectOptions = [
  { label: "Yes", value: "yes" },
  { label: "No", value: "no" },
];
const statusOptions = [
  { label: "Open", value: "open" },
  { label: "Completed", value: "completed" },
];

export function CreditInvoiceMainFields() {
  const { register } = useFormContext<CreditInvoiceFormValues>();

  return (
    <section
      className="border-border bg-card shadow-panel mb-3 border"
      aria-labelledby="invoice-information-title"
    >
      <div className="border-border border-b px-4 py-2.5">
        <h2
          id="invoice-information-title"
          className="text-foreground text-xs font-semibold tracking-wide uppercase"
        >
          Invoice information
        </h2>
      </div>
      <div className="grid gap-5 px-4 py-3 lg:grid-cols-3">
        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <InvoiceSelectField
            name="header.type"
            label="Type"
            options={typeOptions}
            placeholder="Select type"
          />
          <InvoiceSelectField
            name="header.customer"
            label="Customer"
            options={customerOptions}
            placeholder="Select customer"
          />
          <InvoiceSelectField
            name="header.salesPerson"
            label="Sales Person"
            options={salesPersonOptions}
            placeholder="Select sales person"
          />
          <InvoiceSelectField
            name="header.currency"
            label="Currency"
            options={currencyOptions}
            placeholder="Select currency"
          />
          <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <FieldLabel htmlFor="header-narration">Narration</FieldLabel>
            <textarea
              id="header-narration"
              className="theme-3-focus border-input bg-card text-foreground min-h-20 w-full resize-y rounded-[4px] border px-3 py-2 text-sm shadow-sm"
              {...register("header.narration")}
            />
          </div>
        </div>

        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <InvoiceInputField name="header.docNo" label="Doc No." />
          <InvoiceInputField
            name="header.customerName"
            label="Customer Name"
            readOnly
            className="bg-muted"
          />
          <InvoiceInputField
            name="header.product"
            label="Product lookup"
            readOnly
            className="bg-muted"
          />
          <InvoiceInputField name="header.customerPO" label="Customer PO" />
          <InvoiceInputField name="header.exchangeRate" label="Exchange Rate" inputMode="decimal" />
          <InvoiceInputField name="header.refRate" label="Ref Rate" inputMode="decimal" />
          <InvoiceSelectField
            name="header.selfCollect"
            label="Self-Collect"
            options={selfCollectOptions}
            placeholder="Select option"
          />
          <InvoiceSelectField
            name="header.docStatus"
            label="Doc Status"
            options={statusOptions}
            placeholder="Select status"
          />
        </div>

        <div className="grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <InvoiceInputField name="header.date" label="Date" type="date" />
          <div className="flex min-h-14 flex-col justify-end gap-2">
            <label className="text-foreground flex h-9 cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                className="accent-primary size-4"
                {...register("header.taxInclusive")}
              />
              Tax Inclusive
            </label>
          </div>
          <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <label className="text-foreground flex h-9 cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                className="accent-primary size-4"
                {...register("header.consolidatedEInvoice")}
              />
              Consolidated E-Invoice
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <Button type="button" size="sm">
              <Plus />
              Additional
            </Button>
            <Button type="button" variant="outline" size="sm">
              <FileSpreadsheet />
              Load Excel
            </Button>
            <Button type="button" variant="secondary" size="sm">
              <SlidersHorizontal />
              Global Changes
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
