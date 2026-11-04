import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageModal, PageModalContent } from "@/features/common/page-modal/page-modal";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { CustomerPriceProductLookup } from "../../maintenance/components/customer-price-product-lookup";
import { useGetProductMaintenanceLookupQuery } from "../../product-maintenance/product-maintenance-api";
import { useGetAdditionalHeaderWarehousesQuery } from "../customer-sales-add-api";
import {
  calculateOrderLineDraft,
  getOrderLineErrors,
  isOrderLineRequired,
  orderLineFieldKey,
} from "../order-line-draft";
import { useProductModalViewport } from "../../product-maintenance/hooks/use-product-modal-viewport";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import type { OrderLineDetails, OrderLineDraft } from "../types/customer-sales-add.types";
import { OrderLineDraftDialogs, type LineDialogKind } from "./order-line-draft-dialogs";
import { unavailableLineGroups } from "../legacy-line-fields";
import { focusLineField } from "./order-line-focus";
import { RequiredMark, RequiredNote, FieldError } from "./order-line-validation";
import "../css/order-line-draft.css";

export function AddOrderItemDialog({
  salesOrder,
  draft,
}: {
  salesOrder: CustomerSalesAddState;
  draft: OrderLineDraft;
}) {
  const id = useId();
  const [dialog, setDialog] = useState<LineDialogKind | null>(null);
  const [child, setChild] = useState(draft);
  const trigger = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [submittedDraftId, setSubmittedDraftId] = useState<number | null>(null);
  const submitted = submittedDraftId === draft.id;
  const [validateChild, setValidateChild] = useState(false);
  const errors = submitted ? getOrderLineErrors(draft) : {};
  if (
    submitted &&
    draft.details.deliveryDate &&
    draft.details.deliveryDate < salesOrder.fields.date
  )
    errors.deliveryDate = "Delivery date cannot precede the transaction date.";
  const viewport = useProductModalViewport();
  const units = useGetProductMaintenanceLookupQuery("unit");
  const warehouses = useGetAdditionalHeaderWarehousesQuery();
  useEffect(() => {
    document.getElementById(id + "product")?.focus();
  }, [draft.id, id]);
  const calc = calculateOrderLineDraft(draft, salesOrder.calculationSettings);
  const change = (value: OrderLineDraft) => salesOrder.setLineDraft(value);
  const details = (value: Partial<OrderLineDetails>) =>
    change({ ...draft, details: { ...draft.details, ...value } });
  const field = (
    label: string,
    value: string,
    update?: (value: string) => void,
    type = "text",
    maxLength?: number,
  ) => {
    const key = orderLineFieldKey(label),
      inputId = id + label.replace(/\W/g, "");
    const required = !!update && isOrderLineRequired(key, draft);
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
          readOnly={!update}
          aria-description={maxLength ? `Use at most ${maxLength} characters.` : undefined}
          aria-required={required}
          aria-invalid={!!errors[key]}
          aria-describedby={errors[key] ? inputId + "-error" : undefined}
          onChange={(event) => update?.(event.target.value)}
        />
        <FieldError id={inputId + "-error"} message={errors[key]} />
      </div>
    );
  };
  const warehouseOptions = warehouses.currentData?.success
    ? (warehouses.currentData.data?.data ?? [])
    : [];
  const knownWarehouses =
    draft.details.warehouse &&
    !warehouseOptions.some((option) => option.id === draft.details.warehouse)
      ? [{ id: draft.details.warehouse, text: draft.details.warehouse }, ...warehouseOptions]
      : warehouseOptions;
  const openChild = (kind: LineDialogKind, validate = false) => {
    setValidateChild(validate);
    trigger.current = document.activeElement as HTMLElement;
    setChild(structuredClone(draft));
    setDialog(kind);
  };
  const closeChild = () => {
    setDialog(null);
  };
  const focusError = (key: string) => {
    if (focusLineField(contentRef.current, key)) return;
    const kind =
      key === "additionalDescriptions"
        ? "descriptions"
        : key === "warrantyDate"
          ? "warranty"
          : "alias";
    openChild(kind, true);
  };
  const save = (another: boolean) => {
    if (!salesOrder.customer) return;
    setSubmittedDraftId(draft.id);
    const invalid = getOrderLineErrors(draft);
    if (draft.details.deliveryDate && draft.details.deliveryDate < salesOrder.fields.date)
      invalid.deliveryDate = "Delivery date cannot precede the transaction date.";
    if (Object.keys(invalid).length) {
      requestAnimationFrame(() => focusError(Object.keys(invalid)[0]));
      return;
    }
    salesOrder.confirmLineDraft(another);
  };
  return (
    <PageModal
      open
      onOpenChange={(open) => {
        if (!open && !dialog) salesOrder.cancelLineDraft();
      }}
    >
      <PageModalContent
        className="co-line-dialog co-add-item"
        style={{
          maxWidth: 1000,
          ...(viewport
            ? {
                left: viewport.left + viewport.width / 2,
                top: viewport.top + viewport.height / 2,
                width: Math.min(1000, viewport.width * 0.94),
                maxHeight: viewport.height * 0.94,
              }
            : {}),
        }}
        onInteractOutside={(event) => event.preventDefault()}
        onEscapeKeyDown={(event) => {
          if (dialog) event.preventDefault();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          document.querySelector<HTMLButtonElement>(".so-detail-toolbar button")?.focus();
        }}
      >
        <DialogHeader className="co-line-dialog-header">
          <DialogTitle className="co-line-dialog-title">Add Order Item</DialogTitle>
        </DialogHeader>
        <div className="co-line-dialog-body" ref={contentRef}>
          <RequiredNote />
          {!salesOrder.customer && <p className="co-field-error">Select a customer first.</p>}
          <fieldset>
            <legend className="co-line-dialog-section">Product & pricing</legend>
            <div className="co-line-information-grid">
              <div className="co-line-dialog-field co-line-product" data-validation-key="product">
                <CustomerPriceProductLookup
                  label="Product"
                  required
                  invalid={!!errors.product}
                  describedBy={errors.product ? id + "product-error" : undefined}
                  id={id + "product"}
                  value={draft.product}
                  productName={draft.description}
                  disabled={!salesOrder.company || !salesOrder.customer}
                  onSelect={(product) =>
                    change({
                      ...draft,
                      product: product?.product ?? "",
                      description: product?.productName ?? "",
                      uom: product?.salesUnit ?? "",
                      price: "0",
                      listPrice: product?.listPrice == null ? "" : String(product.listPrice),
                    })
                  }
                />
                <FieldError id={id + "product-error"} message={errors.product} />
              </div>
              {field("Product Description", draft.description, (value) =>
                change({ ...draft, description: value }),
              )}
              {field(
                "Quantity",
                draft.quantity,
                (value) => change({ ...draft, quantity: value }),
                "number",
              )}
              <div className="co-line-dialog-field" data-validation-key="uom">
                <Label htmlFor={id + "uom"}>
                  UOM
                  <RequiredMark />
                </Label>
                <SearchableSelect
                  label="UOM"
                  id={id + "uom"}
                  required
                  invalid={!!errors.uom}
                  describedBy={errors.uom ? id + "uom-error" : undefined}
                  value={draft.uom}
                  onValueChange={(uom) => change({ ...draft, uom })}
                  options={units.data ?? []}
                  loading={units.isFetching}
                  disabled={units.isError}
                  placeholder="Select UOM"
                  clearable={false}
                />
                <FieldError id={id + "uom-error"} message={errors.uom} />
              </div>
              {field(
                "Unit Price",
                draft.price,
                (value) => change({ ...draft, price: value }),
                "number",
              )}
              {field("Value", calc?.value.toFixed(2) ?? "")}
              <div className="co-line-dialog-field" data-validation-key="gstType">
                <Label htmlFor={id + "gstType"}>
                  GST Type
                  <RequiredMark />
                </Label>
                <SearchableSelect
                  id={id + "gstType"}
                  label="GST Type"
                  required
                  clearable={false}
                  value={draft.details.gstType}
                  options={salesOrder.coTaxOptions ?? []}
                  onValueChange={(gstType) => details({ gstType })}
                  invalid={!!errors.gstType}
                  describedBy={errors.gstType ? id + "gstType-error" : undefined}
                  placeholder="Select sales GST type"
                />
                <FieldError id={id + "gstType-error"} message={errors.gstType} />
              </div>
              <div className="co-line-dialog-field" data-validation-key="warehouse">
                <Label htmlFor={id + "warehouse"}>
                  Warehouse
                  <RequiredMark />
                </Label>
                <SearchableSelect
                  label="Warehouse"
                  id={id + "warehouse"}
                  required
                  invalid={!!errors.warehouse}
                  describedBy={errors.warehouse ? id + "warehouse-error" : undefined}
                  value={draft.details.warehouse}
                  options={knownWarehouses}
                  onValueChange={(warehouse) => details({ warehouse })}
                  loading={warehouses.isFetching}
                  disabled={warehouses.isError}
                  placeholder="Select warehouse"
                  clearable={false}
                />
                <FieldError id={id + "warehouse-error"} message={errors.warehouse} />
              </div>
              {field("List Price", draft.listPrice)}
              {field("CS", draft.cs)}
            </div>
            <div className="co-line-draft-buttons">
              {(
                [
                  ["descriptions", "PD · Additional Descriptions"],
                  ["prices", "Price Level"],
                  ["warranty", "Warranty"],
                  ["alias", "Alias UOM"],
                  ["memo", "Product Memo"],
                ] as const
              ).map(([kind, label]) => (
                <Button
                  key={kind}
                  type="button"
                  variant="outline"
                  disabled={!draft.product}
                  onClick={() => openChild(kind)}
                >
                  {label}
                </Button>
              ))}
            </div>
            <h3 className="co-line-dialog-section">Discounts</h3>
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
            <h3 className="co-line-dialog-section">Delivery & order information</h3>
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
              {field("Delivery Group", draft.details.deliveryGroup, (value) =>
                details({ deliveryGroup: value }),
              )}
              {field(
                "Service Cost per item",
                draft.details.serviceCost,
                (value) => details({ serviceCost: value }),
                "number",
              )}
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
              {field(
                "Line Remark",
                draft.details.lineRemarks,
                (value) => details({ lineRemarks: value }),
                "text",
                100,
              )}
            </div>
            <div className="co-line-dialog-field">
              <Label htmlFor={id + "memo"}>Item Memo</Label>
              <textarea
                id={id + "memo"}
                rows={3}
                value={draft.details.itemMemo}
                onChange={(event) => details({ itemMemo: event.target.value })}
              />
            </div>
            <Button type="button" variant="outline" onClick={() => openChild("information")}>
              Line details & value adjustment
            </Button>
            {salesOrder.flags.b2b && (
              <>
                <h3 className="co-line-dialog-section">Back-to-back order</h3>
                <div className="co-line-information-grid">
                  {["SupplierCode", "BTBBuyPrice", "BTBCurrency"].map((key) =>
                    field(key, draft.details.legacy[key] ?? "", (value) =>
                      details({
                        legacy: { ...draft.details.legacy, [key]: value },
                      }),
                    ),
                  )}
                </div>
              </>
            )}
          </fieldset>
          <details className="co-line-unavailable">
            <summary>Other legacy line fields & unavailable services</summary>
            {unavailableLineGroups.map(([title, reason, fields]) => (
              <section key={title}>
                <h3>{title}</h3>
                <p>{reason}</p>
                <ul>
                  {fields.map((label) => (
                    <li key={label}>{label}</li>
                  ))}
                </ul>
              </section>
            ))}
          </details>
          <p>
            Select an active sales GST type. Customer-specific pricing and product eligibility still
            require verified values. PD, warranty, Alias UOM and other unsupported values remain in
            the local draft. Save adds this item locally and does not save to the server.
          </p>
          {(units.isError || warehouses.isError) && (
            <p role="alert">
              Unable to load UOM or warehouse options.{" "}
              <button
                type="button"
                onClick={() => {
                  void units.refetch();
                  void warehouses.refetch();
                }}
              >
                Retry
              </button>
            </p>
          )}
        </div>
        <DialogFooter className="co-line-dialog-footer">
          <Button type="button" variant="secondary" onClick={salesOrder.cancelLineDraft}>
            Cancel
          </Button>
          <Button type="button" variant="outline" onClick={() => save(true)}>
            Save & Add Another
          </Button>
          <Button type="button" onClick={() => save(false)}>
            Save
          </Button>
        </DialogFooter>
        {dialog && (
          <OrderLineDraftDialogs
            key={dialog}
            kind={dialog}
            calculationSettings={salesOrder.calculationSettings}
            validationRequested={validateChild}
            draft={child}
            onChange={setChild}
            onCancel={closeChild}
            onRestoreFocus={() => trigger.current?.focus()}
            onClose={() => {
              change(child);
              closeChild();
            }}
          />
        )}
      </PageModalContent>
    </PageModal>
  );
}
