import { Search } from "lucide-react";
import { useState } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CODE_BADGE_CLASS } from "@/purchase/supplier-maintenance/components/code-name-select";

type CodeSelectProps = {
  id?: string;
  value: string;
  options: readonly string[];
  onValueChange: (value: string) => void;
  placeholder: string;
  ariaLabel: string;
  disabled?: boolean;
  triggerClassName?: string;
};

/** Searchable code select. Descriptive names are not available in the mock data. */
export function CodeSelect({
  id,
  value,
  options,
  onValueChange,
  placeholder,
  ariaLabel,
  disabled = false,
  triggerClassName,
}: CodeSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredOptions = normalizedQuery
    ? options.filter((code) => code.toLocaleLowerCase().includes(normalizedQuery))
    : options;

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
      <SelectTrigger id={id} aria-label={ariaLabel} className={triggerClassName}>
        <SelectValue placeholder={placeholder}>
          {value ? <span className={CODE_BADGE_CLASS}>{value}</span> : null}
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
              placeholder="Search code..."
              aria-label="Search code"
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
        {filteredOptions.length === 0 ? (
          <p className="text-muted-foreground px-2 py-3 text-center text-xs">
            No codes match your search.
          </p>
        ) : null}
        {filteredOptions.map((code) => (
          <SelectItem
            key={code}
            value={code}
            optionText={code}
            aria-label={code}
            className="[&>span:first-child]:min-w-0 [&>span:first-child]:flex-1"
          >
            <span className={CODE_BADGE_CLASS}>{code}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
