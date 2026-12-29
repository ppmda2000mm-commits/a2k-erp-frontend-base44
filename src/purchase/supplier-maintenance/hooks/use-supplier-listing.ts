import { useEffect, useMemo, useState } from "react";

import { SUPPLIER_RECORDS } from "../data/supplier-mock-data";
import type { Supplier, SupplierFilters } from "../types/supplier-maintenance.types";

export const SUPPLIER_PAGE_SIZES = [10, 25, 50, 100];

export const DEFAULT_SUPPLIER_FILTERS: SupplierFilters = {
  code: "",
  description: "",
  shortName: "",
  group: "",
  status: "Active",
};

/** Prototype only: the mock listing has no network latency, so a short delay shows the loading state. */
const INITIAL_LOAD_DELAY_MS = 350;

function containsText(value: string, term: string) {
  return value.toLocaleLowerCase().includes(term);
}

function filterSuppliers(records: Supplier[], filters: SupplierFilters) {
  const code = filters.code.trim().toLocaleLowerCase();
  const description = filters.description.trim().toLocaleLowerCase();
  const shortName = filters.shortName.trim().toLocaleLowerCase();

  return records.filter(
    (supplier) =>
      (!code || containsText(supplier.code, code)) &&
      (!description || containsText(supplier.name, description)) &&
      (!shortName || containsText(supplier.shortName, shortName)) &&
      (!filters.group || supplier.group === filters.group) &&
      (filters.status === "All" || supplier.status === filters.status),
  );
}

export function useSupplierListing() {
  const [filters, setFilters] = useState<SupplierFilters>(DEFAULT_SUPPLIER_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), INITIAL_LOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredSuppliers = useMemo(() => filterSuppliers(SUPPLIER_RECORDS, filters), [filters]);

  const totalRows = filteredSuppliers.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const currentPage = Math.min(page, totalPages);
  const rows = useMemo(
    () => filteredSuppliers.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredSuppliers, currentPage, pageSize],
  );

  const setFilter = <Key extends keyof SupplierFilters>(key: Key, value: SupplierFilters[Key]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const resetFilters = () => {
    setFilters(DEFAULT_SUPPLIER_FILTERS);
    setPage(1);
  };

  const changePageSize = (size: number) => {
    setPageSize(size);
    setPage(1);
  };

  const toggleSupplierSelection = (supplier: Supplier) => {
    setSelectedSupplier((current) => (current?.id === supplier.id ? null : supplier));
  };

  const isFiltered =
    filters.code.trim() !== "" ||
    filters.description.trim() !== "" ||
    filters.shortName.trim() !== "" ||
    filters.group !== "" ||
    filters.status !== DEFAULT_SUPPLIER_FILTERS.status;

  return {
    filters,
    setFilter,
    resetFilters,
    isFiltered,
    rows,
    totalRows,
    page: currentPage,
    pageSize,
    setPage,
    changePageSize,
    isLoading,
    selectedSupplier,
    toggleSupplierSelection,
    clearSelection: () => setSelectedSupplier(null),
  };
}

export type SupplierListing = ReturnType<typeof useSupplierListing>;
