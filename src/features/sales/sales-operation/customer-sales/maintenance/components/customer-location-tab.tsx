import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useEffect, useRef, useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  useGetCustomerLocationsQuery,
  useGetCustomerMaintenanceLookupQuery,
  useSaveCustomerLocationMutation,
  useUpdateCustomerLocationMutation,
  useDeleteCustomerLocationMutation,
} from "../customer-maintenance-api";
import { useGetSalesPersonsQuery } from "../../add/customer-sales-add-api";
import { customerErrorMessage } from "../customer-maintenance-validation";
import type { CustomerLocationResponse } from "../types/customer-maintenance.types";
import { CustomerSection } from "./customer-section";
import {
  customerLocationSchema,
  locationTextLimits,
  type LocationFieldErrors,
} from "../customer-location-validation";

const initialLocation: CustomerLocationResponse = {
  company: "",
  code: "",
  location: "",
  description: "",
  address1: "",
  address2: "",
  address3: "",
  address4: "",
  address5: "",
  country: "",
  postalCode: "",
  salesPerson: "",
  deliveryMode: "",
  email: "",
  defaultLocation: false,
  inactive: false,
  isFindStore: false,
};

const columns = [
  ["location", "Location"],
  ["description", "Description"],
  ["defaultLocation", "Def Loc"],
  ["address1", "Address 1"],
  ["address2", "Address 2"],
  ["address3", "Address 3"],
  ["address4", "Address 4"],
  ["address5", "Address 5"],
  ["country", "Country"],
  ["postalCode", "Postal Code"],
  ["salesPerson", "Sales Person"],
  ["deliveryMode", "Mode Of Delivery"],
  ["email", "Email"],
  ["inactive", "Inactive"],
  ["isFindStore", "Find a Store"],
] as const;

function LocationLookup({
  name,
  label,
  value,
  disabled,
  onChange,
  validationError,
}: {
  name: "country" | "deliveryMode" | "salesPerson";
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
  validationError?: string;
}) {
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const lookup = useGetCustomerMaintenanceLookupQuery(
    { field: name === "salesPerson" ? "country" : name, search: debounced || undefined },
    { skip: disabled || name === "salesPerson" },
  );
  const sales = useGetSalesPersonsQuery(
    { pageNumber: 1, pageSize: 100, search: debounced || undefined },
    { skip: disabled || name !== "salesPerson" },
  );
  const error =
    name === "salesPerson"
      ? (sales.error ??
        (sales.currentData && !sales.currentData.success ? sales.currentData : undefined))
      : lookup.error;
  return (
    <div className="cm-field">
      <label htmlFor={`location-${name}`}>{label}</label>
      <SearchableSelect
        id={`location-${name}`}
        label={label}
        value={value}
        options={
          name === "salesPerson"
            ? (sales.currentData?.data?.data ?? [])
            : (lookup.currentData ?? [])
        }
        disabled={disabled || !!error}
        loading={lookup.isFetching || sales.isFetching || search.trim() !== debounced}
        onValueChange={onChange}
        onSearchChange={setSearch}
        serverSearch
        invalid={!!validationError}
        describedBy={validationError ? `location-${name}-error` : undefined}
      />
      {validationError && (
        <span id={`location-${name}-error`} className="cm-error" role="alert">
          {validationError}
        </span>
      )}
      {!!error && (
        <span className="cm-error" role="alert">
          {customerErrorMessage(error)}
        </span>
      )}
    </div>
  );
}

function locationError(error: unknown): string {
  if (error && typeof error === "object") {
    // RTK errors wrap the backend response in data; ApiResponse also has data.
    if ("data" in error && error.data && typeof error.data === "object")
      return locationError(error.data);
    const details = "errors" in error ? error.errors : null;
    const messages =
      typeof details === "string"
        ? details
        : details && typeof details === "object"
          ? Object.values(details).flat().map(String).join(" ")
          : "";
    const message =
      "message" in error && typeof error.message === "string"
        ? error.message
        : customerErrorMessage(error);
    return [message, messages].filter(Boolean).join(" ");
  }
  return customerErrorMessage(error);
}

