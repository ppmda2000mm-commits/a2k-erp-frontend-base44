import { Field } from "./field";
import { LogOut } from "lucide-react";
import { formatOptionLabel, matchesOption } from "@/components/ui/option-label";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CommonSelect } from "@/services/common/base-api";
import { useGetCustomerMaintenanceLookupQuery } from "../../maintenance/customer-maintenance-api";
import { useProductModalViewport as useMvcVisibleViewport } from "../../product-maintenance/hooks/use-product-modal-viewport";
import {
  useGetAdditionalHeaderWarehousesQuery,
  useGetSalesOrderPdsuOptionsQuery,
} from "../customer-sales-add-api";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import type { SalesOrderFields } from "../types/customer-sales-add.types";
import "../css/additional-header-info.css";

function PdsuSelect({
  name,
  label,
  salesOrder,
}: {
  name: "pdsu1" | "pdsu2" | "pdsu3" | "pdsu4";
  label: string;
  salesOrder: CustomerSalesAddState;
}) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedOption, setSelectedOption] = useState<CommonSelect | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search), 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const query = useGetSalesOrderPdsuOptionsQuery(
    { field: name },
    { skip: !salesOrder.additionalHeaderOpen },
  );
  const allOptions = query.currentData?.data?.data ?? [];
  const options = allOptions.filter((option) => matchesOption(option, debouncedSearch));
  const value = salesOrder.fields[name];
  const selected =
    allOptions.find((option) => option.id === value) ??
    (selectedOption?.id === value ? selectedOption : null);
  const loading = search !== debouncedSearch || query.isFetching;
  const listId = `ahi-${name}-options`;
  const close = () => {
    setOpen(false);
    setSearch("");
    setActiveIndex(-1);
  };
  const choose = (option: CommonSelect) => {
    setSelectedOption(option);
    salesOrder.updateField(name, option.id);
    close();
  };
  return (
    <Field name={name} label={label}>
      <div
        className="ahi-combobox"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        <Input
          id={`ahi-${name}`}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={
            open && !loading && !query.isError && options[activeIndex]
              ? `${listId}-${activeIndex}`
              : undefined
          }
          autoComplete="off"
          placeholder={`Select ${label}`}
          value={open ? search : formatOptionLabel(value, selected?.text)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onChange={(event) => {
            if (selected) setSelectedOption(selected);
            setSearch(event.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape" && open) {
              event.preventDefault();
              event.stopPropagation();
              close();
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              setOpen(true);
              if (!loading && !query.isError && options.length) {
                const next =
                  event.key === "ArrowDown"
                    ? Math.min(activeIndex + 1, options.length - 1)
                    : activeIndex < 0
                      ? options.length - 1
                      : Math.max(activeIndex - 1, 0);
                setActiveIndex(next);
                document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: "nearest" });
              }
            } else if (event.key === "Enter" && open) {
              event.preventDefault();
              if (!loading && !query.isError && options[activeIndex]) choose(options[activeIndex]);
            }
          }}
        />
        {open && (
          <div className="ahi-combobox-menu">
            <div id={listId} role="listbox" aria-label={label} aria-busy={loading}>
              {!loading &&
                !query.isError &&
                options.map((option, index) => (
                  <div
                    key={option.id}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={option.id === value}
                    className={
                      index === activeIndex ? "ahi-combobox-option active" : "ahi-combobox-option"
                    }
                    onMouseDown={(event) => event.preventDefault()}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={() => choose(option)}
                  >
                    {formatOptionLabel(option.id, option.text)}
                  </div>
                ))}
            </div>
            {loading ? (
              <p className="ahi-unavailable" role="status">
                Loading {label}...
              </p>
            ) : query.isError ? (
              <div role="alert">
                Unable to load {label}.
                <button type="button" className="ahi-retry" onClick={() => void query.refetch()}>
                  Retry {label}
                </button>
              </div>
            ) : (
              !options.length && (
                <p className="ahi-unavailable" role="status">
                  No {label.toLowerCase()} options match your search.
                </p>
              )
            )}
          </div>
        )}
      </div>
    </Field>
  );
}

