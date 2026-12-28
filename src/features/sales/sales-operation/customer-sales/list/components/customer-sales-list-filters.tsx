import { useEffect } from "react";
import { FilePlus2, Search } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { SearchableSelect } from "@/components/ui/searchable-select";

import { allowTokenIssuance } from "@/services/common/auth-token";

import type { CustomerSalesListState } from "../hooks/use-customer-sales-list";

import { OptionButton } from "./option-button";

type CustomerSalesListFiltersProps = Pick<
  CustomerSalesListState,
  | "period"
  | "setPeriod"
  | "applyFilters"
  | "transactionType"
  | "setTransactionType"
  | "customerCode"
  | "setCustomerCode"
  | "setCustomerSearch"
  | "searchText"
  | "setSearchText"
  | "invoiceStatus"
  | "setInvoiceStatus"
  | "rangeMode"
  | "setRangeMode"
  | "numberFrom"
  | "setNumberFrom"
  | "numberTo"
  | "setNumberTo"
  | "referenceFrom"
  | "setReferenceFrom"
  | "referenceTo"
  | "setReferenceTo"
  | "dateFrom"
  | "setDateFrom"
  | "dateTo"
  | "setDateTo"
  | "customers"
  | "customersError"
  | "isCustomersLoading"
  | "refetchCustomers"
  | "transactionTypes"
  | "transactionTypesError"
  | "isTransactionTypesLoading"
  | "refetchTransactionTypes"
>;

function getErrorMessage(error: unknown, subject: string): string {
  if (error && typeof error === "object" && "status" in error) {
    const typedError = error as {
      status: unknown;
      data?: {
        message?: string;
      };
    };

    if (typedError.status === "MVC_SESSION_EXPIRED") {
      return "Your MVC session expired. Returning to sign in.";
    }

    if (typedError.status === "API_TOKEN_REQUIRED") {
      return "API access expired or was rejected. Request a new access token.";
    }

    return typedError.data?.message ?? `Unable to load ${subject} (${String(typedError.status)}).`;
  }

  return `Unable to load ${subject}.`;
}

