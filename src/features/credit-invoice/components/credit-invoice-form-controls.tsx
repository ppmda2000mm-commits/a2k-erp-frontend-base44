import type { InputHTMLAttributes } from "react";
import { Controller, useFormContext, type FieldPath } from "react-hook-form";

import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CreditInvoiceFormValues } from "@/features/credit-invoice/types/credit-invoice-create.types";

type Option = { label: string; value: string };

type InvoiceInputFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "name"> & {
  name: FieldPath<CreditInvoiceFormValues>;
  label: string;
  /** Marks the field as mandatory in the UI; validation itself stays with the zod schema. */
  required?: boolean;
};

export function InvoiceInputField({
  name,
  label,
  id = name,
  className,
  required,
  ...props
}: InvoiceInputFieldProps) {
  const { register, getFieldState, formState } = useFormContext<CreditInvoiceFormValues>();
  const { error } = getFieldState(name, formState);
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id}>
        {label}
        {required ? (
          <span className="text-red-600" aria-hidden="true">
            {" *"}
          </span>
        ) : null}
      </FieldLabel>
      <Input
        id={id}
        className={className}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...register(name)}
        {...props}
      />
      {error ? (
        <p id={errorId} className="mt-1 text-[11px] font-medium text-red-600">
          {error.message}
        </p>
      ) : null}
    </div>
  );
}

type InvoiceSelectFieldProps = {
  name: FieldPath<CreditInvoiceFormValues>;
  label: string;
  options: Option[];
  placeholder: string;
  disabled?: boolean;
  /** Marks the field as mandatory in the UI; validation itself stays with the zod schema. */
  required?: boolean;
};

export function InvoiceSelectField({
  name,
  label,
  options,
  placeholder,
  disabled,
  required,
}: InvoiceSelectFieldProps) {
  const { control, getFieldState, formState } = useFormContext<CreditInvoiceFormValues>();
  const { error } = getFieldState(name, formState);
  const id = name.replaceAll(".", "-");
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id}>
        {label}
        {required ? (
          <span className="text-red-600" aria-hidden="true">
            {" *"}
          </span>
        ) : null}
      </FieldLabel>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <Select
            value={typeof field.value === "string" ? field.value : ""}
            onValueChange={field.onChange}
            disabled={disabled}
          >
            <SelectTrigger
              id={id}
              aria-invalid={Boolean(error)}
              aria-required={required || undefined}
              aria-describedby={error ? errorId : undefined}
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      {error ? (
        <p id={errorId} className="mt-1 text-[11px] font-medium text-red-600">
          {error.message}
        </p>
      ) : null}
    </div>
  );
}

type InvoiceCheckboxFieldProps = {
  name: FieldPath<CreditInvoiceFormValues>;
  label: string;
  className?: string;
};

export function InvoiceCheckboxField({ name, label, className }: InvoiceCheckboxFieldProps) {
  const { register } = useFormContext<CreditInvoiceFormValues>();

  return (
    <label
      className={cn(
        "text-foreground flex h-9 cursor-pointer items-center gap-2 text-xs leading-none font-semibold",
        className,
      )}
    >
      <input type="checkbox" className="accent-primary size-4 shrink-0" {...register(name)} />
      <span>{label}</span>
    </label>
  );
}
