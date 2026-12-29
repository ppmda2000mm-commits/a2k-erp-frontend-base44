import { Search } from "lucide-react";
import { useState } from "react";

import { cn } from "@/components/ui/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SUPPLIER_ACCOUNT_CODES } from "@/purchase/supplier-account-group/data/supplier-account-group-mock-data";

export const ACCOUNT_CODE_BADGE_CLASS =
  "border-border/80 bg-muted/70 text-muted-foreground inline-flex justify-center rounded-[3px] border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap";

type AccountSelectProps = {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  disabled?: boolean;
  triggerClassName?: string;
};

/** Searchable account-code select. Account names are not available in the mock data. */
export function AccountSelect({
  id,
  value,
  onValueChange,
  placeholder = "Select Account",
  ariaLabel,
  disabled = false,
  triggerClassName,
}: AccountSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredCodes = normalizedQuery
    ? SUPPLIER_ACCOUNT_CODES.filter((code) => code.toLocaleLowerCase().includes(normalizedQuery))
    : SUPPLIER_ACCOUNT_CODES;

  return (
    <Select
      value={value || undefined}
      onValueChange={onValueChange}
      disabled={disabled}
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className={cn("rounded-[6px]", triggerClassName)}
      >
        <SelectValue placeholder={placeholder}>
          {value ? <span className={ACCOUNT_CODE_BADGE_CLASS}>{value}</span> : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <div className="border-border bg-popover sticky -top-1 z-20 -mx-1 -mt-1 mb-1 border-b px-2 py-2">
          <div className="relative">
            <Search
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Escape") event.stopPropagation();
              }}
              placeholder="Search account code..."
              aria-label="Search account code"
              autoComplete="off"
              className="theme-3-focus border-input bg-card text-foreground placeholder:text-muted-foreground h-8 w-full rounded-[4px] border pr-2 pl-7 text-xs"
            />
          </div>
        </div>
        <div
          className="bg-popover text-muted-foreground z-10 -mx-1 mb-1 border-b px-3 py-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase"
          aria-hidden="true"
        >
          Code
        </div>
        {filteredCodes.length === 0 ? (
          <p className="text-muted-foreground px-2 py-3 text-center text-xs">
            No account codes match your search.
          </p>
        ) : null}
        {filteredCodes.map((code) => (
          <SelectItem
            key={code}
            value={code}
            optionText={code}
            aria-label={code}
            className="[&>span:first-child]:min-w-0 [&>span:first-child]:flex-1"
          >
            <span className={ACCOUNT_CODE_BADGE_CLASS}>{code}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
