import { Controller, useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchableSelect } from "@/components/ui/searchable-select";
import type { CommonSelect } from "@/services/common/base-api";
import {
  useGetCustomerMaintenanceLookupQuery,
  type CustomerLookup,
} from "../customer-maintenance-api";
import {
  useGetSalesOrderCurrenciesQuery,
  useGetSalesPersonsQuery,
} from "../../add/customer-sales-add-api";
import type { CustomerBooleanField, CustomerDraft } from "../types/customer-maintenance.types";
import { useEffect, useState } from "react";

type CustomerFieldProps = {
  name: keyof CustomerDraft;
  label: string;
  type?: string;
  readOnly?: boolean;
  placeholder?: string;
  required?: boolean;
  suffix?: string;
};

function useDebouncedSearch(value: string) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebounced(value.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [value]);

  return debounced;
}

export function CustomerField({
  name,
  label,
  type = "text",
  readOnly = false,
  placeholder,
  required = false,
  suffix = "",
}: CustomerFieldProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<CustomerDraft>();

  const id = `cm-${name}${suffix}`;
  const error = errors[name];

  return (
    <div className="cm-field">
      <Label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </Label>

      {type === "textarea" ? (
        <Controller
          name={name}
          control={control}
          render={({ field }) => (
            <textarea
              {...field}
              id={id}
              value={String(field.value ?? "")}
              readOnly={readOnly}
              placeholder={placeholder}
              aria-required={required}
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : undefined}
            />
          )}
        />
      ) : (
        <Input
          id={id}
          type={type}
          step={type === "number" ? "any" : undefined}
          {...register(name)}
          readOnly={readOnly}
          placeholder={placeholder}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      )}

      {error && (
        <span id={`${id}-error`} className="cm-error">
          {error.message}
        </span>
      )}
    </div>
  );
}

type CustomerCheckboxProps = {
  name: CustomerBooleanField;
  label: string;
};

export function CustomerCheckbox({ name, label }: CustomerCheckboxProps) {
  const { register } = useFormContext<CustomerDraft>();

  return (
    <label className="cm-checkbox">
      <input type="checkbox" {...register(name)} />
      {label}
    </label>
  );
}

type LookupControlProps = {
  name: keyof CustomerDraft;
  label: string;
  options: CommonSelect[];
  loading: boolean;
  unavailable: boolean;
  disabled?: boolean;
  required?: boolean;
  onSearchChange?: (search: string) => void;
  serverSearch?: boolean;
};

function LookupControl({
  name,
  label,
  options,
  loading,
  unavailable,
  disabled = false,
  required = false,
  onSearchChange,
  serverSearch = false,
}: LookupControlProps) {
  const {
    control,
    formState: { errors },
  } = useFormContext<CustomerDraft>();

  const id = `cm-${name}`;
  const error = errors[name];

  return (
    <div className="cm-field">
      <Label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </Label>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <SearchableSelect
            id={id}
            label={label}
            value={String(field.value ?? "")}
            options={options}
            inputRef={field.ref}
            onBlur={field.onBlur}
            onValueChange={(nextValue) => {
              field.onChange(nextValue);
            }}
            disabled={disabled || unavailable}
            loading={loading}
            required={required}
            invalid={!!error}
            describedBy={error ? `${id}-error` : undefined}
            placeholder={unavailable ? "Service unavailable" : `Select ${label}`}
            onSearchChange={onSearchChange}
            serverSearch={serverSearch}
          />
        )}
      />

      {unavailable && <span className="cm-hint">{label} service unavailable.</span>}

      {!disabled && !loading && !unavailable && options.length === 0 && (
        <span className="cm-hint">No options available.</span>
      )}

      {error && (
        <span id={`${id}-error`} className="cm-error">
          {error.message}
        </span>
      )}
    </div>
  );
}

type CustomerLookupFieldProps = {
  name: CustomerLookup;
  label: string;
  disabled?: boolean;
};

export function CustomerLookupField({ name, label, disabled = false }: CustomerLookupFieldProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedSearch(search);

  const query = useGetCustomerMaintenanceLookupQuery(
    {
      field: name,
      search: debouncedSearch || undefined,
    },
    { skip: disabled },
  );

  return (
    <LookupControl
      name={name}
      label={label}
      options={query.currentData ?? []}
      loading={query.isFetching || search.trim() !== debouncedSearch}
      unavailable={query.isError}
      disabled={disabled}
      onSearchChange={setSearch}
      serverSearch
    />
  );
}

export function CustomerCurrencyField() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedSearch(search);

  const query = useGetSalesOrderCurrenciesQuery({
    search: debouncedSearch || undefined,
  });

  const response = query.currentData;

  return (
    <LookupControl
      name="currency"
      label="Default Currency"
      required
      options={response?.success ? (response.data?.data ?? []) : []}
      loading={query.isFetching || search.trim() !== debouncedSearch}
      unavailable={query.isError || (!!response && !response.success)}
      onSearchChange={setSearch}
      serverSearch
    />
  );
}

export function CustomerSalesPersonField() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedSearch(search);

  const query = useGetSalesPersonsQuery({
    pageNumber: 1,
    pageSize: 100,
    search: debouncedSearch || undefined,
  });

  const response = query.currentData;

  return (
    <LookupControl
      name="salesPerson"
      label="SP / Buyer"
      options={response?.success ? (response.data?.data ?? []) : []}
      loading={query.isFetching || search.trim() !== debouncedSearch}
      unavailable={query.isError || (!!response && !response.success)}
      onSearchChange={setSearch}
      serverSearch
    />
  );
}
