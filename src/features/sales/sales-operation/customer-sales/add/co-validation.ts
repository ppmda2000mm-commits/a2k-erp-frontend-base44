import type { CoHeaderDraft } from "./co-save-coordinator";
import type { SalesOrderLine } from "./types/customer-sales-add.types";

const fieldLabels: Record<string, string> = {
  header: "Order header",
  totals: "Order totals",
  refresh: "Saved items",
  rules: "Order permissions and dates",
  company: "Company",
  coordinator: "Save",
  transition: "Pending changes",
  itemDraft: "Item entry",
  customer: "Customer",
  type: "Transaction type",
  salesPerson: "Salesperson",
  currency: "Currency",
  date: "Transaction date",
  exchangeRate: "Exchange rate",
  docNo: "Document number",
  custPo: "Customer PO",
  deliveryInfo: "Delivery information",
  deliveryDate: "Delivery date",
  deliveryCountry: "Delivery country",
  deliveryTerm: "Delivery term",
  indicativeWarehouse: "Indicative warehouse",
  tranNarration: "Transaction narration",
  gstFixed: "GST fixed",
  roundingDifference: "Rounding difference",
  postalCode: "Postal code",
  paymentTerm: "Payment term",
  paymentMode: "Payment mode",
  mod: "Delivery mode",
  pdsu1: "Project",
  pdsu2: "Department",
  pdsu3: "Section",
  pdsu4: "Job code",
  product: "Product",
  description: "Description",
  quantity: "Quantity",
  uom: "UOM",
  price: "Unit price",
  discount1: "Discount 1 (%)",
  discount2: "Discount 2 (%)",
  discount3: "Discount 3 (%)",
  gstType: "GST type",
  warehouse: "Warehouse",
  lineRemarks: "Line remarks",
  itemMemo: "Memo",
  quotationNumber: "Quotation number",
  quotationLineNumber: "Quotation line number",
};
export function coSaveErrorLabel(key: string, lines?: readonly SalesOrderLine[]) {
  if (key === "shipping") return "Shipping";
  if (key.startsWith("shipping."))
    return "Shipping: " + key.slice(9).replace(/([a-z])([A-Z0-9])/g, "$1 $2");
  if (key.startsWith("tab:")) return key.slice(4);
  if (key.startsWith("line:")) {
    const [row, field] = key.slice(5).split(".");
    const product = lines?.find((line) => String(line.id) === row)?.product;
    return `${product ? "Item " + product : "Order item"}${field ? " — " + (fieldLabels[field] ?? field) : ""}`;
  }
  return (
    fieldLabels[key] ??
    key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (value) => value.toUpperCase())
  );
}
export function coSaveErrorMessages(
  errors: Record<string, string>,
  lines?: readonly SalesOrderLine[],
) {
  return Object.entries(errors).map(
    ([key, message]) => `${coSaveErrorLabel(key, lines)}: ${message}`,
  );
}

export const headerLimits: Record<string, number> = {
  customer: 15,
  docNo: 15,
  currency: 4,
  salesPerson: 10,
  custPo: 30,
  location: 10,
  address1: 50,
  address2: 50,
  address3: 50,
  address4: 50,
  address5: 50,
  postalCode: 20,
  deliveryCountry: 225,
  mod: 8,
  deliveryTerm: 4,
  indicativeWarehouse: 10,
  leadTime: 30,
  contact: 40,
  pdsu1: 8,
  pdsu2: 8,
  pdsu3: 8,
  pdsu4: 8,
  paymentTerm: 4,
  paymentMode: 4,
};
export const validCoDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date;
export function validateCoHeader(h: CoHeaderDraft) {
  const errors: Record<string, string> = {},
    f = h.fields;
  if (!h.customer.trim()) errors.customer = "Select a customer.";
  if (!["CO", "CW"].includes(h.type)) errors.type = "Select a CO or CW transaction type.";
  if (!f.currency.trim()) errors.currency = "Select a currency.";
  if (!validCoDate(f.date)) errors.date = "Enter a valid transaction date.";
  if (f.deliveryDate && !validCoDate(f.deliveryDate))
    errors.deliveryDate = "Enter a valid delivery date.";
  else if (f.deliveryDate && validCoDate(f.date) && f.deliveryDate < f.date)
    errors.deliveryDate = "Delivery date cannot precede the transaction date.";
  if (
    !f.exchangeRate.trim() ||
    !Number.isFinite(Number(f.exchangeRate)) ||
    Number(f.exchangeRate) < 0.0000000001
  )
    errors.exchangeRate = "Enter an exchange rate of at least 0.0000000001.";
  for (const [key, max] of Object.entries(headerLimits)) {
    const value =
      key === "customer"
        ? h.customer
        : key === "salesPerson"
          ? h.salesPerson
          : f[key as keyof typeof f];
    if (value?.length > max) errors[key] = `Use at most ${max} characters.`;
  }
  for (const key of ["gstFixed", "roundingDifference"] as const)
    if (!(f[key] ?? "0").trim() || !Number.isFinite(Number(f[key] ?? 0)))
      errors[key] = "Enter a finite number.";
  return errors;
}

