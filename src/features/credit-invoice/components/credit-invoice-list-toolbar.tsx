import { CircleAlert, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { InvoiceSearchBy } from "@/features/credit-invoice/types/credit-invoice.types";
import { Theme3Toolbar } from "@/layouts/theme-3/theme-3-toolbar";

export function CreditInvoiceListToolbar() {
  const navigate = useNavigate();
  const [searchBy, setSearchBy] = useState<InvoiceSearchBy>("number");

  return (
    <Theme3Toolbar
      left={
        <>
          <div className="relative w-full sm:w-60 lg:w-72">
            <Search
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              className="h-8 pl-8 text-xs"
              placeholder="Enter search text"
              aria-label="Search credit invoices"
            />
          </div>
          <div className="border-border hidden h-5 border-l sm:block" aria-hidden="true" />
          <div className="border-border/80 bg-muted/50 flex h-8 items-center gap-2 rounded-[4px] border px-2.5">
            <span className="text-muted-foreground text-[11px] font-semibold tracking-wide uppercase">
              Search by
            </span>
            <RadioGroup
              className="flex-nowrap gap-x-3 gap-y-0"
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
        </>
      }
      right={
        <>
          <Button variant="outline" size="sm">
            <CircleAlert />
            Incomplete Transactions
          </Button>
          <Button size="sm" onClick={() => navigate("/feature/credit-invoice/create")}>
            <Plus />
            Add
          </Button>
        </>
      }
    />
  );
}
