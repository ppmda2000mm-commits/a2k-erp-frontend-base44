import { useEffect, useRef, useState, type ReactNode } from "react";
import { LogOut, Save, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { useGetSalesOrderCurrenciesQuery } from "../../add/customer-sales-add-api";
import { customerErrorMessage } from "../../maintenance/customer-maintenance-validation";
import {
  buildProductUpdate,
  newProductValues,
  productContractIssues,
} from "../product-maintenance-validation";
import {
  useCreateMaintenanceProductMutation,
  useGetMaintenanceProductQuery,
  useLazyGetMaintenanceProductQuery,
  useUpdateMaintenanceProductMutation,
  useGetProductMaintenanceLookupQuery,
  type ProductLookup,
} from "../product-maintenance-api";
import { useProductModalViewport } from "../hooks/use-product-modal-viewport";
import "../css/product-maintenance.css";
import type { ProductDetail } from "../types/product-maintenance.types";

function productError(error: unknown): string {
  if (!error || typeof error !== "object") return customerErrorMessage(error);
  const body = "data" in error && error.data && typeof error.data === "object" ? error.data : error;
  const message =
    "message" in body && typeof body.message === "string"
      ? body.message
      : customerErrorMessage(body);
  const details = "errors" in body ? body.errors : null;
  const status = "status" in error ? String(error.status) : "";
  return [
    status,
    message,
    typeof details === "string"
      ? details
      : details && typeof details === "object"
        ? Object.values(details).flat().join(" ")
        : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="pm-section" aria-label={title}>
      <h3>{title}</h3>
      <div className="pm-section-body">{children}</div>
    </section>
  );
}

function Lookup({
  name,
  label,
  field,
  value,
  onChange,
}: {
  name: string;
  label: string;
  field: ProductLookup;
  value: string;
  onChange: (value: string) => void;
}) {
  const query = useGetProductMaintenanceLookupQuery(field);
  return (
    <div className="pm-field">
      <label htmlFor={"pm-" + name}>{label}</label>
      <div className="min-w-0">
        <SearchableSelect
          id={"pm-" + name}
          label={label}
          value={value}
          options={query.currentData ?? []}
          loading={query.isFetching}
          disabled={query.isError}
          onValueChange={onChange}
        />
        {query.isError && (
          <button type="button" className="pm-retry" onClick={() => void query.refetch()}>
            Retry {label}
          </button>
        )}
      </div>
    </div>
  );
}
function CurrencyLookup({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setTerm(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const query = useGetSalesOrderCurrenciesQuery({ search: term || undefined });
  return (
    <div className="pm-field">
      <label htmlFor="pm-currency">Currency</label>
      <SearchableSelect
        id="pm-currency"
        label="Currency"
        value={value}
        options={query.currentData?.success ? (query.currentData.data?.data ?? []) : []}
        serverSearch
        onSearchChange={setSearch}
        loading={query.isFetching}
        onValueChange={onChange}
      />
      {query.isError && <span className="pm-error">{customerErrorMessage(query.error)}</span>}
    </div>
  );
}

export function ProductMaintenanceModal({
  onClose,
  company,
  product = "",
  onSaved,
}: {
  onClose: () => void;
  company?: string;
  product?: string;
  onSaved: (message: string, product: ProductDetail) => void;
}) {
  const [edits, setEdits] = useState<Record<string, string | boolean>>({});
  const [newCode, setNewCode] = useState("");
  const [identity, setIdentity] = useState(product);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState("");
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
  const editing = !!identity;
  const query = useGetMaintenanceProductQuery(
    { company: company ?? "", product: identity },
    {
      skip: !company || !identity,
      refetchOnMountOrArgChange: true,
    },
  );
  const [reload] = useLazyGetMaintenanceProductQuery();
  const [createProduct] = useCreateMaintenanceProductMutation();
  const [updateProduct] = useUpdateMaintenanceProductMutation();
  const detail =
    query.currentData?.success &&
    query.currentData.data?.company === company &&
    query.currentData.data?.product === identity
      ? query.currentData.data
      : undefined;
  const base: Record<string, unknown> = editing ? (detail ?? {}) : newProductValues();
  const draft: Record<string, string> = Object.fromEntries(
    Object.entries({ ...base, ...edits }).map(([key, value]) => [
      key,
      typeof value === "string" || typeof value === "number" ? String(value) : "",
    ]),
  );
  draft.product = editing ? identity : newCode;
  if (!editing)
    for (const key of Object.keys(base)) {
      if (!(key in edits)) draft[key] = "";
    }
  draft.product = editing ? identity : newCode;
  const attributes: Record<string, boolean> = Object.fromEntries(
    Object.entries({ ...base, ...edits }).filter(([, value]) => typeof value === "boolean"),
  ) as Record<string, boolean>;
  const viewport = useProductModalViewport();
  const contractIssues = detail ? productContractIssues(detail) : [];
  const unavailable = !company
    ? "Saving is unavailable: active company is missing."
    : editing && query.isError
      ? "Full product details could not be loaded. Retry before updating."
      : editing && !detail
        ? "Full product details must load before updating."
        : contractIssues.length
          ? "Product GET contract is incomplete. Required fields: " + contractIssues.join(", ")
          : "";
  const close = () => {
    if (!submitting.current) onClose();
  };
  const update = (name: string, value: string) => {
    if (name === "product") {
      if (!editing) setNewCode(value);
    } else setEdits((previous) => ({ ...previous, [name]: value }));
    setNotice("");
  };
  const save = async () => {
    if (unavailable || !company || busy || submitting.current || query.isFetching) return;
    setError("");
    let values;
    try {
      if (!draft.product.trim()) throw new Error("Product Code is required.");
      values = buildProductUpdate(base, edits);
    } catch (failure) {
      setError(productError(failure));
      return;
    }
    const code = editing ? identity : newCode.trim();
    submitting.current = true;
    setBusy(true);
    setNotice("");
    let written = false;
    try {
      const response = editing
        ? await updateProduct({ company, product: code, body: values }).unwrap()
        : await createProduct({ company, product: code, ...values }).unwrap();
      if (!response.success || response.data === false) throw response;
      written = true;
      if (!mounted.current) return;
      const message = editing ? "Product updated successfully." : "Product created successfully.";
      // A confirmed create must not be repeated if the follow-up GET fails.
      setIdentity(code);
      const refreshed = await reload({ company, product: code }, false).unwrap();
      if (
        !refreshed.success ||
        !refreshed.data ||
        refreshed.data.company !== company ||
        refreshed.data.product !== code
      )
        throw new Error("The saved product could not be reloaded.");
      if (!mounted.current) return;
      onSaved(message, refreshed.data);
    } catch (failure) {
      if (mounted.current)
        setError((written ? "Product saved, but refreshing failed. " : "") + productError(failure));
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  };

  const input = (name: string, label: string, numeric = false, readOnly = false) => (
    <div className="pm-field" key={name}>
      <label htmlFor={"pm-" + name}>{label}</label>
      <Input
        id={"pm-" + name}
        type={numeric ? "number" : "text"}
        step={numeric ? "any" : undefined}
        readOnly={readOnly || (name === "product" && editing)}
        value={draft[name] ?? ""}
        onChange={(event) => update(name, event.target.value)}
        aria-label={readOnly && base[name] == null ? label + " (not supplied)" : undefined}
      />
    </div>
  );

  const lookup = (name: string, label: string, field: ProductLookup) => (
    <Lookup
      key={name}
      name={name}
      label={label}
      field={field}
      value={draft[name] ?? ""}
      onChange={(value) => update(name, value)}
    />
  );

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <DialogContent
          className="pm-dialog"
          onInteractOutside={(event) => event.preventDefault()}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            document.getElementById("so-product-maintenance")?.focus();
          }}
          style={{
            left: viewport ? viewport.left + viewport.width / 2 : "50%",
            top: viewport ? viewport.top + viewport.height / 2 : "50%",
            width: viewport
              ? viewport.width * (expanded ? 0.98 : 0.92)
              : expanded
                ? "98vw"
                : "92vw",
            maxWidth: expanded ? "none" : "1540px",
            height: viewport
              ? viewport.height * (expanded ? 0.98 : 0.9)
              : expanded
                ? "98dvh"
                : "90dvh",
            visibility:
              (window.parent !== window && !viewport) ||
              (viewport && (!viewport.width || !viewport.height))
                ? "hidden"
                : undefined,
          }}
        >
          <header data-dialog-drag-handle="" className="pm-header">
            <DialogTitle>Product & Service Maintenance</DialogTitle>
            <DialogDescription className="sr-only">
              Enter product details, classification, units, pricing, and attributes.
            </DialogDescription>
          </header>

          <div className="pm-body">
            {notice && <p role="status">{notice}</p>}
            {editing && query.isFetching && <p role="status">Loading product details...</p>}
            {editing && !query.isFetching && (!detail || query.isError) && (
              <p role="alert" className="pm-error">
                {productError(
                  query.error ?? {
                    message:
                      "Full product detail was not returned. Create mode is unavailable for this product.",
                  },
                )}{" "}
                <Button type="button" onClick={() => void query.refetch()} disabled={!company}>
                  Retry product
                </Button>
              </p>
            )}
            {error && (
              <p role="alert" className="pm-error">
                {error}
              </p>
            )}

            <fieldset
              className="pm-form-fields"
              disabled={busy || (editing && (!detail || query.isFetching))}
            >
              <div className="pm-top">
                <div className="pm-identity">
                  <div className="pm-code-description">
                    {input("product", "Product Code")}
                    {input("productName", "Description")}
                  </div>

                  {input("otherDescription", "Other Description")}

                  <div className="pm-field">
                    <label htmlFor="pm-remarks">Notes</label>
                    <textarea
                      id="pm-remarks"
                      value={draft.remarks ?? ""}
                      onChange={(event) => update("remarks", event.target.value)}
                      rows={2}
                    />
                  </div>
                </div>

                <div>
                  {input("weight", "Weight", true)}
                  {input("volume", "Volume", true)}
                  {input("barcode", "Bar Code")}
                </div>
              </div>

              <div className="pm-columns">
                <div className="pm-column">
                  <Section title="Product Classification">
                    {lookup("type", "Type", "type")}
                    {lookup("accountGroup", "Account Group", "accountGroup")}
                    {lookup("group", "Group", "group")}
                    {lookup("usage", "Usage", "usage")}
                    {lookup("brand", "Brand", "brand")}
                    {lookup("model", "Model", "model")}
                    {lookup("made", "Made", "made")}
                    {lookup("size", "Size", "size")}
                    {lookup("abc", "ABC", "abc")}
                    {input("packInfo", "Pack Info")}
                  </Section>

                  <Section title="Product Costing">
                    {lookup("costType", "Cost Type", "costType")}
                    {input("standardCost", "Standard", true)}
                    {input("weightedCost", "W/Average", true, true)}
                  </Section>
                </div>

                <div className="pm-column">
                  <Section title="Unit Of Measure">
                    {lookup("stockUnit", "Stock", "unit")}
                    {lookup("purchaseUnit", "Purchase", "unit")}
                    {lookup("salesUnit", "Sales", "unit")}
                    {lookup("biggestUnit", "Biggest Unit", "unit")}
                  </Section>

                  <Section title="Pricing Information">
                    <CurrencyLookup
                      value={draft.currency ?? ""}
                      onChange={(value) => update("currency", value)}
                    />
                    {input("listPrice", "List Price", true)}
                    {input("retailPrice", "Retail Price", true)}
                    {input("minimumPrice", "Min Price", true)}
                    {input("lastSellingPrice", "Last Selling", true)}
                    {input("purchasePrice", "Purchase Price", true)}
                    {input("lastPurchase", "Last Purchase", true, true)}
                  </Section>
                </div>

                <div className="pm-column">
                  <Section title="Quantities Available">
                    {input("onHand", "On Hand", true, true)}
                    {input("onPurchase", "On Purchase", true, true)}
                    {input("onOrder", "On Order", true, true)}
                  </Section>

                  <Section title="Other Information">
                    {input("minStockLevel", "Min Stock Level", true)}
                    {input("maxStockLevel", "Max Stock Lev", true)}
                    {input("reorderLevel", "Reorder Lev", true)}
                    {input("reorderQuantity", "Reorder Qty", true)}
                  </Section>

                  <Section title="Attribute">
                    <div className="pm-attributes">
                      {[
                        ["isLotItem", "Lot Item"],
                        ["isUid", "Unique ID Item"],
                        ["serialType", "Serialized Item"],
                        ["trackWarranty", "Track Warranty"],
                      ].map(([name, label]) => (
                        <label key={name}>
                          <input
                            type="checkbox"
                            checked={attributes[name] === true}
                            disabled={name === "trackWarranty"}
                            onChange={(event) =>
                              setEdits((previous) => ({
                                ...previous,
                                [name]: event.target.checked,
                              }))
                            }
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                  </Section>
                </div>
              </div>
            </fieldset>
          </div>

          <footer className="pm-footer">
            <Button
              type="button"
              aria-pressed={expanded}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? <ZoomOut /> : <ZoomIn />}
              {expanded ? "Zoom Out" : "Zoom In"}
            </Button>

            <p id="pm-save-unavailable">{unavailable}</p>

            <div>
              <Button
                type="button"
                disabled={!!unavailable || busy || query.isFetching}
                onClick={() => void save()}
                aria-describedby="pm-save-unavailable"
              >
                <Save />
                {busy ? "Saving..." : editing ? "Update Product" : "Create Product"}
              </Button>

              <Button type="button" disabled={busy} onClick={close}>
                <LogOut />
                Exit
              </Button>
            </div>
          </footer>
        </DialogContent>
      </Dialog>
    </>
  );
}
