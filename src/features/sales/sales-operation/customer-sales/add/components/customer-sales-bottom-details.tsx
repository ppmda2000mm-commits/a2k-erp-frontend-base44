import { RD } from "../co-footer";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/searchable-select";

import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";

import { Field } from "./field";

type CustomerSalesBottomDetailsProps = {
  salesOrder: CustomerSalesAddState;
};

export function CustomerSalesBottomDetails({ salesOrder }: CustomerSalesBottomDetailsProps) {
  const savedTotals = salesOrder.savedTotals;
  const showSavedTotals = !!savedTotals && !salesOrder.hasUnsavedChanges;
  return (
    <div className="so-bottom-grid">
      <div className="so-delivery">
        <Field label="Delivery To">
          <SearchableSelect
            key={salesOrder.customer}
            id="so-delivery"
            label="Delivery To"
            clearable={false}
            value={salesOrder.fields.location}
            onValueChange={(value) => {
              void salesOrder.selectDeliveryLocation(value);
            }}
            options={salesOrder.deliveryAddresses}
            onSearchChange={salesOrder.setDeliverySearch}
            serverSearch
            loading={
              salesOrder.deliveryAddressesQuery.isFetching ||
              salesOrder.lookupSearchPending.delivery
            }
            disabled={!salesOrder.customer || !salesOrder.deliveryCompanyAvailable}
            placeholder="Select Address"
          />
        </Field>
        {salesOrder.fields.city && (
          <Field label="Customer City">
            <output aria-label="Customer City">{salesOrder.fields.city}</output>
          </Field>
        )}
        {salesOrder.fields.location && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              void salesOrder.selectDeliveryLocation("");
            }}
          >
            Clear address
          </Button>
        )}

        {!salesOrder.deliveryCompanyAvailable ? (
          <p className="so-hint" role="status">
            Delivery addresses require the active company context.
          </p>
        ) : salesOrder.deliveryAddressesQuery.isFetching ? (
          <p className="so-hint" role="status">
            Loading addresses...
          </p>
        ) : salesOrder.deliveryAddressesQuery.isError ? (
          <div className="so-error" role="alert">
            Unable to load addresses.
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void salesOrder.deliveryAddressesQuery.refetch()}
            >
              Retry
            </Button>
          </div>
        ) : (
          salesOrder.customer &&
          !salesOrder.deliveryAddresses.length && (
            <p className="so-hint" role="status">
              No delivery addresses match your search.
            </p>
          )
        )}

        {salesOrder.deliveryDetailLoading && (
          <p className="so-hint" role="status">
            Loading delivery address...
          </p>
        )}

        {salesOrder.deliveryDetailError && (
          <div className="so-error" role="alert">
            {salesOrder.deliveryDetailError}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void salesOrder.selectDeliveryLocation(salesOrder.fields.location)}
            >
              Retry
            </Button>
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          size="sm"
          aria-expanded={salesOrder.deliveryOpen}
          aria-controls="so-delivery-info"
          onClick={() => salesOrder.setDeliveryOpen(!salesOrder.deliveryOpen)}
        >
          Additional Delivery Info
          <Plus />
        </Button>

        {salesOrder.deliveryOpen && (
          <div id="so-delivery-info" className="so-fields">
            {(
              [
                ["address1", "Address 1"],
                ["address2", "Address 2"],
                ["address3", "Address 3"],
                ["address4", "Address 4"],
                ["address5", "Address 5"],
                ["postalCode", "Postal Code"],
                ["deliveryCountry", "Country"],
              ] as const
            ).map(([field, label]) => (
              <Field key={field} label={label} name={field}>
                <Input
                  id={`so-delivery-${field}`}
                  value={salesOrder.fields[field]}
                  onChange={(event) => salesOrder.updateField(field, event.target.value)}
                />
              </Field>
            ))}
          </div>
        )}
      </div>

      <div className="so-fields">
        <Field label="M.O.D">
          <div>
            <SearchableSelect
              label="M.O.D"
              clearable={false}
              value={salesOrder.fields.mod}
              onValueChange={(value) => salesOrder.updateField("mod", value)}
              options={salesOrder.modesOfDelivery}
              onSearchChange={salesOrder.setModSearch}
              serverSearch
              loading={
                salesOrder.modesOfDeliveryQuery.isFetching || salesOrder.lookupSearchPending.mod
              }
              disabled={salesOrder.modesOfDeliveryQuery.isError}
              placeholder="Select delivery method"
            />

            {salesOrder.modesOfDeliveryQuery.isFetching ? (
              <p className="so-hint" role="status">
                Loading delivery methods...
              </p>
            ) : salesOrder.modesOfDeliveryQuery.isError ? (
              <div className="so-error" role="alert">
                Unable to load delivery methods.
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void salesOrder.modesOfDeliveryQuery.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : (
              !salesOrder.modesOfDelivery.length && (
                <p className="so-hint" role="status">
                  No delivery methods available.
                </p>
              )
            )}
          </div>
        </Field>

        {(
          [
            {
              field: "paymentTerm",
              label: "Payment Term",
              description: "payment terms",
              options: salesOrder.paymentTerms,
              query: salesOrder.paymentTermsQuery,
            },
            {
              field: "paymentMode",
              label: "Payment Mode",
              description: "payment modes",
              options: salesOrder.paymentModes,
              query: salesOrder.paymentModesQuery,
            },
          ] as const
        ).map(({ field, label, description, options, query }) => (
          <Field key={field} label={label}>
            <div>
              <SearchableSelect
                label={label}
                clearable={false}
                value={salesOrder.fields[field]}
                onValueChange={(value) => salesOrder.updateField(field, value)}
                options={options}
                onSearchChange={
                  field === "paymentTerm"
                    ? salesOrder.setPaymentTermSearch
                    : salesOrder.setPaymentModeSearch
                }
                serverSearch
                loading={query.isFetching || salesOrder.lookupSearchPending[field]}
                disabled={query.isError}
                placeholder={`Select ${label.toLowerCase()}`}
              />

              {query.isFetching ? (
                <p className="so-hint" role="status">
                  Loading {description}...
                </p>
              ) : query.isError ? (
                <div className="so-error" role="alert">
                  Unable to load {description}.
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void query.refetch()}
                  >
                    Retry
                  </Button>
                </div>
              ) : (
                !options.length && (
                  <p className="so-hint" role="status">
                    No {description} available.
                  </p>
                )
              )}
            </div>
          </Field>
        ))}
      </div>

      <div className="so-totals">
        <Field label="Sub Total">
          <output>
            {salesOrder.footerAmounts.subtotal == null ? "0" : RD(salesOrder.footerAmounts.subtotal, 2).toFixed(2)}
          </output>
        </Field>
        <Field label={savedTotals && salesOrder.hasUnsavedChanges ? "Tax (draft)" : "Tax"}>
          <output
            title={
              showSavedTotals && savedTotals.gstAmount == null
                ? "Stored GST amount is not supplied by GetSalesOrder."
                : undefined
            }
          >
            {showSavedTotals
              ? (savedTotals.gstAmount?.toFixed(2) ?? "0")
              : (salesOrder.footerAmounts.gstAmount?.toFixed(2) ?? "0")}
          </output>
        </Field>
        <Field label="GST Fixed">
          <Input
            aria-label="GST Fixed"
            type="number"
            step="any"
            value={salesOrder.fields.gstFixed}
            onChange={(e) => salesOrder.updateField("gstFixed", e.target.value)}
          />
        </Field>
        <Field label="Rounding Diff">
          <Input
            aria-label="Rounding Diff"
            type="number"
            step="any"
            value={salesOrder.fields.roundingDifference}
            onChange={(e) => salesOrder.updateField("roundingDifference", e.target.value)}
          />
        </Field>
        <Field label="Total Less Tax">
          <output>
            {salesOrder.footerAmounts.totalLessTax == null ? "0" : RD(salesOrder.footerAmounts.totalLessTax, 2).toFixed(2)}
          </output>
        </Field>
        <Field
          label={
            savedTotals && salesOrder.hasUnsavedChanges ? "Bill Amount (draft)" : "Bill Amount"
          }
        >
          <output>
            {showSavedTotals
              ? (savedTotals.billAmount?.toFixed(2) ?? "0")
              : (salesOrder.footerAmounts.displayedBillAmount?.toFixed(2) ?? "0")}
          </output>
        </Field>
        {savedTotals && salesOrder.hasUnsavedChanges && (
          <Field label="Saved Bill Amount">
            <output>{savedTotals.billAmount.toFixed(2)}</output>
          </Field>
        )}

      </div>
    </div>
  );
}
