import { ChevronLeft, ChevronRight, Package, Plus, UserRound } from "lucide-react";
import type { ReactNode } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";

function TransactionNavButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      className="theme-3-focus text-muted-foreground hover:bg-accent hover:text-foreground grid h-8 w-8 place-items-center transition-colors"
      aria-label={label}
    >
      {children}
    </button>
  );
}

export function CreditInvoiceCreateHeader() {
  return (
    <Theme3PageHeader
      title="Credit Invoice"
      breadcrumb={[
        { label: "Sales" },
        { label: "Credit Invoices", to: "/feature/credit-invoice" },
        { label: "Add" },
      ]}
      toolbar={
        <>
          <Button size="sm" type="button">
            <Plus />
            Add
          </Button>
          <div className="border-border bg-card inline-flex items-center overflow-hidden rounded-[4px] border shadow-sm">
            <TransactionNavButton label="Previous transaction">
              <ChevronLeft className="size-4" aria-hidden="true" />
            </TransactionNavButton>
            <FieldLabel htmlFor="transaction-number" className="sr-only">
              Transaction number
            </FieldLabel>
            <input
              id="transaction-number"
              value="0"
              readOnly
              className="border-border text-foreground h-8 w-20 border-x bg-transparent text-center text-xs font-semibold tabular-nums outline-none"
            />
            <TransactionNavButton label="Next transaction">
              <ChevronRight className="size-4" aria-hidden="true" />
            </TransactionNavButton>
          </div>
          <span className="bg-border hidden h-5 w-px sm:block" aria-hidden="true" />
          <Button variant="outline" size="sm" type="button">
            <UserRound />
            Customer
          </Button>
          <Button variant="outline" size="sm" type="button">
            <Package />
            Product
          </Button>
        </>
      }
    />
  );
}