export function CustomerLocationTab({
  company,
  code,
  canMaintain,
  disabled,
}: {
  company: string;
  code: string;
  canMaintain: boolean;
  disabled: boolean;
}) {
  const [draft, setDraft] = useState(initialLocation);
  const [original, setOriginal] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LocationFieldErrors>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const selected = !!company && !!code;
  const locations = useGetCustomerLocationsQuery(
    { company, code },
    {
      skip: !selected,
      refetchOnMountOrArgChange: true,
    },
  );
  const [create] = useSaveCustomerLocationMutation();
  const [update] = useUpdateCustomerLocationMutation();
  const [remove] = useDeleteCustomerLocationMutation();
  const locked = !selected || !canMaintain || disabled || busy;

  async function write(row?: CustomerLocationResponse) {
    if (locked || submitting.current || (row && (locations.isFetching || locations.isError)))
      return;
    if (!row) {
      const validated = customerLocationSchema.safeParse({
        ...draft,
        company,
        code,
        location: original ?? draft.location,
      });
      const errors: LocationFieldErrors = {};
      if (!validated.success) {
        for (const issue of validated.error.issues) {
          const name = issue.path[0] as keyof LocationFieldErrors;
          errors[name] ??= issue.message;
        }
      }
      setFieldErrors(errors);
      if (!validated.success) {
        setError("");
        setNotice("");
        return;
      }
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const body = {
        company,
        description: draft.description,
        address1: draft.address1,
        address2: draft.address2,
        address3: draft.address3,
        address4: draft.address4,
        address5: draft.address5,
        country: draft.country,
        postalCode: draft.postalCode,
        salesPerson: draft.salesPerson,
        deliveryMode: draft.deliveryMode,
        email: draft.email,
        defaultLocation: draft.defaultLocation,
        inactive: draft.inactive,
        isFindStore: draft.isFindStore,
      };
      const response = row
        ? await remove({ company, code, location: row.location }).unwrap()
        : original !== null
          ? await update({ code, location: original, body }).unwrap()
          : await create({ ...body, code, location: draft.location, locMode: "new" }).unwrap();
      if (!response.success || response.data !== true) {
        setError(locationError(response));
        return;
      }
      if (!mounted.current) return;
      if (!row || original === row.location) {
        setDraft(initialLocation);
        setOriginal(null);
        setFieldErrors({});
      }
      setNotice(row ? "Location deleted." : "Location saved.");
      try {
        await locations.refetch().unwrap();
      } catch (failure) {
        if (mounted.current)
          setError("Changes saved, but refreshing locations failed. " + locationError(failure));
      }
    } catch (failure) {
      if (mounted.current) setError(locationError(failure));
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function field(name: keyof typeof initialLocation, label: string) {
    if (name === "country" || name === "salesPerson" || name === "deliveryMode") {
      return (
        <LocationLookup
          key={name}
          name={name}
          label={label}
          value={draft[name]}
          disabled={locked}
          validationError={fieldErrors[name]}
          onChange={(value) => setDraft({ ...draft, [name]: value })}
        />
      );
    }
    return (
      <div className="cm-field" key={name}>
        <label htmlFor={`location-${name}`}>{label}</label>
        <Input
          id={`location-${name}`}
          value={String(draft[name])}
          disabled={locked}
          maxLength={
            name in locationTextLimits
              ? locationTextLimits[name as keyof typeof locationTextLimits]
              : undefined
          }
          aria-invalid={!!fieldErrors[name]}
          aria-describedby={fieldErrors[name] ? `location-${name}-error` : undefined}
          readOnly={name === "location" && original !== null}
          onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
        />
        {fieldErrors[name] && (
          <span id={`location-${name}-error`} className="cm-error" role="alert">
            {fieldErrors[name]}
          </span>
        )}
      </div>
    );
  }

  return (
    <CustomerSection title="Location">
      {!selected && (
        <p className="cm-unavailable" role="status">
          Select a saved customer to maintain locations.
        </p>
      )}
      {error && (
        <p className="cm-error" role="alert">
          {error}
        </p>
      )}
      {fieldErrors.company && (
        <p className="cm-error" role="alert">
          {fieldErrors.company}
        </p>
      )}
      {fieldErrors.code && (
        <p className="cm-error" role="alert">
          {fieldErrors.code}
        </p>
      )}
      {notice && <p role="status">{notice}</p>}
      <div className="cm-grid">
        <div className="cm-column">
          {field("location", "Location")}
          {field("country", "Country")}
          {field("postalCode", "Postal Code")}
          {field("salesPerson", "Sales Person")}
          {field("deliveryMode", "Mode Of Delivery")}
          {field("description", "Description")}
        </div>
        <div className="cm-column">
          {field("address1", "Address 1")}
          {field("address2", "Address 2")}
          {field("address3", "Address 3")}
          {field("address4", "Address 4")}
          {field("address5", "Address 5")}
          {field("email", "Email")}
        </div>
      </div>
      <div className="cm-checks cm-location-checks">
        {(
          [
            ["defaultLocation", "Def Loc"],
            ["inactive", "Inactive"],
            ["isFindStore", "Find a Store"],
          ] as const
        ).map(([name, label]) => (
          <label className="cm-checkbox" key={name}>
            <input
              type="checkbox"
              checked={draft[name]}
              disabled={locked}
              aria-invalid={!!fieldErrors[name]}
              onChange={(event) => setDraft({ ...draft, [name]: event.target.checked })}
            />
            {label}
            {fieldErrors[name] && (
              <span className="cm-error" role="alert">
                {fieldErrors[name]}
              </span>
            )}
          </label>
        ))}
        <Button className="cm-save" type="button" disabled={locked} onClick={() => void write()}>
          Save
        </Button>
      </div>
      {locations.isError && (
        <p className="cm-error" role="alert">
          {locationError(locations.error)}
        </p>
      )}
      <TooltipProvider>
        <div
          className="cm-table-scroll cm-maintenance-table cm-location-table"
          role="region"
          aria-label="Customer locations"
          tabIndex={0}
        >
          <ResizableTable>
            <caption className="sr-only">Customer locations</caption>
            <colgroup>
              <col className="cm-location-action-column" />
              {columns.map(([key]) => (
                <col key={key} className={`cm-location-column-${key}`} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <ResizableTableHead scope="col">Action</ResizableTableHead>
                {columns.map(([key, label]) => (
                  <ResizableTableHead
                    key={key}
                    scope="col"
                    className={
                      ["defaultLocation", "inactive", "isFindStore"].includes(key)
                        ? "cm-boolean-cell"
                        : undefined
                    }
                  >
                    {label}
                  </ResizableTableHead>
                ))}
              </tr>
            </thead>
            <tbody
              aria-busy={locations.isFetching}
              data-state={
                locations.isError ? "error" : locations.isFetching ? "loading" : undefined
              }
            >
              {locations.currentData?.data?.map((row) => (
                <tr key={row.location} data-selected={original === row.location}>
                  <td className="cm-location-action-cell">
                    <div className="cm-row-actions">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="cm-row-edit"
                            aria-label={`Edit location ${row.location}`}
                            disabled={locked || locations.isFetching || locations.isError}
                            onClick={() => {
                              setDraft({ ...row });
                              setOriginal(row.location);
                              setError("");
                              setNotice("");
                              setFieldErrors({});
                            }}
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="cm-row-tooltip">Edit location</TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="cm-row-delete"
                            aria-label={`Delete location ${row.location}`}
                            disabled={locked || locations.isFetching || locations.isError}
                            onClick={() => void write(row)}
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent className="cm-row-tooltip">Delete location</TooltipContent>
                      </Tooltip>
                    </div>
                  </td>
                  {columns.map(([key]) => (
                    <td
                      key={key}
                      className={typeof row[key] === "boolean" ? "cm-boolean-cell" : undefined}
                    >
                      {typeof row[key] === "boolean" ? (row[key] ? "Yes" : "No") : row[key]}
                    </td>
                  ))}
                </tr>
              ))}
              {!locations.currentData?.data?.length && (
                <tr>
                  <td colSpan={16} className="cm-table-status" role="status">
                    {locations.isFetching
                      ? "Loading locations…"
                      : locations.isError
                        ? "Unable to load locations."
                        : selected
                          ? "No locations."
                          : "Select a saved customer."}
                  </td>
                </tr>
              )}
            </tbody>
          </ResizableTable>
        </div>
      </TooltipProvider>
    </CustomerSection>
  );
}
