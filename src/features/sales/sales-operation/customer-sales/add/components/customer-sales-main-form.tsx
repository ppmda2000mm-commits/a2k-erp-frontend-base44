import { Plus } from "lucide-react";
import { LoadQuotationDialog } from "./load-quotation-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";

import { DeliveryDateControl, type DeliveryDateUpdate } from "./delivery-date-control";

import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";

import { AdditionalHeaderInfoDialog } from "./additional-header-info-dialog";
import { Field } from "./field";
import { headerLimits } from "../co-validation";
import { useCoFormSettings } from "../co-form-settings";

type CustomerSalesMainFormProps = {
  salesOrder: CustomerSalesAddState;
  deliveryDateUpdate?: DeliveryDateUpdate;
};

export function CustomerSalesMainForm({
  salesOrder,
  deliveryDateUpdate,
}: CustomerSalesMainFormProps) {
  const { visible } = useCoFormSettings();
  const handleCustomerChange = (code: string) => {
    salesOrder.selectCustomer(code);
  };

  const input = (
    key: keyof typeof salesOrder.fields,
    label: string,
    placeholder = "Enter locally",
    inputType = "text",
  ) => (
    <Input
      aria-label={label}
      aria-invalid={!!salesOrder.saveErrors[key]}
      aria-describedby={salesOrder.saveErrors[key] ? "co-header-" + key + "-error" : undefined}
      type={inputType}
      maxLength={headerLimits[key]}
      step={inputType === "number" ? "any" : undefined}
      value={salesOrder.fields[key]}
      placeholder={placeholder}
      onChange={(event) => salesOrder.updateField(key, event.target.value)}
    />
  );

  return (
    <>
      <div className="so-form-grid">
        <div className="so-fields">
          <Field label="Type" error={salesOrder.saveErrors.type} errorId="co-header-type-error">
            <SearchableSelect
              label="Type"
              clearable={false}
              invalid={!!salesOrder.saveErrors.type}
              describedBy={salesOrder.saveErrors.type ? "co-header-type-error" : undefined}
              value={salesOrder.type}
              onValueChange={salesOrder.setType}
              options={salesOrder.types}
              loading={salesOrder.typesQuery.isFetching}
              disabled={salesOrder.typesQuery.isFetching || !salesOrder.types.length}
              placeholder="Select type"
            />
          </Field>

          <Field
            label="Customer"
            error={salesOrder.saveErrors.customer}
            errorId="co-header-customer-error"
          >
            <div className="so-customer-control">
              <SearchableSelect
                id="so-customer"
                label="Customer"
                clearable={false}
                invalid={!!salesOrder.saveErrors.customer}
                describedBy={
                  salesOrder.saveErrors.customer ? "co-header-customer-error" : undefined
                }
                value={salesOrder.customer}
                onValueChange={handleCustomerChange}
                options={salesOrder.customers.map((item) => ({
                  id: item.code,
                  text: item.customerName,
                }))}
                onSearchChange={salesOrder.setCustomerSearch}
                serverSearch
                loading={
                  salesOrder.customersQuery.isFetching || salesOrder.lookupSearchPending.customer
                }
                placeholder="Select customer"
              />
            </div>
          </Field>

          <Field label="Sales Person">
            <div className="so-customer-control">
              <SearchableSelect
                id="so-salesperson"
                label="Sales Person"
                clearable={false}
                value={salesOrder.salesPerson}
                onValueChange={salesOrder.setSalesPerson}
                options={salesOrder.salesPersons}
                onSearchChange={salesOrder.setSalesPersonSearch}
                serverSearch
                loading={
                  salesOrder.salesPersonsQuery.isFetching ||
                  salesOrder.lookupSearchPending.salesPerson
                }
                placeholder="Select sales person"
              />
            </div>
          </Field>

          <Field
            label="Currency"
            error={salesOrder.saveErrors.currency}
            errorId="co-header-currency-error"
          >
            <SearchableSelect
              label="Currency"
              clearable={false}
              invalid={!!salesOrder.saveErrors.currency}
              describedBy={salesOrder.saveErrors.currency ? "co-header-currency-error" : undefined}
              value={salesOrder.fields.currency}
              onValueChange={salesOrder.selectCurrency}
              options={salesOrder.currencies}
              onSearchChange={salesOrder.setCurrencySearch}
              serverSearch
              loading={
                salesOrder.currenciesQuery.isFetching || salesOrder.lookupSearchPending.currency
              }
              placeholder="Select currency"
            />
          </Field>

          <Field label="Narration">
            <textarea
              aria-label="Narration"
              value={salesOrder.fields.narration}
              onChange={(event) => salesOrder.updateField("narration", event.target.value)}
              placeholder="Order notes"
            />
          </Field>
        </div>

        <div className="so-fields">
          <Field
            label="Doc No."
            error={salesOrder.saveErrors.docNo}
            errorId="co-header-docNo-error"
          >
            {input("docNo", "Doc No.", "Assigned on save", "text")}
          </Field>

          <Field
            label="Cust PO"
            error={salesOrder.saveErrors.custPo}
            errorId="co-header-custPo-error"
          >
            {input("custPo", "Cust PO", "Customer purchase order")}
          </Field>

          <Field
            label="Exchange Rate"
            error={salesOrder.saveErrors.exchangeRate}
            errorId="co-header-exchangeRate-error"
          >
            {input("exchangeRate", "Exchange Rate", "Enter exchange rate", "number")}
          </Field>
        </div>

        <div className="so-fields">
          <Field label="Date" error={salesOrder.saveErrors.date} errorId="co-header-date-error">
            {input("date", "Date", "", "date")}
          </Field>

          <Field
            label="Delivery Date"
            error={salesOrder.saveErrors.deliveryDate}
            errorId="co-header-deliveryDate-error"
          >
            <DeliveryDateControl
              value={salesOrder.fields.deliveryDate}
              onChange={(value) => salesOrder.updateField("deliveryDate", value)}
              transactionNumber={salesOrder.savedOrder?.header.transactionNumber}
              update={deliveryDateUpdate}
              onError={salesOrder.deliveryDateError}
            />
          </Field>
          <div className="so-flags">
            {(
              [
                ["taxInclusive", "Tax Inclusive"],
                ["b2b", "B2B"],
                ["notify", "Notify"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} hidden={!visible(key)}>
                <input
                  type="checkbox"
                  role="switch"
                  checked={salesOrder.flags[key]}
                  onChange={(event) =>
                    salesOrder.setFlags((previous) => ({
                      ...previous,
                      [key]: event.target.checked,
                    }))
                  }
                />

                {label}
              </label>
            ))}
          </div>

          <div className="so-actions so-form-actions">
            <Button
              id="so-additional-header"
              hidden={!visible("additionalButton")}
              size="sm"
              variant="outline"
              onClick={() => salesOrder.setAdditionalHeaderOpen(true)}
            >
              <Plus />
              Additional
            </Button>

            <Button
              hidden={!visible("loadQuotationButton")}
              size="sm"
              disabled={salesOrder.saving || !salesOrder.editorAccess.canWrite || salesOrder.type !== "CO"}
              onClick={salesOrder.quotation.show}
            >
              Load Quotation
            </Button>
          </div>
        </div>
      </div>

      {(salesOrder.typesQuery.isError ||
        salesOrder.customersQuery.isError ||
        salesOrder.typesQuery.data?.success === false ||
        salesOrder.customersQuery.data?.success === false) && (
        <div className="so-error" role="alert">
          Unable to load{" "}
          {salesOrder.typesQuery.isError || salesOrder.typesQuery.data?.success === false
            ? "transaction types"
            : "customers"}
          . Check your session and try again.
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              void salesOrder.typesQuery.refetch();
              void salesOrder.customersQuery.refetch();
            }}
          >
            Retry
          </Button>
        </div>
      )}

      {!salesOrder.customersQuery.isFetching &&
        !salesOrder.customersQuery.isError &&
        salesOrder.customersQuery.data?.success &&
        !salesOrder.customers.length && (
          <p role="status" className="so-hint">
            No customers match your search.
          </p>
        )}

      {salesOrder.quotation.open && <LoadQuotationDialog salesOrder={salesOrder} />}
      {salesOrder.additionalHeaderOpen && <AdditionalHeaderInfoDialog salesOrder={salesOrder} />}
      {salesOrder.customerSearchHasNoMatches && (
        <Button type="button" variant="outline" onClick={salesOrder.createCustomer}>
          Create Customer
        </Button>
      )}

      {salesOrder.notice && (
        <div role="status" className="so-notice">
          {salesOrder.notice}

          <Button size="sm" variant="ghost" onClick={() => salesOrder.setNotice("")}>
            Dismiss
          </Button>
        </div>
      )}
    </>
  );
}
