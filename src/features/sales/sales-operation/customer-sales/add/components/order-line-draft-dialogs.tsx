import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageModal, PageModalContent } from "@/features/common/page-modal/page-modal";
import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useProductModalViewport } from "../../product-maintenance/hooks/use-product-modal-viewport";
import {
  calculateOrderLineDraft,
  discountFromValue,
  getOrderLineErrors,
  isOrderLineRequired,
  orderLineFieldKey,
  type OrderLineErrors,
} from "../order-line-draft";
import type { OrderLineDetails, OrderLineDraft } from "../types/customer-sales-add.types";
import type { CoCalculationSettings } from "../co-totals";

import { focusLineField } from "./order-line-focus";
import { RequiredMark, RequiredNote, FieldError } from "./order-line-validation";

export type LineDialogKind =
  "descriptions" | "prices" | "memo" | "information" | "alias" | "warranty";
export function OrderLineDraftDialogs({
  kind,
  draft,
  onChange,
  onClose,
  onCancel,
  onRestoreFocus,
  validationRequested = false,
  calculationSettings,
  readOnlyReferences = false,
}: {
  readOnlyReferences?: boolean;
  validationRequested?: boolean;
  calculationSettings?: CoCalculationSettings;
  kind: LineDialogKind;
  draft: OrderLineDraft;
  onChange: (draft: OrderLineDraft) => void;
  onClose: () => void;
  onCancel: () => void;
  onRestoreFocus: () => void;
}) {
  const id = useId();
  const [editing, setEditing] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(validationRequested);
  const [adjustmentErrors, setAdjustmentErrors] = useState<OrderLineErrors>({});
  const contentRef = useRef<HTMLDivElement | null>(null);
  const relevantKeys =
    kind === "information"
      ? [
          "deliveryDate",
          "serviceCost",
          "lineRemarks",
          "discount1",
          "discount2",
          "discount3",
          "quotationNumber",
          "quotationLineNumber",
        ]
      : kind === "alias"
        ? ["aliasUom", "aliasUom2"]
        : kind === "warranty"
          ? ["warrantyDate"]
          : ["additionalDescriptions"];
  const validationErrors = () =>
    Object.fromEntries(
      Object.entries(getOrderLineErrors(draft)).filter(([key]) => relevantKeys.includes(key)),
    );
  const errors: OrderLineErrors = {
    ...(submitted ? validationErrors() : {}),
    ...adjustmentErrors,
    ...(error ? { description: error } : {}),
  };
  const focusError = (key: string) => focusLineField(contentRef.current, key);
  const showErrors = (invalid: OrderLineErrors) => {
    setSubmitted(true);
    if (Object.keys(invalid).length) {
      requestAnimationFrame(() => focusError(Object.keys(invalid)[0]));
      return true;
    }
    return false;
  };
  useEffect(() => {
    if (validationRequested)
      requestAnimationFrame(() => {
        const invalid = contentRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        invalid?.focus();
        invalid?.scrollIntoView({ block: "center" });
      });
  }, [validationRequested]);
  const viewport = useProductModalViewport();
  const calc = calculateOrderLineDraft(draft, calculationSettings);
  const details = (change: Partial<OrderLineDetails>) =>
    onChange({ ...draft, details: { ...draft.details, ...change } });
  const field = (
    label: string,
    value: string,
    change?: (value: string) => void,
    type = "text",
    extra?: ReactNode,
  ) => {
    const inputId = `${id}-${label.replace(/\W/g, "")}`;
    const key = orderLineFieldKey(label),
      required = !!change && isOrderLineRequired(key, draft);
    return (
      <div className="co-line-dialog-field" key={label} data-validation-key={key}>
        <Label htmlFor={inputId}>
          {label}
          {required && <RequiredMark />}
        </Label>
        <Input
          id={inputId}
          type={type}
          step="any"
          value={value}
          aria-required={required}
          aria-invalid={!!errors[key]}
          aria-describedby={errors[key] ? inputId + "-error" : undefined}
          readOnly={
            !change ||
            (readOnlyReferences && ["quotationNumber", "quotationLineNumber"].includes(key))
          }
          onChange={(event) => change?.(event.target.value)}
        />
        <FieldError id={inputId + "-error"} message={errors[key]} />
        {extra}
      </div>
    );
  };
  const reversePrice = (target: string, perUnit: boolean) => {
    const value = target.trim() ? discountFromValue(draft, Number(target), perUnit) : null;
    const key = perUnit ? "net" : "value";
    if (value === null || Number(target) < 0 || Number(value) < 0 || Number(value) > 100) {
      const message =
        "Enter a non-negative amount within the unit price and quantity; discounts must remain between 0 and 100.";
      setAdjustmentErrors((previous) => ({ ...previous, [key]: message }));
      requestAnimationFrame(() => focusError(key));
      return;
    }
    details({ discount1: value });
    setAdjustmentErrors((previous) => {
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };
  const clearAdjustment = (key: string, target: string, perUnit: boolean) => {
    const discount = target.trim() ? discountFromValue(draft, Number(target), perUnit) : null;
    if (
      discount !== null &&
      Number(target) >= 0 &&
      Number(discount) >= 0 &&
      Number(discount) <= 100
    )
      setAdjustmentErrors((previous) => {
        const next = { ...previous };
        delete next[key];
        return next;
      });
  };

  const title =
    kind === "descriptions"
      ? `Product & Service Additional Description - ${draft.description || draft.product}`
      : kind === "alias"
        ? "Alias UOM"
        : kind === "warranty"
          ? "Warranty"
          : kind === "prices"
            ? "Price Level"
            : kind === "memo"
              ? "Product Memo"
              : `Product: ${draft.product} - ${draft.description}`;
  const wide = kind === "descriptions" || kind === "information";
  const width = wide ? 900 : 600;
  return (
    <PageModal
      open
      onOpenChange={(open) => {
        if (!open) onCancel();
      }}
    >
      <PageModalContent
        className="co-line-dialog"
        onInteractOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onRestoreFocus();
        }}
        style={{
          maxWidth: width,
          ...(viewport
            ? {
                left: viewport.left + viewport.width / 2,
                top: viewport.top + viewport.height / 2,
                width: Math.min(width, viewport.width * 0.94),
                maxHeight: viewport.height * 0.94,
                visibility: !viewport.width || !viewport.height ? "hidden" : undefined,
              }
            : {}),
        }}
      >
        <DialogHeader className="co-line-dialog-header">
          <DialogTitle className="co-line-dialog-title">{title}</DialogTitle>
          <DialogDescription className="co-line-dialog-subtitle">
            Review item details and apply changes to your draft.
          </DialogDescription>
        </DialogHeader>
        <div className="co-line-dialog-body" ref={contentRef}>
          {kind !== "prices" && kind !== "memo" && <RequiredNote />}
          {kind === "descriptions" && (
            <>
              <ResizableTable>
                <thead>
                  <tr>
                    <ResizableTableHead>Description</ResizableTableHead>
                    <ResizableTableHead>Action</ResizableTableHead>
                  </tr>
                </thead>
                <tbody>
                  {draft.details.additionalDescriptions.map((text, index) => (
                    <tr key={index}>
                      <td>{text}</td>
                      <td>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setEditing(index);
                            setDescription(text);
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            details({
                              additionalDescriptions: draft.details.additionalDescriptions.filter(
                                (_, i) => i !== index,
                              ),
                            });
                            setEditing(null);
                            setDescription("");
                          }}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {!draft.details.additionalDescriptions.length && (
                    <tr>
                      <td colSpan={2}>No additional descriptions in this draft.</td>
                    </tr>
                  )}
                </tbody>
              </ResizableTable>
              <div
                className="co-line-description-entry"
                data-validation-key="additionalDescriptions"
              >
                <Label htmlFor={`${id}-description`}>
                  Description
                  <RequiredMark />
                </Label>
                <Input
                  id={`${id}-description`}
                  aria-description="Use at most 80 characters."
                  data-validation-key="description"
                  aria-required="true"
                  aria-invalid={!!errors.description || !!errors.additionalDescriptions}
                  aria-describedby={
                    errors.description || errors.additionalDescriptions
                      ? id + "-description-error"
                      : undefined
                  }
                  value={description}
                  onChange={(event) => {
                    const value = event.target.value;
                    setDescription(value);
                    setError(
                      error && (!value.trim() || value.trim().length > 80)
                        ? "Enter a description with 1?80 characters."
                        : "",
                    );
                  }}
                />
                <FieldError
                  id={id + "-description-error"}
                  message={errors.description || errors.additionalDescriptions}
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (!description.trim() || description.trim().length > 80) {
                      setError("Enter a description with 1?80 characters.");
                      requestAnimationFrame(() => focusError("description"));
                      return;
                    }
                    details({
                      additionalDescriptions:
                        editing === null
                          ? [...draft.details.additionalDescriptions, description.trim()]
                          : draft.details.additionalDescriptions.map((text, index) =>
                              index === editing ? description.trim() : text,
                            ),
                    });
                    setDescription("");
                    setEditing(null);
                    setError("");
                  }}
                >
                  {editing === null ? "Add description" : "Update description"}
                </Button>
              </div>
              <p>
                Descriptions allow 80 characters. The supplied UID/Serial controller performs no
                action for CO/SO; generation is unavailable.
              </p>
            </>
          )}
          {kind === "prices" && (
            <>
              <ResizableTable>
                <thead>
                  <tr>
                    {["Price Level", "Inclusive GST", "Exclusive GST"].map((label) => (
                      <ResizableTableHead key={label}>{label}</ResizableTableHead>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={3}>
                      Price-level data is unavailable: the legacy Common/GetPriceLevelByProduct
                      service has no connected React API.
                    </td>
                  </tr>
                </tbody>
              </ResizableTable>
            </>
          )}
          {kind === "alias" && (
            <div className="co-line-information-grid">
              {(["aliasUom", "aliasUom2"] as const).map((key, index) => (
                <div className="co-line-dialog-field" key={key} data-validation-key={key}>
                  <Label htmlFor={id + key}>Alias UOM Detail {index + 1}</Label>
                  <Input
                    id={id + key}
                    aria-description="Use at most 30 characters."
                    aria-required="false"
                    aria-invalid={!!errors[key]}
                    aria-describedby={errors[key] ? id + key + "-error" : undefined}
                    value={draft.details[key]}
                    onChange={(event) => details({ [key]: event.target.value })}
                  />
                  <FieldError id={id + key + "-error"} message={errors[key]} />
                </div>
              ))}
            </div>
          )}
          {kind === "warranty" && (
            <>
              <div className="co-line-information-grid">
                {field("Product", draft.product)}
                {field("Description", draft.description)}
                {field(
                  "Warranty Date",
                  draft.details.warrantyDate,
                  (value) => details({ warrantyDate: value }),
                  "date",
                )}
                <div className="co-line-dialog-field">
                  <Label htmlFor={id + "warranty"}>Warranty</Label>
                  <select id={id + "warranty"} disabled>
                    <option>SUProductWarranty lookup unavailable</option>
                  </select>
                </div>
                {field("Customer Warranty", draft.details.customerWarranty, (value) =>
                  details({ customerWarranty: value }),
                )}
              </div>
              <p>
                Warranty requires SUProductWarranty Code/Name. GetWarrantyTerms is a different
                header lookup and cannot supply these options. Warranty-item eligibility is not
                exposed by the product API.
              </p>
            </>
          )}
          {kind === "memo" && (
            <p>
              The legacy ProductMemo report is not exposed by the current React API. Product remarks
              are not substituted for this report.
            </p>
          )}
          {kind === "information" && (
            <>
              <h3 className="co-line-dialog-section">Order Details</h3>
              <div className="co-line-information-grid">
                {field("Purchase Order", draft.details.purchaseOrder, (value) =>
                  details({ purchaseOrder: value }),
                )}
                {field(
                  "Delivery Date",
                  draft.details.deliveryDate,
                  (value) => details({ deliveryDate: value }),
                  "date",
                )}
                {field("Delivery Qty", draft.quantity)}
                {field("UOM Unit Price", draft.price)}
                <div className="co-line-dialog-field" data-validation-key="value">
                  <Label htmlFor={`${id}-value`}>Value</Label>
                  <Input
                    key={`value-${calc?.value}`}
                    id={`${id}-value`}
                    aria-required="false"
                    aria-invalid={!!errors.value}
                    aria-describedby={errors.value ? id + "-value-error" : undefined}
                    onChange={(event) => clearAdjustment("value", event.target.value, false)}
                    type="number"
                    step="any"
                    defaultValue={calc?.value.toFixed(2) ?? ""}
                    onBlur={(event) => reversePrice(event.target.value, false)}
                  />
                  <FieldError id={id + "-value-error"} message={errors.value} />
                </div>
                {field("LP", draft.listPrice)}
                {field(
                  "Quotation Number",
                  draft.details.quotationNumber,
                  (value) => details({ quotationNumber: value }),
                  "number",
                )}
                {field(
                  "Quotation Line Number",
                  draft.details.quotationLineNumber,
                  (value) => details({ quotationLineNumber: value }),
                  "number",
                )}
                <div className="co-line-dialog-field" data-validation-key="net">
                  <Label htmlFor={`${id}-net`}>Discounted Unit Price</Label>
                  <Input
                    key={`net-${calc?.discountedUnitPrice}`}
                    id={`${id}-net`}
                    aria-required="false"
                    aria-invalid={!!errors.net}
                    aria-describedby={errors.net ? id + "-net-error" : undefined}
                    onChange={(event) => clearAdjustment("net", event.target.value, true)}
                    type="number"
                    step="any"
                    defaultValue={calc?.discountedUnitPrice ?? ""}
                    onBlur={(event) => reversePrice(event.target.value, true)}
                  />
                  <FieldError id={id + "-net-error"} message={errors.net} />
                </div>
                {field(
                  "Service Cost per item",
                  draft.details.serviceCost,
                  (value) => details({ serviceCost: value }),
                  "number",
                )}
                {field("PName", draft.description, (value) =>
                  onChange({ ...draft, description: value }),
                )}
                {field("Delivery Group", draft.details.deliveryGroup, (value) =>
                  details({ deliveryGroup: value }),
                )}
                {field("Line Remark", draft.details.lineRemarks, (value) =>
                  details({ lineRemarks: value }),
                )}
              </div>
              <div className="co-line-dialog-field">
                <Label htmlFor={`${id}-memo`}>Item Memo</Label>
                <textarea
                  id={`${id}-memo`}
                  rows={5}
                  value={draft.details.itemMemo}
                  onChange={(event) => details({ itemMemo: event.target.value })}
                />
              </div>
              <h3 className="co-line-dialog-section">Discount Details</h3>
              <div className="co-line-information-grid">
                {(["discount1", "discount2", "discount3"] as const).map((key, index) =>
                  field(
                    `Discount Level ${index + 1} (%)`,
                    draft.details[key],
                    (value) => details({ [key]: value }),
                    "number",
                  ),
                )}
                {field("Remaining (%)", calc ? String(calc.remainingPercent) : "")}
              </div>
              <p>
                Quotation identifiers must be entered together; the quotation picker is unavailable.
                Purchase order, service cost and delivery group are local-only fields with no save
                contract.
              </p>
            </>
          )}
        </div>
        <DialogFooter className="co-line-dialog-footer">
          {kind === "descriptions" && (
            <>
              <Button type="button" disabled>
                Get UID
              </Button>
              <Button type="button" disabled>
                Get Serial No
              </Button>
            </>
          )}

          <Button type="button" variant="secondary" onClick={onCancel}>
            {kind === "prices" || kind === "memo" ? "Close" : "Cancel"}
          </Button>
          {kind !== "prices" && kind !== "memo" && (
            <Button
              type="button"
              onClick={() => {
                if (showErrors({ ...validationErrors(), ...adjustmentErrors })) return;
                if (error) {
                  requestAnimationFrame(() => focusError("description"));
                  return;
                }
                if (kind === "descriptions" && description.trim()) {
                  requestAnimationFrame(() => focusError("description"));
                  setError(
                    "Add or update the description before applying, or cancel to discard the pending entry.",
                  );
                  return;
                }
                onClose();
              }}
            >
              Apply to Draft
            </Button>
          )}
        </DialogFooter>
      </PageModalContent>
    </PageModal>
  );
}
