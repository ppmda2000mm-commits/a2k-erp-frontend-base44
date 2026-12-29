import { X } from "lucide-react";

import { cn } from "@/components/ui/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CODE_BADGE_CLASS } from "@/purchase/supplier-maintenance/components/code-name-select";

type ClearableSelectProps = {
  id?: string;
  value: string;
  options: readonly string[];
  onValueChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  /** Displays values in the shared code badge, matching the other account-code selects. */
  codeBadge?: boolean;
};

/** Rounded select using the shared dropdown primitives, with a clear control and chevron. */
export function ClearableSelect({
  id,
  value,
  options,
  onValueChange,
  placeholder = "Select option",
  ariaLabel,
  codeBadge = false,
}: ClearableSelectProps) {
  const showClear = Boolean(value);

  return (
    <div className="relative min-w-0">
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger
          id={id}
          aria-label={ariaLabel}
          className={cn("min-w-0", showClear && "pr-14")}
        >
          <SelectValue placeholder={placeholder}>
            {codeBadge && value ? <span className={CODE_BADGE_CLASS}>{value}</span> : undefined}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option} optionText={option}>
              {codeBadge ? <span className={CODE_BADGE_CLASS}>{option}</span> : option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {showClear ? (
        <button
          type="button"
          aria-label={`Clear ${ariaLabel}`}
          onClick={() => onValueChange("")}
          className="theme-3-focus text-muted-foreground hover:bg-accent hover:text-foreground absolute top-1/2 right-7 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-[3px]"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
