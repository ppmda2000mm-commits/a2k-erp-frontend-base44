import { useEffect, useState } from "react";

import {
  useGetCustomersQuery,
  useGetSalesOrdersQuery,
  useGetTransactionTypesQuery,
} from "../customer-sales-list-api";

import type {
  InvoiceStatus,
  RangeMode,
  Period,
  SalesOrdersQuery,
  SalesOrderListingSnapshot,
} from "../types/customer-sales-list.types";

export function useCustomerSalesList(initial?: SalesOrderListingSnapshot) {
  /*
   * Transaction Type
   */
  const [transactionType, setTransactionType] = useState(initial?.transactionType ?? "CO");

  /*
   * Customer
   */
  const [customerCode, setCustomerCode] = useState(initial?.customerCode ?? "all");
  const [customerSearch, setCustomerSearch] = useState(initial?.customerSearch ?? "");
  const [debouncedCustomerSearch, setDebouncedCustomerSearch] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedCustomerSearch(customerSearch.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [customerSearch]);

  /*
   * Search
   */
  const [searchText, setSearchText] = useState(initial?.searchText ?? "");

  /*
   * Invoice Status
   */
  const [invoiceStatus, setInvoiceStatus] = useState<InvoiceStatus>(
    initial?.invoiceStatus ?? "all",
  );

  /*
   * Range Mode
   */
  const [rangeMode, updateRangeMode] = useState<RangeMode>(initial?.rangeMode ?? "number");

  /*
   * Number Range
   */
  const [numberFrom, setNumberFrom] = useState(initial?.numberFrom ?? "");

  const [numberTo, setNumberTo] = useState(initial?.numberTo ?? "");

  /*
   * Reference Range
   */
  const [referenceFrom, setReferenceFrom] = useState(initial?.referenceFrom ?? "");

  const [referenceTo, setReferenceTo] = useState(initial?.referenceTo ?? "");

  /*
   * Date Range
   */
  const [dateFrom, setDateFrom] = useState(initial?.dateFrom ?? "");

  const [dateTo, setDateTo] = useState(initial?.dateTo ?? "");

  /*
   * Customer API
   */
  const {
    data: customersResponse,
    error: customersError,
    isFetching: isCustomersFetching,
    refetch: refetchCustomers,
  } = useGetCustomersQuery({
    search: debouncedCustomerSearch,
    pageNumber: 1,
    pageSize: 100,
    sortBy: "code",
    sortDirection: "asc",
  });

  const isCustomersLoading =
    isCustomersFetching || customerSearch.trim() !== debouncedCustomerSearch;
  const customers = customersError ? [] : (customersResponse?.data?.data ?? []);

  /*
   * Transaction Type API
   */
  const {
    data: transactionTypesResponse,
    error: transactionTypesError,
    isLoading: isTransactionTypesLoading,
    refetch: refetchTransactionTypes,
  } = useGetTransactionTypesQuery("CO");

  const transactionTypes = transactionTypesResponse?.data ?? [];

  const [period, updatePeriod] = useState<Period>(initial?.period ?? "T-M");
  const clearRanges = () => {
    setNumberFrom("");
    setNumberTo("");
    setReferenceFrom("");
    setReferenceTo("");
    setDateFrom("");
    setDateTo("");
  };
  const setPeriod = (value: Period) => {
    updatePeriod(value);
    clearRanges();
  };
  const setRangeMode = (value: RangeMode) => {
    updateRangeMode(value);
    clearRanges();
  };

  // Only applied filters drive the request; draft edits must not affect paging.
  const [query, setQuery] = useState<SalesOrdersQuery>(
    initial?.query ?? {
      pageNumber: 1,
      pageSize: 10,
      transactionType: "CO",
      search: "",
      customer: "",
      filterType: "number",
      from: "",
      to: "",
      status: "1",
      period: "T-M",
      sortBy: "TrnNo",
      sortDirection: "desc",
    },
  );
  const {
    currentData: salesOrdersResponse,
    error: salesOrdersError,
    isFetching: isSalesOrdersLoading,
    refetch: refetchSalesOrders,
  } = useGetSalesOrdersQuery(query, { refetchOnMountOrArgChange: true });
  const pagination = salesOrdersError ? undefined : salesOrdersResponse?.data;
  const salesOrders = pagination?.data ?? [];
  const applyFilters = () => {
    const ranges = {
      number: [numberFrom, numberTo],
      reference: [referenceFrom, referenceTo],
      date: [dateFrom, dateTo], // Native date inputs supply yyyy-MM-dd.
    };
    const next: SalesOrdersQuery = {
      ...query,
      pageNumber: 1,
      transactionType,
      search: searchText,
      customer: customerCode === "all" ? "" : customerCode,
      filterType: rangeMode,
      period,
      from: period === "" ? ranges[rangeMode][0] : "",
      to: period === "" ? ranges[rangeMode][1] : "",
      status: invoiceStatus === "all" ? "1" : invoiceStatus === "invoiced" ? "2" : "3",
    };
    if (JSON.stringify(next) === JSON.stringify(query)) void refetchSalesOrders();
    else setQuery(next);
  };
  const setPage = (pageNumber: number) => setQuery((current) => ({ ...current, pageNumber }));
  const setPageSize = (pageSize: number) =>
    setQuery((current) => ({ ...current, pageSize, pageNumber: 1 }));
  const setSort = (sortBy: string) =>
    setQuery((current) => ({
      ...current,
      pageNumber: 1,
      sortBy,
      sortDirection: current.sortBy === sortBy && current.sortDirection === "desc" ? "asc" : "desc",
    }));

  return {
    listingSnapshot: {
      transactionType,
      customerCode,
      customerSearch,
      searchText,
      invoiceStatus,
      rangeMode,
      period,
      numberFrom,
      numberTo,
      referenceFrom,
      referenceTo,
      dateFrom,
      dateTo,
      query,
    } satisfies SalesOrderListingSnapshot,
    period,
    setPeriod,
    applyFilters,
    query,
    pagination,
    salesOrdersError,
    isSalesOrdersLoading,
    refetchSalesOrders,
    setPage,
    setPageSize,
    setSort,
    /*
     * Transaction Type
     */
    transactionType,
    setTransactionType,

    /*
     * Customer
     */
    customerCode,
    setCustomerCode,
    setCustomerSearch,

    /*
     * Search
     */
    searchText,
    setSearchText,

    /*
     * Status
     */
    invoiceStatus,
    setInvoiceStatus,

    /*
     * Range Mode
     */
    rangeMode,
    setRangeMode,

    /*
     * Number
     */
    numberFrom,
    setNumberFrom,
    numberTo,
    setNumberTo,

    /*
     * Reference
     */
    referenceFrom,
    setReferenceFrom,
    referenceTo,
    setReferenceTo,

    /*
     * Date
     */
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,

    /*
     * Customer API
     */
    customers,
    customersError,
    isCustomersLoading,
    refetchCustomers,

    /*
     * Transaction Type API
     */
    transactionTypes,
    transactionTypesError,
    isTransactionTypesLoading,
    refetchTransactionTypes,

    /*
     * Sales Orders
     */
    salesOrders,
  };
}

export type CustomerSalesListState = ReturnType<typeof useCustomerSalesList>;
