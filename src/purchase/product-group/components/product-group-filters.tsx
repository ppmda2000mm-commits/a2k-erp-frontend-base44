import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";

type ProductGroupFiltersProps = {
  value: string;
  onChange: (value: string) => void;
};

export function ProductGroupFilters({ value, onChange }: ProductGroupFiltersProps) {
  return (
    <section
      className="mb-3 flex flex-wrap items-center justify-end gap-2"
      aria-label="Product group filters"
    >
      <FieldLabel htmlFor="product-group-filter" className="mb-0 text-right">
        Filter By Group
      </FieldLabel>
      <Input
        id="product-group-filter"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search group"
        autoComplete="off"
        className="h-9 w-full rounded-[6px] sm:w-56"
      />
    </section>
  );
}
