import type { ReactNode } from "react";

type OptionButtonProps<T extends string> = {
  value: T;
  selectedValue: T;
  onChange: (value: T) => void;
  children: ReactNode;
};

export function OptionButton<T extends string>({
  value,
  selectedValue,
  onChange,
  children,
}: OptionButtonProps<T>) {
  const selected = selectedValue === value;

  return (
    <button
      type="button"
      className="erp-radio-option"
      aria-pressed={selected}
      onClick={() => onChange(value)}
    >
      <span
        className={["erp-radio-dot", selected ? "erp-radio-dot-selected" : ""]
          .filter(Boolean)
          .join(" ")}
      />

      <span>{children}</span>
    </button>
  );
}
