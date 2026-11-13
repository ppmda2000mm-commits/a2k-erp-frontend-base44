import type { OrderLineDraft } from "./types/customer-sales-add.types";
import type { CoCalculationSettings } from "./co-totals";

export function createOrderLineDraft(
  id: number,
  defaults: {
    deliveryDate: string;
    date: string;
    warehouse: string;
    gstType: string;
    quantity?: number;
  },
): OrderLineDraft {
  return {
    id,
    product: "",
    description: "",
    quantity: defaults.quantity == null ? "" : String(defaults.quantity),
    uom: "",
    price: "0",
    cs: "N",
    listPrice: "",
    details: {
      legacy: {},
      aliasUom: "",
      aliasUom2: "",
      warrantyDate: "",
      warranty: "",
      customerWarranty: "",
      quotationNumber: "",
      quotationLineNumber: "",
      rrpPriceLevel: "0",
      gstType: defaults.gstType,
      warehouse: defaults.warehouse,
      additionalDescriptions: [],
      purchaseOrder: "",
      deliveryDate: defaults.deliveryDate || defaults.date,
      serviceCost: "0",
      deliveryGroup: "",
      lineRemarks: "",
      itemMemo: "",
      discount1: "0",
      discount2: "0",
      discount3: "0",
    },
  };
}

// A21OPOrder/Script.cshtml callcalculateValue + general_new.js calculateValues.
// Keep the confirmed 100%-off correction rather than legacy's zero-multiplier fallback.
function optionalDiscountPercent(value: unknown): number {
  if (value == null || (typeof value === "string" && value.trim() === "")) return 0;
  return typeof value === "string" || typeof value === "number" ? Number(value) : NaN;
}
export function calculateOrderLineDraft(draft: OrderLineDraft, settings?: CoCalculationSettings) {
  const quantity = Number(draft.quantity),
    price = Number(draft.price);
  const discounts = [draft.details.discount1, draft.details.discount2, draft.details.discount3].map(
    (value) => optionalDiscountPercent(value) / 100,
  );
  if (![quantity, price, ...discounts].every(Number.isFinite)) return null;
  if (discounts.some((discount) => discount < 0 || discount > 1)) return null;
  const remaining = Number(
    Math.abs(discounts.reduce((factor, discount) => factor * (1 - discount), 1)).toFixed(15),
  );
  let value = quantity * price * remaining;
  if (settings?.countryCode === "PH") {
    const supplied = Object.hasOwn(draft.details.legacy, "SCPWDDiscountAmt");
    const operand = draft.details.legacy.SCPWDDiscountAmt;
    const pwd = supplied
      ? operand != null && operand.trim() !== ""
        ? Number(operand)
        : NaN
      : draft.serverSerialNumber == null &&
          !draft.serverIdentityMissing &&
          settings.seniorCitizenPwdEnabled === false
        ? 0
        : NaN;
    if (!Number.isFinite(pwd)) return null;
    // callcalculateValue rounds the discounted row Value to two places BEFORE PWD.
    value = Number(value.toFixed(2)) - pwd;
  }
  return Number.isFinite(value)
    ? { value, discountedUnitPrice: price * remaining, remainingPercent: remaining * 100 }
    : null;
}

