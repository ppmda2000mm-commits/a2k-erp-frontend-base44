import { Download, FileSpreadsheet, Search, SearchX, Trash2, Upload } from "lucide-react";
import { useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CODE_BADGE_CLASS,
  CodeNameSelect,
} from "@/purchase/supplier-maintenance/components/code-name-select";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import {
  ACTION_CODE_OPTIONS,
  MOCK_PRODUCTS,
  PRICE_LOCATION_CURRENCY_OPTIONS,
  PRICE_LOCATION_UOM_OPTIONS,
  PRODUCT_SUBCODE_OPTIONS,
  type MockProduct,
} from "@/purchase/supplier-maintenance/data/price-location-options";
import type { SupplierProductPrice } from "@/purchase/supplier-maintenance/types/price-location.types";

type ProductPriceField =
  | "purchasePrice"
  | "lastPurchasePrice"
  | "dealerPrice"
  | "retailPrice"
  | "listPrice"
  | "promoPrice";

const PRICE_COLUMNS: { key: ProductPriceField; label: string }[] = [
  { key: "purchasePrice", label: "Purchase Price" },
  { key: "lastPurchasePrice", label: "Last Purchase Price" },
  { key: "dealerPrice", label: "Dealer Price" },
  { key: "retailPrice", label: "Retail Price" },
  { key: "listPrice", label: "List Price" },
  { key: "promoPrice", label: "Promo Price" },
];

const TABLE_HEAD_CLASS =
  "text-table-header-text bg-table-header border-border border-b px-2 py-2.5 text-left text-[11px] font-semibold tracking-[0.07em] whitespace-nowrap uppercase";

type SupplierProductPricingSectionProps = {
  products: SupplierProductPrice[];
  onAddProduct: (product: MockProduct) => void;
  onRemoveProduct: (id: string) => void;
  onUpdateProduct: (id: string, key: keyof SupplierProductPrice, value: string) => void;
  onChangeProductSubCode: (id: string, subCode: string) => void;
};

function PriceInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Input
      type="number"
      inputMode="decimal"
      min="0"
      step="0.01"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      placeholder="0.00"
      className="h-8 w-[116px] px-2 text-right tabular-nums"
    />
  );
}

function matchesSearch(values: string[], query: string) {
  return values.some((value) => value.toLocaleLowerCase().includes(query));
}

