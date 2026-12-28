import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { Pencil, Trash2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetSalesOrderCurrenciesQuery } from "../../add/customer-sales-add-api";
import { useGetProductMaintenanceLookupQuery } from "../../product-maintenance/product-maintenance-api";
import {
  useGetCustomerProductPricesQuery,
  useGetCustomerGroupPricesQuery,
  useCreateCustomerProductPriceMutation,
  useUpdateCustomerProductPriceMutation,
  useDeleteCustomerProductPriceMutation,
} from "../customer-price-api";
import type {
  CustomerPriceKey,
  CustomerProductPrice,
  CustomerProductPriceRequest,
} from "../types/customer-price.types";
import { customerErrorMessage } from "../customer-maintenance-validation";
import { CustomerPriceProductLookup } from "./customer-price-product-lookup";
import { CustomerSection } from "./customer-section";

const numbers = [
  ["sellingPrice", "Purchase Price"],
  ["lastSellPrice", "Last Price"],
  ["dealerPrice", "Dealer Price"],
  ["retailPrice", "Retail Price"],
  ["listPrice", "List Price"],
  ["promotionPrice", "Promotion Price"],
] as const;
const columns = [
  ["product", "Code"],
  ["productSubCode", "Subcode"],
  ["subcodeDescription", "Subcode Desc"],
  ["aliasCode", "Alias Code"],
  ["productName", "Product Name"],
  ["currency", "Curr"],
  ["uom", "UOM"],
  ...numbers,
] as const;
const empty = {
  product: "",
  productSubCode: "",
  subcodeDescription: "",
  aliasCode: "",
  productName: "",
  currency: "",
  uom: "",
  sellingPrice: "",
  lastSellPrice: "",
  dealerPrice: "",
  retailPrice: "",
  listPrice: "",
  promotionPrice: "",
};
type Draft = typeof empty;
function useDebounce(value: string) {
  const [result, setResult] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setResult(value.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [value]);
  return result;
}
function priceError(error: unknown): string {
  if (error && typeof error === "object") {
    const body =
      "data" in error && error.data && typeof error.data === "object" ? error.data : error;
    const status = "status" in error ? error.status : "statusCode" in body ? body.statusCode : "";
    const errors =
      "errors" in body && body.errors && typeof body.errors === "object"
        ? Object.values(body.errors).flat().map(String).join(" ")
        : "";
    return [status ? `(${String(status)})` : "", customerErrorMessage(body), errors]
      .filter(Boolean)
      .join(" ");
  }
  return customerErrorMessage(error);
}
function identity(row: CustomerPriceKey): CustomerPriceKey {
  return {
    company: row.company,
    code: row.code,
    product: row.product,
    currency: row.currency ?? "",
    productSubCode: row.productSubCode ?? "",
    uom: row.uom ?? "",
  };
}
export function CustomerPriceTab({
  company,
  code,
  canRead,
  canMaintain,
}: {
  company: string;
  code: string;
  canRead?: boolean;
  canMaintain: boolean;
}) {
  // The parent keys this editor by company/customer, discarding all local state on a change.
  const [draft, setDraft] = useState<Draft>(empty);
  const [editing, setEditing] = useState<CustomerPriceKey | null>(null);
  const [deleting, setDeleting] = useState<CustomerPriceKey | null>(null);
  const [search, setSearch] = useState("");
  const paginationKey = JSON.stringify([company, code, search]);
  const [pagination, setPagination] = useState({ key: paginationKey, page: 1, pageSize: 10 });
  const [currencySearch, setCurrencySearch] = useState("");
  const debounced = useDebounce(search);
  const currencyTerm = useDebounce(currencySearch);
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
  const selected = !!company && !!code;
  const prices = useGetCustomerProductPricesQuery(
    { company, code, search: debounced },
    { skip: !selected || !canRead, refetchOnMountOrArgChange: true },
  );
  const groups = useGetCustomerGroupPricesQuery(
    { company, code },
    { skip: !selected || !canRead, refetchOnMountOrArgChange: true },
  );
  const resultsReady =
    !prices.isFetching && !prices.isError && search.trim() === debounced && !!prices.currentData;
  const priceRows = resultsReady ? (prices.currentData?.data ?? []) : [];
  const totalRows = priceRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pagination.pageSize));
  const page =
    pagination.key !== paginationKey
      ? 1
      : resultsReady
        ? Math.min(pagination.page, totalPages)
        : pagination.page;
  // Reset scope changes immediately and retain the clamped page after a completed refetch.
  if (pagination.key !== paginationKey || page !== pagination.page) {
    setPagination({ ...pagination, key: paginationKey, page });
  }
  const firstRow = totalRows ? (page - 1) * pagination.pageSize + 1 : 0;
  const lastRow = Math.min(page * pagination.pageSize, totalRows);
  const visiblePrices = priceRows.slice(
    (page - 1) * pagination.pageSize,
    page * pagination.pageSize,
  );
  const locked = !selected || !canRead || !canMaintain || busy;
  const currencies = useGetSalesOrderCurrenciesQuery(
    { search: currencyTerm || undefined },
    { skip: locked || !!editing },
  );
  const units = useGetProductMaintenanceLookupQuery("unit", { skip: locked || !!editing });
  const [create] = useCreateCustomerProductPriceMutation();
  const [update] = useUpdateCustomerProductPriceMutation();
  const [remove] = useDeleteCustomerProductPriceMutation();
  const currencyError =
    currencies.error ??
    (currencies.currentData && !currencies.currentData.success
      ? currencies.currentData
      : undefined);
  function reset() {
    setDraft(empty);
    setEditing(null);
  }
  async function write(row?: CustomerPriceKey) {
    if (locked || submitting.current) return;
    if (!row && !draft.product) {
      setError("Select a product.");
      return;
    }
    const values: Record<string, number | null> = {};
    for (const [name] of numbers) {
      values[name] = draft[name].trim() === "" ? null : Number(draft[name]);
      if (!row && values[name] !== null && !Number.isFinite(values[name])) {
        setError("Enter valid prices.");
        return;
      }
    }
    const key = row ??
      editing ?? {
        company,
        code,
        product: draft.product,
        currency: draft.currency || "",
        productSubCode: draft.productSubCode || "",
        uom: draft.uom || "",
      };
    const body: CustomerProductPriceRequest = {
      ...key,
      aliasCode: draft.aliasCode,
      subcodeDescription: draft.subcodeDescription,
      sellingPrice: values.sellingPrice,
      lastSellPrice: values.lastSellPrice,
      dealerPrice: values.dealerPrice,
      retailPrice: values.retailPrice,
      listPrice: values.listPrice,
      promotionPrice: values.promotionPrice,
    };
    submitting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    setDeleting(null);
    try {
      const response = await (
        row ? remove(identity(row)) : editing ? update(body) : create(body)
      ).unwrap();
      if (!response.success || response.data !== true) throw response;
      if (!mounted.current) return;
      if (!row || (editing && JSON.stringify(identity(editing)) === JSON.stringify(identity(row))))
        reset();
      setNotice(row ? "Price deleted." : "Price saved.");
    } catch (failure) {
      if (mounted.current) setError(priceError(failure));
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  function field(name: keyof Draft, label: string, numeric = false, readOnly = false) {
    return (
      <div className="cm-field" key={name}>
        <label htmlFor={`price-${name}`}>{label}</label>
        <Input
          id={`price-${name}`}
          type={numeric ? "number" : "text"}
          step={numeric ? "any" : undefined}
          value={draft[name]}
          disabled={locked}
          readOnly={readOnly || (name === "productSubCode" && !!editing)}
          onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
        />
      </div>
    );
  }
  function edit(row: CustomerProductPrice) {
    const next = { ...empty };
    for (const name of Object.keys(next) as (keyof Draft)[])
      next[name] = row[name] == null ? "" : String(row[name]);
    setDraft(next);
    setEditing(identity({ ...row, company, code }));
    setError("");
    setNotice("");
  }
  if (canRead !== true)
    return (
      <p className="cm-unavailable" role="status">
        {canRead === false
          ? "Your MVC session explicitly denies customer pricing access (AccessCustomerPriceTable)."
          : "The MVC host has not supplied a valid boolean AccessCustomerPriceTable permission. Pricing is unavailable until permission data arrives."}
      </p>
    );
  return (
    <Tabs defaultValue="product">
      <TabsList aria-label="Customer price tabs">
        <TabsTrigger value="product">Product Price</TabsTrigger>
        <TabsTrigger value="group">Group Price</TabsTrigger>
      </TabsList>
      {!selected && (
        <p className="cm-unavailable" role="status">
          Select a saved customer and company to load or save prices.
        </p>
      )}
      {selected && !canMaintain && (
        <p className="cm-unavailable" role="status">
          You do not have permission to change customer prices.
        </p>
      )}
      <TabsContent forceMount value="product">
        <CustomerSection title="Price Product">
          {error && (
            <p className="cm-error" role="alert">
              {error}
            </p>
          )}
          {notice && <p role="status">{notice}</p>}
          <div className="cm-grid">
            <div className="cm-column">
              <CustomerPriceProductLookup
                value={draft.product}
                productName={draft.productName}
                disabled={locked || !!editing}
                onSelect={(product) => {
                  if (locked || editing) return;
                  setDraft((previous) => ({
                    ...previous,
                    product: product?.product ?? "",
                    productName: product?.productName ?? "",
                    uom: product ? (product.salesUnit ?? product.stockUnit ?? "") : "",
                  }));
                }}
              />
              {field("productSubCode", "Subcode")}
              {field("subcodeDescription", "Subcode Desc")}
              {field("aliasCode", "Alias Code")}
              {field("productName", "Product Name", false, true)}
              <div className="cm-field">
                <label htmlFor="price-currency">Curr</label>
                <SearchableSelect
                  id="price-currency"
                  label="Currency"
                  value={draft.currency}
                  options={
                    currencies.currentData?.success ? (currencies.currentData.data?.data ?? []) : []
                  }
                  disabled={locked || !!editing || !!currencyError}
                  loading={currencies.isFetching}
                  serverSearch
                  onSearchChange={setCurrencySearch}
                  onValueChange={(currency) => setDraft({ ...draft, currency })}
                />
                {!!currencyError && (
                  <span className="cm-error" role="alert">
                    {priceError(currencyError)}
                  </span>
                )}
              </div>
              {field("promotionPrice", "Promotion Price", true)}
            </div>
            <div className="cm-column">
              <div className="cm-field">
                <label htmlFor="price-uom">UOM</label>
                <SearchableSelect
                  id="price-uom"
                  label="UOM"
                  value={draft.uom}
                  options={units.currentData ?? []}
                  disabled={locked || !!editing || units.isError}
                  loading={units.isFetching}
                  onValueChange={(uom) => setDraft({ ...draft, uom })}
                />
                {units.isError && (
                  <span className="cm-error" role="alert">
                    {priceError(units.error)}
                  </span>
                )}
              </div>
              {numbers.slice(0, 5).map(([name, label]) => field(name, label, true))}
              <div className="cm-price-actions">
                <Button
                  type="button"
                  className="cm-save"
                  disabled={locked || !draft.product}
                  onClick={() => void write()}
                >
                  {busy ? "Saving…" : editing ? "Update Price" : "Save"}
                </Button>
                {editing && (
                  <Button type="button" variant="outline" disabled={busy} onClick={reset}>
                    Cancel Edit
                  </Button>
                )}
              </div>
            </div>
          </div>
          <div className="cm-price-search">
            <label htmlFor="cm-price-search">Search</label>
            <Input
              id="cm-price-search"
              placeholder="Product / Subcode / Subcode Desc"
              value={search}
              disabled={!selected}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          {prices.isError && (
            <p className="cm-error" role="alert">
              {priceError(prices.error)}{" "}
              <Button type="button" variant="outline" onClick={() => void prices.refetch()}>
                Retry
              </Button>
            </p>
          )}
          <TooltipProvider>
            <div
              className="cm-table-scroll cm-maintenance-table cm-price-table"
              role="region"
              aria-label="Customer product prices"
              tabIndex={0}
            >
              <ResizableTable>
                <thead>
                  <tr>
                    <ResizableTableHead scope="col" className="cm-action-cell">
                      Action
                    </ResizableTableHead>
                    {columns.map(([name, label]) => (
                      <ResizableTableHead
                        scope="col"
                        key={name}
                        className={
                          numbers.some(([key]) => key === name) ? "cm-number-cell" : undefined
                        }
                      >
                        {label}
                      </ResizableTableHead>
                    ))}
                  </tr>
                </thead>
                <tbody
                  aria-busy={prices.isFetching}
                  data-state={prices.isError ? "error" : prices.isFetching ? "loading" : undefined}
                >
                  {prices.isFetching || prices.isError || search.trim() !== debounced ? (
                    <tr>
                      <td colSpan={14} className="cm-table-status" role="status">
                        {prices.isError ? "Unable to load prices." : "Loading prices…"}
                      </td>
                    </tr>
                  ) : visiblePrices.length ? (
                    visiblePrices.map((row) => (
                      <tr
                        key={JSON.stringify(identity(row))}
                        data-selected={
                          !!editing &&
                          JSON.stringify(identity(row)) === JSON.stringify(identity(editing))
                        }
                      >
                        <td className="cm-action-cell">
                          <div className="cm-row-actions">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="cm-row-edit"
                                  disabled={locked}
                                  aria-label={`Edit price for ${row.product} ${row.productSubCode ?? ""} ${row.currency ?? ""} ${row.uom ?? ""}`}
                                  onClick={() => edit(row)}
                                >
                                  <Pencil aria-hidden="true" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="cm-row-tooltip">Edit price</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="cm-row-delete"
                                  disabled={locked}
                                  aria-label={`Delete price for ${row.product} ${row.productSubCode ?? ""} ${row.currency ?? ""} ${row.uom ?? ""}`}
                                  onClick={() => setDeleting(identity({ ...row, company, code }))}
                                >
                                  <Trash2 aria-hidden="true" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent className="cm-row-tooltip">
                                Delete price
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </td>
                        {columns.map(([name]) => (
                          <td
                            key={name}
                            className={
                              numbers.some(([key]) => key === name) ? "cm-number-cell" : undefined
                            }
                          >
                            {row[name] ?? ""}
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={14} className="cm-table-status" role="status">
                        {selected
                          ? "No matching records found."
                          : "Select a saved customer and company."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </ResizableTable>
            </div>
          </TooltipProvider>
          <footer className="cm-price-pagination border-border bg-table-header flex flex-wrap items-center justify-between gap-3 border-t px-3 py-3">
            <div className="flex flex-wrap items-center gap-3">
              <label htmlFor="cm-price-page-size">Rows per page</label>
              <select
                id="cm-price-page-size"
                className="border-input bg-card h-8 rounded border px-2"
                value={pagination.pageSize}
                onChange={(event) =>
                  setPagination({
                    key: paginationKey,
                    page: 1,
                    pageSize: Number(event.target.value),
                  })
                }
              >
                {[10, 20, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <span role="status">
                {resultsReady
                  ? `Showing ${firstRow}\u2013${lastRow} of ${totalRows}`
                  : prices.isError
                    ? "Unable to load prices."
                    : selected
                      ? "Loading prices..."
                      : "Showing 0\u20130 of 0"}
              </span>
            </div>
            <nav className="flex items-center gap-2" aria-label="Product price pagination">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!resultsReady || page <= 1}
                onClick={() => setPagination({ ...pagination, key: paginationKey, page: page - 1 })}
              >
                Previous
              </Button>
              <span>
                Page {page} of {resultsReady ? totalPages : "\u2014"}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!resultsReady || page >= totalPages}
                onClick={() => setPagination({ ...pagination, key: paginationKey, page: page + 1 })}
              >
                Next
              </Button>
            </nav>
          </footer>
        </CustomerSection>
      </TabsContent>
      <TabsContent forceMount value="group">
        <CustomerSection title="Group Price">
          {groups.isError && (
            <p className="cm-error" role="alert">
              {priceError(groups.error)}{" "}
              <Button type="button" variant="outline" onClick={() => void groups.refetch()}>
                Retry
              </Button>
            </p>
          )}
          <div
            className="cm-table-scroll cm-maintenance-table cm-group-price-table"
            role="region"
            aria-label="Customer group prices"
            tabIndex={0}
          >
            <ResizableTable>
              <thead>
                <tr>
                  {["Group Code", "Currency", "Purchase Price", "Last Purchase Price"].map(
                    (label) => (
                      <ResizableTableHead
                        scope="col"
                        key={label}
                        className={label.includes("Price") ? "cm-number-cell" : undefined}
                      >
                        {label}
                      </ResizableTableHead>
                    ),
                  )}
                </tr>
              </thead>
              <tbody
                aria-busy={groups.isFetching}
                data-state={groups.isError ? "error" : groups.isFetching ? "loading" : undefined}
              >
                {groups.isFetching || groups.isError ? (
                  <tr>
                    <td colSpan={4} className="cm-table-status" role="status">
                      {groups.isError ? "Unable to load group prices." : "Loading group prices…"}
                    </td>
                  </tr>
                ) : groups.currentData?.data?.length ? (
                  groups.currentData.data.map((row, index) => (
                    <tr key={JSON.stringify([row.group, row.currency, index])}>
                      <td>{row.group}</td>
                      <td>{row.currency}</td>
                      <td className="cm-number-cell">{row.purchasePrice ?? ""}</td>
                      <td className="cm-number-cell">{row.lastPurchasePrice ?? ""}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="cm-table-status" role="status">
                      {selected
                        ? "No matching records found."
                        : "Select a saved customer and company."}
                    </td>
                  </tr>
                )}
              </tbody>
            </ResizableTable>
          </div>
        </CustomerSection>
      </TabsContent>
      <ConfirmationDialog
        open={!!deleting}
        message={`Delete price for ${deleting?.product ?? ""}?`}
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) void write(deleting);
        }}
      />
    </Tabs>
  );
}