export type OrderLineErrors = Record<string, string>;
export const orderLineFieldLabels: Record<string, string> = {
  description: "Description",
  net: "Discounted Unit Price",
  product: "Product",
  uom: "UOM",
  quantity: "Quantity",
  price: "Unit Price",
  gstType: "GST Type",
  warehouse: "Warehouse",
  discount1: "Discount Level 1 (%)",
  discount2: "Discount Level 2 (%)",
  discount3: "Discount Level 3 (%)",
  serviceCost: "Service Cost per item",
  lineRemarks: "Line Remark",
  deliveryDate: "Delivery Date",
  warrantyDate: "Warranty Date",
  aliasUom: "Alias UOM Detail 1",
  aliasUom2: "Alias UOM Detail 2",
  additionalDescriptions: "Additional Descriptions",
  quotationNumber: "Quotation Number",
  quotationLineNumber: "Quotation Line Number",
  value: "Value",
};
export function orderLineFieldKey(label: string) {
  return (
    Object.keys(orderLineFieldLabels).find((key) => orderLineFieldLabels[key] === label) ?? label
  );
}
export function isOrderLineRequired(key: string, draft: OrderLineDraft) {
  return (
    ["product", "uom", "quantity", "price", "gstType", "warehouse", "serviceCost"].includes(key) ||
    (["quotationNumber", "quotationLineNumber"].includes(key) &&
      !!(draft.details.quotationNumber || draft.details.quotationLineNumber))
  );
}
export function getOrderLineErrors(draft: OrderLineDraft): OrderLineErrors {
  const errors: OrderLineErrors = {},
    d = draft.details;
  if (!draft.product.trim()) errors.product = "Select a product.";
  if (
    !draft.quantity.trim() ||
    !Number.isFinite(Number(draft.quantity)) ||
    Number(draft.quantity) < 0.000001
  )
    errors.quantity = "Enter a quantity of at least 0.000001.";
  if (!draft.uom.trim()) errors.uom = "Select a UOM.";
  if (!draft.price.trim() || !Number.isFinite(Number(draft.price)) || Number(draft.price) < 0)
    errors.price = "Enter a non-negative unit price.";
  if (!d.gstType.trim()) errors.gstType = "Enter a sales GST type.";
  if (!d.warehouse.trim()) errors.warehouse = "Select a warehouse.";
  for (const key of ["discount1", "discount2", "discount3"] as const) {
    const value = optionalDiscountPercent(d[key]);
    if (!Number.isFinite(value) || value < 0 || value > 100)
      errors[key] = "Enter a discount between 0 and 100.";
  }
  if (!d.serviceCost.trim() || !Number.isFinite(Number(d.serviceCost)) || Number(d.serviceCost) < 0)
    errors.serviceCost = "Enter a non-negative service cost.";
  if (d.lineRemarks.length > 100) errors.lineRemarks = "Line Remark is limited to 100 characters.";
  if (d.additionalDescriptions.some((text) => !text.trim() || text.length > 80))
    errors.additionalDescriptions = "Additional descriptions require 1?80 characters.";
  for (const key of ["aliasUom", "aliasUom2"] as const)
    if (d[key].length > 30) errors[key] = "Alias UOM fields allow up to 30 characters each.";
  if (d.quotationNumber || d.quotationLineNumber) {
    if (!/^[1-9]\d*$/.test(d.quotationNumber) || Number(d.quotationNumber) > 2147483647)
      errors.quotationNumber = "Enter a valid quotation number with its line number.";
    if (!/^[1-9]\d*$/.test(d.quotationLineNumber) || Number(d.quotationLineNumber) > 32767)
      errors.quotationLineNumber = "Enter a valid quotation line number with its quotation number.";
  }
  for (const key of ["deliveryDate", "warrantyDate"] as const) {
    const date = d[key];
    if (
      date &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date)
    )
      errors[key] =
        "Enter a valid " + (key === "deliveryDate" ? "line delivery" : "warranty") + " date.";
  }
  if (!calculateOrderLineDraft(draft) && !Object.keys(errors).length)
    errors.price =
      "Line value is outside the supported numeric range. Reduce the unit price or quantity.";
  return errors;
}
export function validateOrderLineDraft(draft: OrderLineDraft): string {
  return Object.values(getOrderLineErrors(draft))[0] ?? "";
}

// Script.cshtml CalculateDiscountLevel1 / CalculateDiscountLevel1byUPrice.
export function discountFromValue(
  draft: OrderLineDraft,
  target: number,
  perUnit = false,
): string | null {
  const base =
    Number(draft.price) *
    (perUnit ? 1 : Number(draft.quantity)) *
    (1 - Number(draft.details.discount2) / 100) *
    (1 - Number(draft.details.discount3) / 100);
  const percent = (1 - target / base) * 100;
  return base !== 0 && Number.isFinite(percent) && Number.isFinite(target) ? String(percent) : null;
}

export type OrderPriceLevel = {
  code: string;
  inclusive: number;
  exclusive: number;
  discount: number;
};
export function applyOrderPriceLevel(
  draft: OrderLineDraft,
  level: OrderPriceLevel,
  customerGstInc: boolean,
): OrderLineDraft {
  return {
    ...draft,
    price: String(customerGstInc ? level.inclusive : level.exclusive),
    details: {
      ...draft.details,
      rrpPriceLevel: String(level.inclusive),
      discount1: String(level.discount),
    },
  };
}
export function unsupportedOrderLineValues(draft: OrderLineDraft): string[] {
  const d = draft.details;
  return [
    d.additionalDescriptions.length ? "PD additional descriptions" : "",
    d.purchaseOrder ? "Purchase order" : "",
    Number(d.serviceCost) ? "Service cost" : "",
    d.deliveryGroup ? "Delivery group" : "",
    d.aliasUom || d.aliasUom2 ? "Alias UOM" : "",
    d.warrantyDate || d.warranty || d.customerWarranty ? "Warranty" : "",
    Number(d.rrpPriceLevel) ? "RRPPriceLevel" : "",
    draft.cs !== "N" ? "CS" : "",
    ...Object.entries(d.legacy)
      .filter(([, value]) => value !== "")
      .map(([key]) => key),
  ].filter(Boolean);
}
