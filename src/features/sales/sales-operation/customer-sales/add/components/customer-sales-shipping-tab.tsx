import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import {
  shippingDate,
  shippingDateValue,
  shippingLimits,
  type ShippingField,
} from "../co-shipping";
import "../css/customer-sales-shipping.css";

const mainFields = [
  ["invoiceHeader", "Invoice Header"],
  ["portOfLoading", "Port of Loading"],
  ["portOfDischarge", "Port of Discharge"],
  ["vesselCarrier", "Vessel/Carrier"],
  ["importExportPermit", "Import/Export Permit"],
  ["hsCode", "HS Code"],
  ["containerNo", "Container/Seal No"],
  ["otherInformation", "Other Information"],
] as const;

export function CustomerSalesShippingTab({ salesOrder }: { salesOrder: CustomerSalesAddState }) {
  const shipping = salesOrder.shipping;
  const ready = shipping.status === "ready";
  const field = (
    key: ShippingField,
    label: string,
    className = "so-shipping-field",
    date = false,
  ) => {
    const error = salesOrder.saveErrors[`shipping.${key}`] ?? shipping.fieldErrors[key];
    const id = `so-shipping-${key}`;
    const raw = shipping.values[key];
    const props = {
      id,
      disabled: !ready || salesOrder.saving,
      "aria-invalid": !!error,
      "aria-describedby": error ? `${id}-error` : undefined,
    };
    const maxLength =
      key in shippingLimits ? shippingLimits[key as keyof typeof shippingLimits] : undefined;
    return (
      <label key={key} className={className} htmlFor={id}>
        <span>{label}</span>
        <div className="so-shipping-control">
          {key === "containerNo" || key === "otherInformation" ? (
            <textarea
              {...props}
              value={raw ?? ""}
              rows={key === "otherInformation" ? 4 : 2}
              maxLength={maxLength}
              onChange={(event) => shipping.change(key, event.target.value)}
            />
          ) : (
            <Input
              {...props}
              type={date ? "date" : "text"}
              maxLength={date ? undefined : maxLength}
              value={date ? shippingDate(raw) : (raw ?? "")}
              onChange={(event) =>
                shipping.change(
                  key,
                  date ? shippingDateValue(event.target.value) : event.target.value,
                )
              }
            />
          )}
          {date && raw && !shippingDate(raw) && (
            <small className="so-hint">
              Stored value: {raw}. Retained unless you select a date.
            </small>
          )}
          {error && (
            <span id={`${id}-error`} className="so-inline-error" role="alert">
              {error}
            </span>
          )}
        </div>
      </label>
    );
  };
  return (
    <div className="so-shipping" aria-busy={shipping.status === "loading"}>
      {(shipping.status === "loading" || shipping.status === "unopened") && (
        <p role="status">Loading shipping...</p>
      )}
      {shipping.status === "error" && (
        <div role="alert" className="so-inline-error">
          <p>{shipping.error}</p>
          <Button
            type="button"
            variant="outline"
            disabled={salesOrder.saving}
            onClick={() => void shipping.retry()}
          >
            Retry shipping
          </Button>
        </div>
      )}
      {salesOrder.saveErrors.shipping && (
        <p className="so-inline-error" role="alert">
          {salesOrder.saveErrors.shipping}
        </p>
      )}
      <div className="so-shipping-grid">
        <div className="so-shipping-main">
          {mainFields.map(([key, label]) => field(key, label))}
        </div>
        {(
          [
            ["consignee", "Consignee"],
            ["notifyingParty", "Notifying Party"],
          ] as const
        ).map(([prefix, title]) => (
          <section key={prefix} className="so-shipping-contact" aria-label={title}>
            <h3>{title}</h3>
            {([1, 2, 3, 4] as const).map((line) =>
              field(`${prefix}Address${line}`, `Address ${line}`, "so-shipping-contact-field"),
            )}
            {(["Attention", "Tel", "Fax"] as const).map((suffix) =>
              field(`${prefix}${suffix}`, suffix, "so-shipping-contact-field"),
            )}
          </section>
        ))}
      </div>
      <div className="so-shipping-dates">
        {field("requestorName", "Requestor Name")}
        {field("etd", "ETD", "so-shipping-field", true)}
        {field("ets", "ETS", "so-shipping-field", true)}
        {field("eta", "ETA", "so-shipping-field", true)}
      </div>
    </div>
  );
}
