import { RotateCcw } from "lucide-react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SupplierCategoryFiltersProps = {
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
};

export function SupplierCategoryFilters({
  value,
  onChange,
  onReset,
}: SupplierCategoryFiltersProps) {
  return (
    <section
      className="border-border shadow-panel mb-3 overflow-hidden rounded-[6px] border"
      aria-label="Supplier category filters"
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
          disabled={value.trim() === ""}
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      </div>

      <div className="bg-section-surface grid grid-cols-1 gap-x-3 gap-y-3 px-4 py-3 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <FieldLabel htmlFor="supplier-category-filter">Filter By Category</FieldLabel>
          <Input
            id="supplier-category-filter"
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Search category"
            autoComplete="off"
            className="h-9"
          />
        </div>
      </div>
    </section>
  );
}
