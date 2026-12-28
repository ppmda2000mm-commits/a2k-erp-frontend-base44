import { Search, X } from "lucide-react";
import { useRef, useState } from "react";

import { cn } from "@/components/ui/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CodeNameOption } from "@/purchase/supplier-maintenance/data/supplier-form-options";

export const CODE_BADGE_CLASS =
  "border-border/80 bg-muted/70 text-muted-foreground inline-flex justify-center rounded-[3px] border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap";
const COLUMNS_CLASS = "grid grid-cols-[64px_1fr] items-center gap-2";

type CodeNameSelectProps = {
  id?: string;
  value: string;
  options: readonly CodeNameOption[];
  onValueChange: (value: string) => void;
  placeholder?: string;
  valueKey?: "code" | "name";
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
};

/** Reusable searchable select that displays Code and Name side by side. */
export function CodeNameSelect({
  id,
  value,
  options,
  onValueChange,
  placeholder = "Select option",
  valueKey = "name",
  disabled = false,
  searchable = false,
  clearable = false,
}: CodeNameSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const getValue = (option: CodeNameOption) => (valueKey === "code" ? option.code : option.name);
  const selected = options.find((option) => getValue(option) === value);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredOptions = searchable
    ? options.filter((option) => {
        if (!normalizedQuery) return true;
        if (getValue(option) === value) return true;
        return `${option.code} ${option.name}`.toLocaleLowerCase().includes(normalizedQuery);
      })
    : options;

  const showClear = clearable && Boolean(value);

  return (
    <div className="relative">
      <Select
        value={value || undefined}
        onValueChange={onValueChange}
        disabled={disabled}
        open={searchable ? open : undefined}
        onOpenChange={
          searchable
            ? (next) => {
                setOpen(next);
                if (!next) setQuery("");
              }
            : undefined
        }
      >
        <SelectTrigger id={id} className={cn(showClear && "pr-14")}>
          <SelectValue placeholder={placeholder}>
            {selected ? (
              <span className="flex min-w-0 items-center gap-2">
                <span className={CODE_BADGE_CLASS}>{selected.code}</span>
                <span className="truncate">{selected.name}</span>
              </span>
            ) : null}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {searchable ? (
            <div className="border-border bg-popover sticky -top-1 z-20 -mx-1 -mt-1 mb-1 border-b px-2 py-2">
              <div className="relative">
                <Search
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Escape") event.stopPropagation();
                  }}
                  placeholder="Search code or name..."
                  aria-label="Search code or name"
                  autoComplete="off"
                  className="theme-3-focus border-input bg-card text-foreground placeholder:text-muted-foreground h-8 w-full rounded-[4px] border pr-2 pl-7 text-xs"
                />
              </div>
            </div>
          ) : null}
          <div
            className={cn(
              COLUMNS_CLASS,
              "bg-popover text-muted-foreground z-10 -mx-1 mb-1 border-b px-3 py-1.5 pr-9 text-[10px] font-semibold tracking-[0.08em] uppercase",
              !searchable && "sticky -top-1 -mt-1",
            )}
            aria-hidden="true"
          >
            <span>Code</span>
            <span>Name</span>
          </div>
          {filteredOptions.length === 0 ? (
            <p className="text-muted-foreground px-2 py-3 text-center text-xs">
              No options match your search.
            </p>
          ) : null}
          {filteredOptions.map((option) => (
            <SelectItem
              key={getValue(option)}
              value={getValue(option)}
              optionText={`${option.code} ${option.name}`}
              aria-label={`${option.code} ${option.name}`}
              className="[&>span:first-child]:min-w-0 [&>span:first-child]:flex-1"
            >
              <span className={cn(COLUMNS_CLASS, "w-full")}>
                <span className={CODE_BADGE_CLASS}>{option.code}</span>
                <span className="truncate">{option.name}</span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {showClear ? (
        <button
          type="button"
          aria-label={`Clear ${placeholder}`}
          onClick={() => {
            onValueChange("");
            setQuery("");
          }}
          className="theme-3-focus text-muted-foreground hover:bg-accent hover:text-foreground absolute top-1/2 right-7 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[3px]"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