export function CustomerSalesListFilters({
  period,
  setPeriod,
  applyFilters,
  transactionType,
  setTransactionType,

  customerCode,
  setCustomerCode,
  setCustomerSearch,

  searchText,
  setSearchText,

  invoiceStatus,
  setInvoiceStatus,

  rangeMode,
  setRangeMode,

  numberFrom,
  setNumberFrom,
  numberTo,
  setNumberTo,

  referenceFrom,
  setReferenceFrom,
  referenceTo,
  setReferenceTo,

  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,

  customers,
  customersError,
  isCustomersLoading,
  refetchCustomers,

  transactionTypes,
  transactionTypesError,
  isTransactionTypesLoading,
  refetchTransactionTypes,
}: CustomerSalesListFiltersProps) {
  const navigate = useNavigate();
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "F3" &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !document.querySelector('[role="dialog"], [role="listbox"]')
      ) {
        event.preventDefault();
        navigate("/sales/customer-sales-order-new/add");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  return (
    <section className="customer-order-filter" aria-label="Sales order filters">
      <div className="erp-filter-top">
        <div className="erp-main-fields">
          {/* Transaction Type */}
          <div className="erp-field-row">
            <FieldLabel htmlFor="transaction-type">Type</FieldLabel>

            <SearchableSelect
              id="transaction-type"
              label="Type"
              clearable={false}
              value={transactionType}
              onValueChange={setTransactionType}
              options={transactionTypes}
              loading={isTransactionTypesLoading}
              disabled={
                isTransactionTypesLoading ||
                Boolean(transactionTypesError) ||
                !transactionTypes.length
              }
              placeholder="Select type"
            />
          </div>

          {/* Customer */}
          <div className="erp-field-row">
            <FieldLabel htmlFor="customer-filter">Customer</FieldLabel>

            <SearchableSelect
              id="customer-filter"
              label="Customer"
              clearable={false}
              value={customerCode}
              onValueChange={setCustomerCode}
              options={[
                { id: "all", text: "All customers" },
                ...customers.map((customer) => ({
                  id: customer.code,
                  text: customer.customerName,
                })),
              ]}
              onSearchChange={setCustomerSearch}
              serverSearch
              loading={isCustomersLoading}
              disabled={Boolean(customersError)}
              placeholder="Select Customer"
            />
          </div>

          {/* Search */}
          <div className="erp-field-row">
            <FieldLabel htmlFor="order-search">Search</FieldLabel>

            <div className="erp-search-control">
              <Search className="erp-search-icon" aria-hidden="true" />

              <Input
                id="order-search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search orders"
              />
            </div>
          </div>

          {/* Period */}
          <div className="erp-field-row">
            <FieldLabel htmlFor="period-filter">Period</FieldLabel>

            <SearchableSelect
              id="period-filter"
              label="Period"
              clearable={false}
              value={period || "custom"}
              onValueChange={(value) => setPeriod(value === "T-M" || value === "T-Y" ? value : "")}
              options={[
                { id: "T-M", text: "This Month" },
                { id: "T-Y", text: "This Year" },
                { id: "custom", text: "Custom/All" },
              ]}
            />
          </div>
        </div>

        {/* Invoice Status */}
        <div className="erp-status-area">
          <FieldLabel>Status</FieldLabel>

          <div className="erp-radio-group" role="group" aria-label="Invoice status">
            <OptionButton value="all" selectedValue={invoiceStatus} onChange={setInvoiceStatus}>
              All
            </OptionButton>

            <OptionButton
              value="invoiced"
              selectedValue={invoiceStatus}
              onChange={setInvoiceStatus}
            >
              Invoiced
            </OptionButton>

            <OptionButton
              value="not-invoiced"
              selectedValue={invoiceStatus}
              onChange={setInvoiceStatus}
            >
              Not Invoiced
            </OptionButton>
          </div>
        </div>
      </div>

      {/* Filter Range */}
      <div className="erp-range-area">
        <div className="erp-range-options" role="group" aria-label="Filter by">
          <OptionButton value="number" selectedValue={rangeMode} onChange={setRangeMode}>
            Number
          </OptionButton>

          <OptionButton value="reference" selectedValue={rangeMode} onChange={setRangeMode}>
            Reference
          </OptionButton>

          <OptionButton value="date" selectedValue={rangeMode} onChange={setRangeMode}>
            Date
          </OptionButton>
        </div>

        {period === "" && (
          <div className="erp-range-control">
            {/* From */}
            <div className="erp-range-input-group">
              <span className="erp-range-prefix">From</span>

              {rangeMode === "number" && (
                <Input
                  id="number-from"
                  type="text"
                  value={numberFrom}
                  onChange={(event) => setNumberFrom(event.target.value)}
                  placeholder="From number"
                  aria-label="From number"
                />
              )}

              {rangeMode === "reference" && (
                <Input
                  id="reference-from"
                  type="text"
                  value={referenceFrom}
                  onChange={(event) => setReferenceFrom(event.target.value)}
                  placeholder="From reference"
                  aria-label="From reference"
                />
              )}

              {rangeMode === "date" && (
                <Input
                  id="date-from"
                  type="date"
                  value={dateFrom}
                  onChange={(event) => setDateFrom(event.target.value)}
                  aria-label="From date"
                />
              )}
            </div>

            {/* To */}
            <div className="erp-range-input-group">
              <span className="erp-range-prefix">To</span>

              {rangeMode === "number" && (
                <Input
                  id="number-to"
                  type="text"
                  value={numberTo}
                  onChange={(event) => setNumberTo(event.target.value)}
                  placeholder="To number"
                  aria-label="To number"
                />
              )}

              {rangeMode === "reference" && (
                <Input
                  id="reference-to"
                  type="text"
                  value={referenceTo}
                  onChange={(event) => setReferenceTo(event.target.value)}
                  placeholder="To reference"
                  aria-label="To reference"
                />
              )}

              {rangeMode === "date" && (
                <Input
                  id="date-to"
                  type="date"
                  value={dateTo}
                  onChange={(event) => setDateTo(event.target.value)}
                  aria-label="To date"
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="erp-filter-actions">
        <Button size="sm" onClick={() => navigate("/sales/customer-sales-order-new/add")}>
          <FilePlus2 className="size-4" aria-hidden="true" />
          Add (F3)
        </Button>

        <Button type="button" size="sm" onClick={applyFilters}>
          <Search className="size-4" aria-hidden="true" />
          Filter
        </Button>
      </div>

      {/* Transaction Type Error */}
      {transactionTypesError && (
        <div className="erp-api-error" role="alert">
          <span>{getErrorMessage(transactionTypesError, "transaction types")}</span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              allowTokenIssuance();

              void refetchTransactionTypes();
            }}
          >
            Request access and retry
          </Button>
        </div>
      )}

      {/* Customer Error */}
      {customersError && (
        <div className="erp-api-error" role="alert">
          <span>{getErrorMessage(customersError, "customers")}</span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              allowTokenIssuance();

              void refetchCustomers();
            }}
          >
            Request access and retry
          </Button>
        </div>
      )}
    </section>
  );
}
