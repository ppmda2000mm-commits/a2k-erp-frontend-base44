import { RotateCcw } from "lucide-react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SUPPLIER_GROUP_CODES,
  SUPPLIER_GROUPS,
} from "@/purchase/supplier-maintenance/data/supplier-mock-data";
import type {
  SupplierFilters,
  SupplierStatusFilter,
} from "@/purchase/supplier-maintenance/types/supplier-maintenance.types";

const ALL_GROUPS = "All groups";
const STATUS_OPTIONS: SupplierStatusFilter[] = ["Active", "Inactive", "All"];
const GROUP_CODE_BADGE_CLASS =
  "border-border/80 bg-muted/70 text-muted-foreground inline-flex justify-center rounded-[3px] border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap";
const GROUP_COLUMNS_CLASS = "grid grid-cols-[64px_1fr] items-center gap-2";

type SupplierMaintenanceFiltersProps = {
  filters: SupplierFilters;
  isFiltered: boolean;
  onFilterChange: <Key extends keyof SupplierFilters>(
    key: Key,
    value: SupplierFilters[Key],
  ) => void;
  onReset: () => void;
};

export function SupplierMaintenanceFilters({
  filters,
  isFiltered,
  onFilterChange,
  onReset,
}: SupplierMaintenanceFiltersProps) {
  return (
    <section
      className="border-border shadow-panel mb-3 overflow-hidden rounded-[6px] border"
      aria-label="Supplier filters"
    >
      <div className="border-border bg-section-header flex items-center gap-2 border-b px-4 py-2.5">
        <span className="bg-primary h-4 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
        <h2 className="text-foreground text-[13px] leading-snug font-semibold tracking-[0.01em]">
          Search criteria
        </h2>
        <span className="bg-border h-px flex-1" aria-hidden="true" />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 gap-1 px-2 text-xs"
          onClick={onReset}
          disabled={!isFiltered}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      </div>

      <div className="bg-section-surface grid grid-cols-1 gap-x-3 gap-y-3 px-4 py-3 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <FieldLabel htmlFor="supplier-code">Code</FieldLabel>
          <Input
            id="supplier-code"
            className="h-9"
            placeholder="Search code"
            autoComplete="off"
            value={filters.code}
            onChange={(event) => onFilterChange("code", event.target.value)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="supplier-description">Description</FieldLabel>
          <Input
            id="supplier-description"
            className="h-9"
            placeholder="Search supplier name"
            autoComplete="off"
            value={filters.description}
            onChange={(event) => onFilterChange("description", event.target.value)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="supplier-short-name">Short Name</FieldLabel>
          <Input
            id="supplier-short-name"
            className="h-9"
            placeholder="Search short name"
            autoComplete="off"
            value={filters.shortName}
            onChange={(event) => onFilterChange("shortName", event.target.value)}
          />
        </div>
        <div>
          <FieldLabel htmlFor="supplier-group">Group</FieldLabel>
          <Select
            value={filters.group || ALL_GROUPS}
            onValueChange={(value) => onFilterChange("group", value === ALL_GROUPS ? "" : value)}
          >
            <SelectTrigger id="supplier-group">
              <SelectValue placeholder="Select group">
                {filters.group ? (
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={GROUP_CODE_BADGE_CLASS}>
                      {SUPPLIER_GROUP_CODES[filters.group as keyof typeof SUPPLIER_GROUP_CODES]}
                    </span>
                    <span className="truncate">{filters.group}</span>
                  </span>
                ) : (
                  ALL_GROUPS
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <div
                className={cn(
                  GROUP_COLUMNS_CLASS,
                  "bg-popover text-muted-foreground sticky -top-1 z-10 -mx-1 -mt-1 mb-1 border-b px-3 pr-9 py-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase",
                )}
                aria-hidden="true"
              >
                <span>Code</span>
                <span>Name</span>
              </div>
              <SelectItem value={ALL_GROUPS}>{ALL_GROUPS}</SelectItem>
              {SUPPLIER_GROUPS.map((group) => {
                const code = SUPPLIER_GROUP_CODES[group];
                return (
                  <SelectItem
                    key={group}
                    value={group}
                    optionText={`${code} ${group}`}
                    className="[&>span:first-child]:min-w-0 [&>span:first-child]:flex-1"
                  >
                    <span className={cn(GROUP_COLUMNS_CLASS, "w-full")}>
                      <span className={GROUP_CODE_BADGE_CLASS}>{code}</span>
                      <span className="truncate">{group}</span>
                    </span>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border-border bg-primary/[0.04] flex flex-wrap items-center gap-x-4 gap-y-2 border-t px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground text-[11px] font-semibold tracking-[0.08em] uppercase">
            Status
          </span>
          <RadioGroup
            className="flex-nowrap gap-x-4 gap-y-0"
            value={filters.status}
            onValueChange={(value) => onFilterChange("status", value as SupplierStatusFilter)}
            aria-label="Status"
          >
            {STATUS_OPTIONS.map((option) => (
              <label
                key={option}
                className="text-foreground flex cursor-pointer items-center gap-1.5 text-xs whitespace-nowrap"
              >
                <RadioGroupItem value={option} />
                <span>{option}</span>
              </label>
            ))}
          </RadioGroup>
        </div>
        <span className="text-muted-foreground ml-auto text-[11px]">
          Results update as you type
        </span>
      </div>
    </section>
  );
}