export function SupplierProductPricingSection({
  products,
  onAddProduct,
  onRemoveProduct,
  onUpdateProduct,
  onChangeProductSubCode,
}: SupplierProductPricingSectionProps) {
  const message = useAppMessage();
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleProducts = normalizedSearch
    ? products.filter((product) =>
        matchesSearch(
          [product.productCode, product.subCode, product.aliasCode, product.productName],
          normalizedSearch,
        ),
      )
    : products;
  const catalogMatches = normalizedSearch
    ? MOCK_PRODUCTS.filter((product) =>
        matchesSearch(
          [product.code, product.subCode, product.aliasCode, product.name],
          normalizedSearch,
        ),
      )
    : [];

  return (
    <SupplierFormSection
      title="Product Pricing"
      description="Maintain supplier-specific product pricing. Use the mock product catalog search to add pricing rows."
      actions={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              message.info(
                "Excel Template is a preview placeholder. No template file was downloaded.",
              )
            }
          >
            <FileSpreadsheet />
            Excel Template
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              message.info(
                "Excel Import is a preview placeholder. No supplier pricing data was imported.",
              )
            }
          >
            <Upload />
            Excel Import
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              message.info(
                "Excel Export is a preview placeholder. No supplier pricing data was exported.",
              )
            }
          >
            <Download />
            Excel Export
          </Button>
        </>
      }
    >
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-md">
          <Search
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden="true"
          />
          <Input
            id="supplier-product-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product, subcode, or description..."
            aria-label="Search product, subcode, or description"
            className="pl-9"
          />
        </div>
        <p className="text-muted-foreground text-xs">
          Search the mock catalog to add products, or filter the pricing rows below.
        </p>
      </div>

      {normalizedSearch ? (
        <div className="border-border bg-section-surface mb-3 rounded-[6px] border p-2">
          <div className="mb-1 flex items-center justify-between px-1">
            <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.08em] uppercase">
              Mock Product Catalog
            </p>
            <span className="text-muted-foreground text-[11px]">
              {catalogMatches.length} match{catalogMatches.length === 1 ? "" : "es"}
            </span>
          </div>
          {catalogMatches.length > 0 ? (
            <ul className="max-h-52 space-y-1 overflow-y-auto">
              {catalogMatches.map((product) => {
                const added = products.some((row) => row.productCode === product.code);
                return (
                  <li
                    key={product.code}
                    className="border-border bg-card flex flex-wrap items-center gap-2 rounded-[4px] border px-2 py-1.5"
                  >
                    <span className={CODE_BADGE_CLASS}>{product.code}</span>
                    <span className="text-muted-foreground text-[11px] tabular-nums">
                      {product.subCode}
                    </span>
                    <span className="text-foreground min-w-0 flex-1 truncate text-xs font-medium">
                      {product.name}
                    </span>
                    <span className="text-muted-foreground hidden text-[11px] sm:inline">
                      {product.aliasCode}
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      variant={added ? "outline" : "default"}
                      disabled={added}
                      onClick={() => onAddProduct(product)}
                      className="h-7 px-2 text-[11px]"
                      aria-label={
                        added ? `${product.name} already added` : `Add ${product.name}`
                      }
                    >
                      {added ? "Added" : "Add"}
                    </Button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-muted-foreground px-1 py-2 text-xs">
              No mock products match your search.
            </p>
          )}
        </div>
      ) : null}

      <div className="border-border overflow-x-auto rounded-[6px] border">
        <table className="w-full min-w-[1900px] border-collapse text-sm">
          <thead>
            <tr>
              <th className={`${TABLE_HEAD_CLASS} w-[52px] min-w-[52px] text-center`}>Action</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[190px]`}>Action Code</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[210px]`}>Product Sub Code</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[130px]`}>Alias Code</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[230px]`}>Product Name</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[170px]`}>Currency</th>
              <th className={`${TABLE_HEAD_CLASS} min-w-[150px]`}>UOM</th>
              {PRICE_COLUMNS.map((column) => (
                <th
                  key={column.key}
                  className={`${TABLE_HEAD_CLASS} min-w-[128px] text-right`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {visibleProducts.map((product) => (
              <tr key={product.id} className="hover:bg-table-row-hover transition-colors">
                <td className="px-2 py-2 text-center align-middle">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    onClick={() => onRemoveProduct(product.id)}
                    aria-label={`Remove ${product.productName}`}
                    title="Remove product pricing"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </td>
                <td className="px-2 py-2 align-middle">
                  <CodeNameSelect
                    id={`product-action-${product.id}`}
                    value={product.actionCode}
                    options={ACTION_CODE_OPTIONS}
                    onValueChange={(value) => onUpdateProduct(product.id, "actionCode", value)}
                    placeholder="Select action code"
                    searchable
                  />
                </td>
                <td className="px-2 py-2 align-middle">
                  <CodeNameSelect
                    id={`product-subcode-${product.id}`}
                    value={product.subCode}
                    options={PRODUCT_SUBCODE_OPTIONS}
                    valueKey="code"
                    onValueChange={(value) => onChangeProductSubCode(product.id, value)}
                    placeholder="Select sub code"
                    searchable
                  />
                </td>
                <td className="text-foreground/80 px-2 py-2 align-middle text-xs whitespace-nowrap">
                  {product.aliasCode || "—"}
                </td>
                <td className="px-2 py-2 align-middle">
                  <span
                    className="text-foreground block max-w-[240px] truncate text-[13px] font-medium"
                    title={product.productName}
                  >
                    {product.productName}
                  </span>
                </td>
                <td className="px-2 py-2 align-middle">
                  <CodeNameSelect
                    id={`product-currency-${product.id}`}
                    value={product.currency}
                    options={PRICE_LOCATION_CURRENCY_OPTIONS}
                    onValueChange={(value) => onUpdateProduct(product.id, "currency", value)}
                    placeholder="Currency"
                    searchable
                  />
                </td>
                <td className="px-2 py-2 align-middle">
                  <CodeNameSelect
                    id={`product-uom-${product.id}`}
                    value={product.uom}
                    options={PRICE_LOCATION_UOM_OPTIONS}
                    onValueChange={(value) => onUpdateProduct(product.id, "uom", value)}
                    placeholder="UOM"
                    searchable
                  />
                </td>
                {PRICE_COLUMNS.map((column) => (
                  <td key={column.key} className="px-2 py-2 text-right align-middle">
                    <PriceInput
                      label={`${product.productName} ${column.label}`}
                      value={product[column.key]}
                      onChange={(value) => onUpdateProduct(product.id, column.key, value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
            {visibleProducts.length === 0 ? (
              <tr className="hover:bg-transparent">
                <td colSpan={13} className="px-4 py-12 text-center whitespace-normal">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <span className="border-border bg-muted grid size-10 place-items-center rounded-full border">
                      <SearchX className="text-muted-foreground size-5" aria-hidden="true" />
                    </span>
                    <p className="text-foreground text-sm font-semibold">
                      {normalizedSearch
                        ? "No product pricing matches your search"
                        : "No product pricing yet"}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      {normalizedSearch
                        ? "Adjust the search or add a matching product from the catalog above."
                        : "Search the mock product catalog above to add pricing rows for this supplier."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </SupplierFormSection>
  );
}
