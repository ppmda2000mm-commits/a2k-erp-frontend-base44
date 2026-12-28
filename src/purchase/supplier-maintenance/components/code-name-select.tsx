import { cn } from "@/components/ui/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CodeNameOption } from "@/purchase/supplier-maintenance/data/supplier-form-options";

const CODE_BADGE_CLASS =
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
}: CodeNameSelectProps) {
  const getValue = (option: CodeNameOption) => (valueKey === "code" ? option.code : option.name);
  const selected = options.find((option) => getValue(option) === value);

  return (
    <Select value={value || undefined} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger id={id}>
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
        <div
          className={cn(
            COLUMNS_CLASS,
            "bg-popover text-muted-foreground sticky -top-1 z-10 -mx-1 -mt-1 mb-1 border-b px-3 pr-9 py-1.5 text-[10px] font-semibold tracking-[0.08em] uppercase",
          )}
          aria-hidden="true"
        >
          <span>Code</span>
          <span>Name</span>
        </div>
        {options.map((option) => (
          <SelectItem
            key={getValue(option)}
            value={getValue(option)}
            optionText={`${option.code} ${option.name}`}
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
  );
}
