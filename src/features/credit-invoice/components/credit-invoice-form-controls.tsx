import type { InputHTMLAttributes } from "react";
import { Controller, useFormContext, type FieldPath } from "react-hook-form";

import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";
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
};

export function InvoiceInputField({
  name,
  label,
  id = name,
  className,
  ...props
}: InvoiceInputFieldProps) {
  const { register, getFieldState, formState } = useFormContext<CreditInvoiceFormValues>();
  const { error } = getFieldState(name, formState);
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        className={className}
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
};

export function InvoiceSelectField({
  name,
  label,
  options,
  placeholder,
  disabled,
}: InvoiceSelectFieldProps) {
  const { control, getFieldState, formState } = useFormContext<CreditInvoiceFormValues>();
  const { error } = getFieldState(name, formState);
  const id = name.replaceAll(".", "-");
  const errorId = `${id}-error`;

  return (
    <div className="min-w-0">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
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
