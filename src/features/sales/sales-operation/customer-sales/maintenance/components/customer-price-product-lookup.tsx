import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { useGetCustomerPriceProductsQuery } from "../customer-price-api";
import type { CustomerPriceProductOption } from "../types/customer-price.types";
import { customerErrorMessage } from "../customer-maintenance-validation";
import { FloatingSelectMenu } from "@/components/ui/floating-select-menu";
import { ProductMaintenanceModal } from "../../product-maintenance/components/product-maintenance-modal";

type Props = {
  id?: string;
  label?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  activeOnly?: boolean;
  createInCompany?: string;
  value: string;
  productName: string;
  disabled: boolean;
  onSelect: (product: CustomerPriceProductOption | null) => void;
};

export function CustomerPriceProductLookup({
  value,
  productName,
  disabled,
  onSelect,
  id = "price-product",
  label = "Code",
  required = false,
  invalid = false,
  describedBy,
  activeOnly = false,
  createInCompany,
}: Props) {
  const listId = useId();
  const input = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const paging = useRef(false);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState({ search: "", pageNumber: 1 });
  const [loaded, setLoaded] = useState<{
    search: string;
    rows: CustomerPriceProductOption[];
    response?: unknown;
  }>({ search: "", rows: [] });
  const [active, setActive] = useState(-1);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery((previous) =>
        previous.search === search.trim() ? previous : { search: search.trim(), pageNumber: 1 },
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);
  const waiting = search.trim() !== query.search;
  const products = useGetCustomerPriceProductsQuery(query, { skip: disabled || !open || waiting });
  const page = !waiting && !products.isError ? products.currentData?.data : undefined;
  useEffect(() => {
    paging.current = false;
  }, [page, query.pageNumber]);
  // Accumulate only the current query response; old searches never enter this list.
  if (
    page &&
    page.pageNumber === query.pageNumber &&
    !disabled &&
    open &&
    loaded.response !== page
  ) {
    setLoaded((previous) => ({
      search: query.search,
      response: page,
      rows: [
        ...new Map(
          [
            ...(query.pageNumber > 1 && previous.search === query.search ? previous.rows : []),
            ...page.data.filter((row) => !activeOnly || row.obsolete === false),
          ].map((row) => [row.product, row]),
        ).values(),
      ],
    }));
  }
  const rows = waiting || loaded.search !== query.search ? [] : loaded.rows;
  const loading = waiting || products.isFetching;
  const menuOpen = open && !disabled;
  useEffect(() => {
    if (menuOpen && active >= 0)
      menu.current
        ?.querySelector<HTMLElement>(`[data-option-index="${active}"]`)
        ?.scrollIntoView({ block: "nearest" });
  }, [active, menuOpen]);
  function loadMore() {
    if (
      paging.current ||
      loading ||
      products.isError ||
      !page?.hasNextPage ||
      page.pageNumber !== query.pageNumber
    )
      return;
    paging.current = true;
    setQuery((previous) => ({ ...previous, pageNumber: previous.pageNumber + 1 }));
  }
  function show() {
    if (!disabled) {
      setOpen(true);
      setActive(-1);
    }
  }
  function close() {
    setOpen(false);
    setSearch("");
    setActive(-1);
  }
  function select(row: CustomerPriceProductOption | null) {
    if (disabled) return;
    onSelect(row);
    close();
  }
  return (
    <div className="cm-field cm-product-combobox">
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="co-required-mark" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      <div
        className="erp-search-select"
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null;
          if (!event.currentTarget.contains(next) && !menu.current?.contains(next)) close();
        }}
      >
        <div className="erp-search-select-control">
          <input
            ref={input}
            id={id}
            role="combobox"
            aria-label="Product"
            aria-required={required}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            autoComplete="off"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? listId : undefined}
            aria-autocomplete="list"
            aria-haspopup="listbox"
            aria-activedescendant={menuOpen && rows[active] ? `${listId}-${active}` : undefined}
            disabled={disabled}
            value={menuOpen ? search : value ? `${value} — ${productName}` : ""}
            placeholder={value ? `${value} — ${productName}` : "Select a product"}
            onFocus={show}
            onClick={() => {
              if (!open) show();
            }}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpen(true);
              setActive(-1);
              setQuery((previous) => ({ ...previous, pageNumber: 1 }));
              setLoaded({ search: event.target.value.trim(), rows: [] });
              paging.current = false;
              if (menu.current) menu.current.scrollTop = 0;
            }}
            onKeyDown={(event) => {
              if (disabled || event.nativeEvent.isComposing) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (!menuOpen) {
                  show();
                  return;
                }
                if (!rows.length) return;
                const next =
                  event.key === "ArrowDown"
                    ? Math.min(active + 1, rows.length - 1)
                    : active < 0
                      ? rows.length - 1
                      : Math.max(0, active - 1);
                setActive(next);
                if (event.key === "ArrowDown" && next === rows.length - 1) loadMore();
              } else if (event.key === "Enter" && menuOpen) {
                event.preventDefault();
                if (!waiting && rows[active]) select(rows[active]);
              } else if (event.key === "Escape" && menuOpen) {
                event.preventDefault();
                event.stopPropagation();
                close();
              } else if (event.key === "Tab") close();
            }}
          />
          {!!value && (
            <button
              type="button"
              className="erp-search-select-clear"
              aria-label="Clear Product"
              disabled={disabled}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                select(null);
                input.current?.focus();
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            className="erp-search-select-arrow"
            aria-label="Show Product options"
            disabled={disabled}
            tabIndex={-1}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (menuOpen) close();
              else {
                input.current?.focus();
                show();
              }
            }}
          >
            <ChevronDown size={16} aria-hidden="true" />
          </button>
        </div>
        {menuOpen && (
          <FloatingSelectMenu
            anchorRef={input}
            menuRef={menu}
            onDismiss={close}
            className="erp-search-select-menu"
            onScroll={(event) => {
              const target = event.currentTarget;
              if (target.scrollHeight - target.scrollTop - target.clientHeight < 48) loadMore();
            }}
          >
            <ul id={listId} role="listbox" aria-label="Products" aria-busy={loading}>
              {rows.map((row, index) => (
                <li
                  key={row.product}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={row.product === value}
                  data-option-index={index}
                  data-active={active === index}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => setActive(index)}
                  onClick={() => select(row)}
                >
                  <span>
                    {row.product} — {row.productName}
                  </span>
                  {row.product === value && <Check size={16} aria-hidden="true" />}
                </li>
              ))}
            </ul>
            {loading && (
              <div className="erp-search-select-message" role="status">
                Loading products...
              </div>
            )}
            {!waiting && products.isError && (
              <div className="erp-search-select-message cm-error" role="alert">
                {customerErrorMessage(products.error)}{" "}
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => void products.refetch()}
                >
                  Retry
                </button>
              </div>
            )}
            {!loading && !products.isError && !rows.length && (
              <div className="erp-search-select-message" role="status">
                No matching products.
                {createInCompany && (
                  <button
                    type="button"
                    disabled={disabled}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      close();
                      setCreating(true);
                    }}
                  >
                    Create Product
                  </button>
                )}
              </div>
            )}
            {!loading && !products.isError && page?.hasNextPage && (
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={loadMore}
              >
                Load more products
              </button>
            )}
          </FloatingSelectMenu>
        )}
      </div>
      {creating && createInCompany && (
        <ProductMaintenanceModal
          company={createInCompany}
          product=""
          onClose={() => setCreating(false)}
          onSaved={(_message, product) => {
            if (product.company !== createInCompany) return;
            if (activeOnly && product.obsolete !== false) {
              setCreating(false);
              return;
            }
            onSelect({
              company: product.company,
              product: product.product,
              productName: typeof product.productName === "string" ? product.productName : "",
              stockUnit: typeof product.stockUnit === "string" ? product.stockUnit : null,
              salesUnit: typeof product.salesUnit === "string" ? product.salesUnit : null,
              listPrice: typeof product.listPrice === "number" ? product.listPrice : null,
              obsolete: product.obsolete === true,
            });
            setCreating(false);
          }}
        />
      )}
    </div>
  );
}
