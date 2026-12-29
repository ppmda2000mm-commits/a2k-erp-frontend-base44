import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";

type SupplierAccountGroupFiltersProps = {
  value: string;
  onChange: (value: string) => void;
};

export function SupplierAccountGroupFilters({
  value,
  onChange,
}: SupplierAccountGroupFiltersProps) {
  return (
    <section
      className="border-border bg-card shadow-panel mb-3 flex flex-col gap-2 rounded-[6px] border px-4 py-3 sm:flex-row sm:items-end"
      aria-label="Supplier account group filters"
    >
      <div className="w-full sm:max-w-xs">
        <FieldLabel htmlFor="supplier-account-group-filter">Filter By Group</FieldLabel>
        <Input
          id="supplier-account-group-filter"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search group"
          autoComplete="off"
          className="h-9 rounded-[6px]"
        />
      </div>
    </section>
  );
}
