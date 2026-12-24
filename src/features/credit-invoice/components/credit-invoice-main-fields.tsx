import { FileSpreadsheet, Plus, SlidersHorizontal } from "lucide-react";
import { useFormContext } from "react-hook-form";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import type { CreditInvoiceFormValues } from "@/features/credit-invoice/types/credit-invoice-create.types";
import {
  InvoiceCheckboxField,
  InvoiceInputField,
  InvoiceSelectField,
} from "@/features/credit-invoice/components/credit-invoice-form-controls";
import { CreditInvoiceSectionHeading } from "@/features/credit-invoice/components/credit-invoice-section-heading";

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
      className="border-border bg-card shadow-panel mb-3 rounded-[6px] border"
      aria-labelledby="invoice-information-title"
    >
      <div className="border-border flex flex-wrap items-center gap-x-3 gap-y-2 border-b px-4 py-2.5">
        <CreditInvoiceSectionHeading
          id="invoice-information-title"
          className="text-[11px] tracking-[0.08em]"
        >
          Invoice information
        </CreditInvoiceSectionHeading>
        <span className="bg-border hidden h-px flex-1 sm:block" aria-hidden="true" />
        <div className="flex flex-wrap items-center gap-2">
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

      <div className="grid gap-x-6 gap-y-5 px-4 py-4 xl:grid-cols-3">
        <div className="min-w-0">
          <CreditInvoiceSectionHeading
            as="h3"
            className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
          >
            Document
            <span className="bg-border h-px flex-1" aria-hidden="true" />
          </CreditInvoiceSectionHeading>
          <div className="grid gap-3 sm:grid-cols-2">
            <InvoiceSelectField
              name="header.type"
              label="Type"
              options={typeOptions}
              placeholder="Select type"
              required
            />
            <InvoiceInputField name="header.docNo" label="Doc No." />
            <InvoiceInputField name="header.date" label="Date" type="date" required />
            <InvoiceSelectField
              name="header.docStatus"
              label="Doc Status"
              options={statusOptions}
              placeholder="Select status"
            />
            <InvoiceInputField name="header.customerPO" label="Customer PO" />
            <InvoiceSelectField
              name="header.selfCollect"
              label="Self-Collect"
              options={selfCollectOptions}
              placeholder="Select option"
            />
          </div>
        </div>

        <div className="min-w-0">
          <CreditInvoiceSectionHeading
            as="h3"
            className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
          >
            Customer
            <span className="bg-border h-px flex-1" aria-hidden="true" />
          </CreditInvoiceSectionHeading>
          <div className="grid gap-3 sm:grid-cols-2">
            <InvoiceSelectField
              name="header.customer"
              label="Customer"
              options={customerOptions}
              placeholder="Select customer"
              required
            />
            <InvoiceInputField
              name="header.customerName"
              label="Customer Name"
              readOnly
              className="bg-muted"
            />
            <InvoiceSelectField
              name="header.salesPerson"
              label="Sales Person"
              options={salesPersonOptions}
              placeholder="Select sales person"
            />
            <InvoiceInputField
              name="header.product"
              label="Product lookup"
              readOnly
              className="bg-muted"
            />
          </div>
        </div>

        <div className="min-w-0">
          <CreditInvoiceSectionHeading
            as="h3"
            className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
          >
            Currency &amp; options
            <span className="bg-border h-px flex-1" aria-hidden="true" />
          </CreditInvoiceSectionHeading>
          <div className="grid gap-3 sm:grid-cols-2">
            <InvoiceSelectField
              name="header.currency"
              label="Currency"
              options={currencyOptions}
              placeholder="Select currency"
              required
            />
            <InvoiceInputField
              name="header.exchangeRate"
              label="Exchange Rate"
              inputMode="decimal"
            />
            <InvoiceInputField name="header.refRate" label="Ref Rate" inputMode="decimal" />
            <div className="border-border bg-muted/40 flex flex-col justify-center gap-0.5 rounded-[5px] border px-3 py-1.5 sm:col-span-2">
              <InvoiceCheckboxField
                name="header.taxInclusive"
                label="Tax Inclusive"
                className="h-7"
              />
              <InvoiceCheckboxField
                name="header.consolidatedEInvoice"
                label="Consolidated E-Invoice"
                className="h-7"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="border-border border-t px-4 py-4">
        <FieldLabel htmlFor="header-narration">Narration</FieldLabel>
        <textarea
          id="header-narration"
          className="theme-3-focus border-input bg-card text-foreground min-h-20 w-full resize-y rounded-[4px] border px-3 py-2 text-sm shadow-sm"
          {...register("header.narration")}
        />
      </div>
    </section>
  );
}
