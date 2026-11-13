import { useCoLineGst } from "../hooks/use-co-line-gst";
import { Input } from "@/components/ui/input";
import { CoUom } from "./co-uom";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { CustomerPriceProductLookup } from "../../maintenance/components/customer-price-product-lookup";
import { useGetProductMaintenanceLookupQuery } from "../../product-maintenance/product-maintenance-api";
import { useGetAdditionalHeaderWarehousesQuery } from "../customer-sales-add-api";
import { calculateOrderLineDraft } from "../order-line-draft";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import type { OrderLineDetails, OrderLineDraft } from "../types/customer-sales-add.types";

export function InlineOrderLineRow({
  salesOrder,
  draft,
  sequence,
}: {
  salesOrder: CustomerSalesAddState;
  draft: OrderLineDraft;
  sequence: number;
}) {
  const editor = salesOrder.inlineLine;
  const units = useGetProductMaintenanceLookupQuery("unit");
  const warehouses = useGetAdditionalHeaderWarehousesQuery();
  const disabled = salesOrder.saving;
  const change = editor.change;
  const detail = (values: Partial<OrderLineDetails>) => change({ details: values });
  const selectGst = useCoLineGst(salesOrder.company, draft, salesOrder.defaultLineGstType, (gstType) => detail({ gstType }));
  const fieldKeys: Record<string, string> = {
    "Line memo": "itemMemo",
    "Product description": "description",
    Quantity: "quantity",
    "Unit price": "price",
    "Line delivery date": "deliveryDate",
    "Line remarks": "lineRemarks",
    "Quotation number": "quotationNumber",
    "Quotation line number": "quotationLineNumber",
    "Discount 1 (%)": "discount1",
    "Discount 2 (%)": "discount2",
    "Discount 3 (%)": "discount3",
  };
  const message = (key: string) =>
    editor.fieldErrors[key] ? (
      <span
        id={"inline-" + draft.id + "-" + key + "-error"}
        className="so-inline-error"
        role="alert"
      >
        {editor.fieldErrors[key]}
      </span>
    ) : null;
  const field = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    type = "text",
    readOnly = false,
  ) => (
    <>
      <Input
        aria-label={label}
        aria-invalid={!!editor.fieldErrors[fieldKeys[label]]}
        aria-describedby={
          editor.fieldErrors[fieldKeys[label]]
            ? "inline-" + draft.id + "-" + fieldKeys[label] + "-error"
            : undefined
        }
        value={value}
        type={type}
        step="any"
        readOnly={readOnly}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      />
      {message(fieldKeys[label])}
    </>
  );
  return (
    <>
      <tr data-active="true" className="so-inline-edit-row" aria-busy={disabled}>
        <td className="so-row-select-cell">
          <input
            type="checkbox"
            checked
            aria-label={`Select order line ${sequence}`}
            disabled={disabled}
            onChange={() => salesOrder.setSelectedRowId(draft.id)}
          />
        </td>
        <td className="so-line-number-cell">{draft.serverSerialNumber ?? sequence}</td>
        <td>
          <CustomerPriceProductLookup
            activeOnly
            createInCompany={salesOrder.company}
            id={`inline-product-${draft.id}`}
            label="Product"
            value={draft.product}
            productName={draft.description}
            disabled={disabled || draft.referenceLocked === true}
            onSelect={(product) =>
              change({
                product: product?.product ?? "",
                description: product?.productName ?? draft.description,
                uom: product?.salesUnit ?? "",
                stockUom: product?.stockUnit ?? "",
              })
            }
          />
          {message("product")}
        </td>
        <td>
          {field("Product description", draft.description, (description) =>
            change({ description }),
          )}
        </td>
        <td>{field("Quantity", draft.quantity, (quantity) => change({ quantity }), "number")}</td>
        <td>
          <CoUom
            company={salesOrder.company}
            product={draft.product}
            uom={draft.uom}
            stockUom={draft.stockUom}
          >
            <SearchableSelect
              label="UOM"
              value={draft.uom}
              options={units.currentData ?? []}
              disabled={disabled || draft.referenceLocked === true}
              onValueChange={(uom) => change({ uom })}
            />
            {message("uom")}
          </CoUom>
        </td>
        <td>{field("Unit price", draft.price, (price) => change({ price }), "number")}</td>
        <td className="so-money">
          {calculateOrderLineDraft(draft, salesOrder.calculationSettings)?.value.toFixed(2) ??
            "Not supplied"}
        </td>
        <td>{draft.cs}</td>
        <td>{draft.listPrice}</td>
        <td />
      </tr>
      <tr className="so-inline-edit-details">
        <td colSpan={11}>
          <div className="so-inline-line-fields">
            {(["discount1", "discount2", "discount3"] as const).map((key, index) => (
              <label key={key}>
                Discount {index + 1} (%)
                {field(
                  `Discount ${index + 1} (%)`,
                  draft.details[key],
                  (value) => detail({ [key]: value }),
                  "number",
                )}
              </label>
            ))}
            <label>
              Delivery date
              {field(
                "Line delivery date",
                draft.details.deliveryDate,
                (deliveryDate) => detail({ deliveryDate }),
                "date",
              )}
            </label>
            <label>
              Warehouse
              <SearchableSelect
                label="Warehouse"
                value={draft.details.warehouse}
                options={warehouses.currentData?.data?.data ?? []}
                disabled={disabled}
                onValueChange={(warehouse) => detail({ warehouse })}
              />
              {message("warehouse")}
            </label>
            <label>
              GST type
              <SearchableSelect
                label="GST type"
                value={draft.details.gstType}
                options={salesOrder.coTaxOptions}
                disabled={disabled}
                onValueChange={(gstType) => { selectGst(); change({ gstTypeSelected: true, details: { gstType } }); }}
              />
              {message("gstType")}
            </label>
            <label>
              Line remarks
              {field("Line remarks", draft.details.lineRemarks, (lineRemarks) =>
                detail({ lineRemarks }),
              )}
            </label>
            <label>
              Memo{field("Line memo", draft.details.itemMemo, (itemMemo) => detail({ itemMemo }))}
            </label>
            <label>
              Quotation number
              {field("Quotation number", draft.details.quotationNumber, () => {}, "text", true)}
            </label>
            <label>
              Quotation line
              {field(
                "Quotation line number",
                draft.details.quotationLineNumber,
                () => {},
                "text",
                true,
              )}
            </label>
          </div>
          {draft.referenceLocked && (
            <p className="so-hint">
              Product and UOM are locked for referenced lines or when reference metadata is
              unavailable.
            </p>
          )}
          {editor.error && (
            <p className="so-inline-error" role="alert">
              {editor.error}
            </p>
          )}
        </td>
      </tr>
      <tr className="so-item-actions-space" aria-hidden="true">
        <td colSpan={11} />
      </tr>
    </>
  );
}
