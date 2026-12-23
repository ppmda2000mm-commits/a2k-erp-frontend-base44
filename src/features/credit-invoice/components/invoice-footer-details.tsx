import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    <div className="border-border bg-card grid gap-4 border-t px-4 py-3 lg:grid-cols-3">
      <section aria-labelledby="delivery-heading">
        <CreditInvoiceSectionHeading id="delivery-heading" as="h3" className="mb-3">
          Delivery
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
        <CreditInvoiceSectionHeading id="terms-heading" as="h3" className="mb-3">
          Terms
        </CreditInvoiceSectionHeading>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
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
        <CreditInvoiceSectionHeading id="totals-heading" as="h3" className="mb-3">
          Totals
        </CreditInvoiceSectionHeading>
        <div className="space-y-3">
          {coreTotals.map((total) => {
            const id = `totals-${total.name}`;
            const value = totals?.[total.name] ?? 0;
            return (
              <div key={total.name}>
                <FieldLabel htmlFor={id}>{total.label}</FieldLabel>
                <Input
                  id={id}
                  value={value.toFixed(2)}
                  readOnly
                  className="bg-muted text-right tabular-nums"
                />
              </div>
            );
          })}
          {/* TODO(API/config): expose Discount, Taxable, Withholding Tax and SC/PWD Discount when supported. */}
        </div>
      </section>
    </div>
  );
}
