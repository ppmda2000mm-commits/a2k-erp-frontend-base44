import {
  ChevronLeft,
  ChevronRight,
  List,
  Package,
  Plus,
  Settings,
  Star,
  UserRound,
} from "lucide-react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toggleMvcSidebar } from "@/utils/mvc-bridge";

export function CreditInvoiceCreateHeader() {
  return (
    <header className="border-border bg-card shadow-panel mb-3 border">
      <div className="border-border flex flex-col gap-3 border-b px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="theme-3-focus border-border bg-card text-primary grid size-9 shrink-0 place-items-center rounded-[5px] border shadow-sm"
            aria-label="Toggle navigation menu"
            onClick={toggleMvcSidebar}
          >
            <List className="size-5" aria-hidden="true" />
          </button>
          <div>
            <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.12em] uppercase">
              Sales
            </p>
            <h1 className="text-foreground truncate text-xl font-semibold tracking-tight">
              Credit Invoice
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <Button variant="outline" size="sm" type="button">
            <Star />
            Add To Shortcut
          </Button>
          <Button variant="outline" size="sm" type="button">
            <Settings />
            Settings
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-2 px-4 py-2.5">
        <Button size="sm" type="button">
          <Plus />
          Add
        </Button>
        <div className="flex items-end">
          <Button variant="secondary" size="icon" type="button" aria-label="Previous transaction">
            <ChevronLeft />
          </Button>
          <div className="w-24">
            <FieldLabel htmlFor="transaction-number" className="sr-only">
              Transaction number
            </FieldLabel>
            <Input
              id="transaction-number"
              value="0"
              readOnly
              className="rounded-none border-x-0 text-center shadow-none"
            />
          </div>
          <Button variant="secondary" size="icon" type="button" aria-label="Next transaction">
            <ChevronRight />
          </Button>
        </div>
        <Button variant="outline" size="sm" type="button">
          <UserRound />
          Customer
        </Button>
        <Button variant="outline" size="sm" type="button">
          <Package />
          Product
        </Button>
      </div>
    </header>
  );
}