const apiFields: Record<string, string> = {
  CustomerCode: "customer",
  TransactionDate: "date",
  DocumentNumber: "docNo",
  Currency: "currency",
  ExchangeRate: "exchangeRate",
  SalesPerson: "salesPerson",
  CustomerPurchaseOrderNumber: "custPo",
  DelDate: "deliveryDate",
  Location: "location",
  PostalCode: "postalCode",
  Country: "deliveryCountry",
  DeliveryMode: "mod",
  DeliveryTerm: "deliveryTerm",
  IndicativeWH: "indicativeWarehouse",
  LeadTime: "leadTime",
  Contact: "contact",
  Project: "pdsu1",
  Department: "pdsu2",
  Section: "pdsu3",
  JobCode: "pdsu4",
  Narration: "narration",
  TransactionNarration: "tranNarration",
  PaymentTerm: "paymentTerm",
  PaymentMode: "paymentMode",
  GstFixed: "gstFixed",
  RoundingDifference: "roundingDifference",
  Product: "product",
  UOM: "uom",
  OrderQuantity: "quantity",
  UnitPrice: "price",
  ProductDescription: "description",
  LineDiscount1: "discount1",
  LineDiscount2: "discount2",
  LineDiscount3: "discount3",
  ItemDeliveryDate: "deliveryDate",
  Warehouse: "warehouse",
  GSTType: "gstType",
  LineRemarks: "lineRemarks",
  DetailMemo: "itemMemo",
  QuotationNumber: "quotationNumber",
  QuotationLineNumber: "quotationLineNumber",
};
for (let i = 1; i <= 5; i++) apiFields[`DeliveryAddress${i}`] = `address${i}`;
export function backendFieldErrors(error: unknown, lineId?: number): Record<string, string> {
  const data = (error as { data?: { errors?: unknown; message?: string } })?.data;
  const result: Record<string, string> = {};
  if (data?.errors && typeof data.errors === "object" && !Array.isArray(data.errors)) {
    for (const [path, messages] of Object.entries(data.errors)) {
      const name =
        path
          .split(/[.[\]]/)
          .filter(Boolean)
          .at(-1) ?? "";
      const key = Object.keys(apiFields).find((key) => key.toLowerCase() === name.toLowerCase());
      const text = Array.isArray(messages)
        ? messages.filter((m) => typeof m === "string").join(" ")
        : typeof messages === "string"
          ? messages
          : "";
      if (key && text)
        result[lineId == null ? apiFields[key] : `line:${lineId}.${apiFields[key]}`] = text;
    }
  }
  // Current service business validation returns unstructured messages. Map only known rules.
  const message = data?.message ?? "";
  if (/Customer code was not found/i.test(message)) result.customer = "Select a valid customer.";
  if (/Currency code was not found/i.test(message)) result.currency = "Select a valid currency.";
  if (/permitted (FROM|TO) DATE/i.test(message))
    result.date = "Transaction date is outside the permitted date range.";
  if (/document|numbering/i.test(message))
    result.docNo = "Check the document number and ERP numbering settings.";
  return result;
}