export function AdditionalHeaderInfoDialog({ salesOrder }: { salesOrder: CustomerSalesAddState }) {
  const viewport = useMvcVisibleViewport();
  const deliveryTerms = useGetCustomerMaintenanceLookupQuery({
    field: "deliveryTerm",
  });
  const countries = useGetCustomerMaintenanceLookupQuery({ field: "country" });
  const warehouses = useGetAdditionalHeaderWarehousesQuery();
  const close = () => salesOrder.setAdditionalHeaderOpen(false);
  const { fields, updateField } = salesOrder;
  const lookup = (
    name: keyof SalesOrderFields,
    label: string,
    options: CommonSelect[],
    loading: boolean,
    error: boolean,
    retry: () => void,
  ) => (
    <Field name={name} label={label}>
      <Select
        value={fields[name]}
        onValueChange={(value) => updateField(name, value)}
        disabled={loading || error}
      >
        <SelectTrigger id={"ahi-" + name}>
          <SelectValue
            placeholder={loading ? "Loading?" : error ? "Unable to load" : "Select " + label}
          />
        </SelectTrigger>
        <SelectContent className="ahi-select-menu">
          {[
            ...new Map(
              options.filter((option) => option.id).map((option) => [option.id, option]),
            ).values(),
          ].map((option) => (
            <SelectItem key={option.id} value={option.id} optionText={option.text} />
          ))}
          {!options.length && <div className="p-2">No options available</div>}
        </SelectContent>
      </Select>
      {error && (
        <button type="button" className="ahi-retry" onClick={retry}>
          Retry {label}
        </button>
      )}
    </Field>
  );
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        className="ahi-dialog"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          document.getElementById("so-additional-header")?.focus();
        }}
        style={{
          left: viewport ? viewport.left + viewport.width / 2 : "50%",
          top: viewport ? viewport.top + viewport.height / 2 : "50%",
          width: viewport ? Math.min(900, viewport.width * 0.96) : "min(900px, 96vw)",
          maxHeight: viewport ? viewport.height * 0.96 : "96dvh",
          visibility: viewport && (!viewport.width || !viewport.height) ? "hidden" : undefined,
        }}
      >
        <header data-dialog-drag-handle="" className="ahi-header">
          <DialogTitle>Additional Header Info</DialogTitle>
          <DialogDescription className="sr-only">
            Additional sales order header fields. Values remain in the order draft when closed.
          </DialogDescription>
        </header>
        <div className="ahi-body">
          <div className="ahi-grid">
            {lookup(
              "deliveryTerm",
              "Del Term",
              deliveryTerms.data ?? [],
              deliveryTerms.isLoading,
              deliveryTerms.isError,
              () => {
                void deliveryTerms.refetch();
              },
            )}
            {lookup(
              "indicativeWarehouse",
              "Indicative WH",
              warehouses.data?.success ? (warehouses.data.data?.data ?? []) : [],
              warehouses.isLoading,
              warehouses.isError || warehouses.data?.success === false,
              () => {
                void warehouses.refetch();
              },
            )}
            {lookup(
              "deliveryCountry",
              "Country",
              countries.data ?? [],
              countries.isLoading,
              countries.isError,
              () => {
                void countries.refetch();
              },
            )}
            <Field name="leadTime" label="Lead Time">
              <Input
                id="ahi-leadTime"
                value={fields.leadTime}
                onChange={(event) => updateField("leadTime", event.target.value)}
              />
            </Field>
            <Field name="contact" label="Contact">
              <Input
                id="ahi-contact"
                value={fields.contact}
                onChange={(event) => updateField("contact", event.target.value)}
              />
            </Field>
          </div>
          <section className="ahi-section" aria-label="PDSU">
            <span className="ahi-label">PDSU</span>
            <div className="ahi-grid">
              {(
                [
                  ["pdsu1", "Project"],
                  ["pdsu2", "Department"],
                  ["pdsu3", "Section"],
                  ["pdsu4", "Unit"],
                ] as const
              ).map(([name, label]) => (
                <PdsuSelect key={name} name={name} label={label} salesOrder={salesOrder} />
              ))}
            </div>
          </section>
          <section className="ahi-section ahi-narrations">
            <Field name="narration" label="Narration">
              <textarea
                id="ahi-narration"
                rows={3}
                value={fields.narration}
                onChange={(event) => updateField("narration", event.target.value)}
              />
            </Field>
            <Field name="tranNarration" label="Tran Narration">
              <textarea
                id="ahi-tranNarration"
                rows={3}
                value={fields.tranNarration}
                onChange={(event) => updateField("tranNarration", event.target.value)}
              />
            </Field>
          </section>
        </div>
        <footer className="ahi-footer">
          <Button type="button" onClick={close}>
            <LogOut />
            Close
          </Button>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
