import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import {
  InvoiceInputField,
  InvoiceSelectField,
} from "@/features/credit-invoice/components/credit-invoice-form-controls";
import { CreditInvoiceSectionHeading } from "@/features/credit-invoice/components/credit-invoice-section-heading";
import type {
  CreditInvoiceFormValues,
  InvoiceTotals,
} from "@/features/credit-invoice/types/credit-invoice-create.types";

const deliveryOptions = [{ label: "Main billing address", value: "main" }];
const deliveryModeOptions = [
  { label: "Delivery", value: "delivery" },
  { label: "Self collection", value: "self-collection" },
];
const paymentTermOptions = [
  { label: "30 Days", value: "30-days" },
  { label: "Cash", value: "cash" },
];
const paymentModeOptions = [
  { label: "Bank Transfer", value: "bank-transfer" },
  { label: "Cash", value: "cash" },
];
const invoiceTypeOptions = [
  { label: "Standard", value: "standard" },
  { label: "Adjustment", value: "adjustment" },
];

const coreTotals: Array<{ name: keyof InvoiceTotals; label: string }> = [
  { name: "subTotal", label: "Sub Total" },
  { name: "tax", label: "Tax" },
  { name: "roundingDifference", label: "Rounding Diff" },
  { name: "billAmount", label: "Total with Tax / Bill Amount" },
];

export function InvoiceFooterDetails() {
  const [showAddress, setShowAddress] = useState(false);
  const { control } = useFormContext<CreditInvoiceFormValues>();
  const totals = useWatch({ control, name: "totals" });

  return (
    <div className="border-border bg-card grid gap-5 border-t px-4 py-4 lg:grid-cols-2 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.05fr)_minmax(0,0.9fr)]">
      <section aria-labelledby="delivery-heading">
        <CreditInvoiceSectionHeading
          id="delivery-heading"
          as="h3"
          className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
        >
          Delivery
          <span className="bg-border h-px flex-1" aria-hidden="true" />
        </CreditInvoiceSectionHeading>
        <div className="space-y-3">
          <InvoiceSelectField
            name="delivery.deliveryTo"
            label="Delivery To"
            options={deliveryOptions}
            placeholder="Select address"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="w-full justify-between"
            aria-expanded={showAddress}
            onClick={() => setShowAddress((visible) => !visible)}
          >
            Additional Delivery Info {showAddress ? <ChevronUp /> : <ChevronDown />}
          </Button>
          {showAddress ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {([1, 2, 3, 4, 5] as const).map((number) => (
                <InvoiceInputField
                  key={number}
                  name={`delivery.address${number}`}
                  label={`Address ${number}`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="terms-heading">
        <CreditInvoiceSectionHeading
          id="terms-heading"
          as="h3"
          className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
        >
          Terms
          <span className="bg-border h-px flex-1" aria-hidden="true" />
        </CreditInvoiceSectionHeading>
        <div className="grid gap-3 sm:grid-cols-2">
          <InvoiceSelectField
            name="terms.deliveryMode"
            label="M.O.D / Delivery Mode"
            options={deliveryModeOptions}
            placeholder="Select delivery mode"
          />
          <InvoiceSelectField
            name="terms.paymentTerm"
            label="Payment Term"
            options={paymentTermOptions}
            placeholder="Select payment term"
          />
          <InvoiceSelectField
            name="terms.paymentMode"
            label="Payment Mode"
            options={paymentModeOptions}
            placeholder="Select payment mode"
          />
          <InvoiceSelectField
            name="terms.invoiceType"
            label="Invoice Type"
            options={invoiceTypeOptions}
            placeholder="Select invoice type"
          />
          {/* TODO(API/config): expose Buyer Reference and Vendor ID when supported by capability data. */}
        </div>
      </section>

      <section aria-labelledby="totals-heading">
        <CreditInvoiceSectionHeading
          id="totals-heading"
          as="h3"
          className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
        >
          Totals
          <span className="bg-border h-px flex-1" aria-hidden="true" />
        </CreditInvoiceSectionHeading>
        <div className="border-border divide-border divide-y overflow-hidden rounded-[5px] border">
          {coreTotals.map((total) => {
            const id = `totals-${total.name}`;
            const value = totals?.[total.name] ?? 0;
            const isBillAmount = total.name === "billAmount";
            return (
              <div
                key={total.name}
                className={cn(
                  "flex items-center justify-between gap-2 px-3 py-1.5",
                  isBillAmount && "bg-primary/5 py-2",
                )}
              >
                <FieldLabel
                  htmlFor={id}
                  className={cn(
                    "mb-0 text-[11px] leading-tight",
                    isBillAmount && "text-foreground text-xs font-bold",
                  )}
                >
                  {total.label}
                </FieldLabel>
                <Input
                  id={id}
                  value={value.toFixed(2)}
                  readOnly
                  className={cn(
                    "h-8 w-28 shrink-0 border-transparent bg-transparent px-0 text-right text-[13px] font-semibold shadow-none tabular-nums",
                    "focus-visible:ring-0 focus-visible:ring-offset-0",
                    isBillAmount ? "text-primary text-sm font-bold" : "text-foreground",
                  )}
                />
              </div>
            );
          })}
        </div>
        {/* TODO(API/config): expose Discount, Taxable, Withholding Tax and SC/PWD Discount when supported. */}
      </section>
    </div>
  );
}
