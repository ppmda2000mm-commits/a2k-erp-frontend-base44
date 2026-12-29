import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";

type DeliveryModeFiltersProps = {
  value: string;
  onChange: (value: string) => void;
};

export function DeliveryModeFilters({ value, onChange }: DeliveryModeFiltersProps) {
  return (
    <section
      className="mb-3 flex flex-wrap items-center justify-end gap-2"
      aria-label="Delivery mode filters"
    >
      <FieldLabel htmlFor="delivery-mode-filter" className="mb-0 text-right">
        Filter By Mode
      </FieldLabel>
      <Input
        id="delivery-mode-filter"
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search mode"
        autoComplete="off"
        className="h-9 w-full rounded-[6px] sm:w-56"
      />
    </section>
  );
}
