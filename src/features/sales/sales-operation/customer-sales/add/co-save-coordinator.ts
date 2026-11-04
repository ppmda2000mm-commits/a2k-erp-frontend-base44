import { backendFieldErrors, validateCoHeader } from "./co-validation";
import type { CoTotals } from "./co-totals";
import { getOrderLineErrors, unsupportedOrderLineValues } from "./order-line-draft";
import type {
  OrderLineDraft,
  SalesOrderFields,
  SalesOrderFlags,
  SalesOrderLine,
} from "./types/customer-sales-add.types";
import type { ShippingBody, ShippingSnapshot } from "./co-shipping";

export type CoHeaderDraft = {
  company: string;
  type: string;
  customer: string;
  salesPerson: string;
  fields: SalesOrderFields;
  flags: SalesOrderFlags;
};
export type CoSnapshot = {
  header: CoHeaderDraft;
  lines: SalesOrderLine[];
  modalDraft: OrderLineDraft | null;
  unsupportedTabs: string[];
  totals?: CoTotals | null;
  validationErrors?: Record<string, string>;
  shipping?: ShippingSnapshot;
};
type HeaderBodyValues = {
  customerCode: string;
  transactionDate: string;
  documentNumber: string | null;
  currency: string;
  exchangeRate: number;
  salesPerson: string;
  customerPurchaseOrderNumber: string;
  gstInclusive: boolean;
  backToBackOrder: boolean;
  isEmailNotificationCustAddress: boolean;
  delDate: string | null;
  deliveryTerm: string;
  indicativeWH: string;
  country: string;
  leadTime: string;
  contact: string;
  project: string;
  department: string;
  section: string;
  jobCode: string;
  narration: string;
  transactionNarration: string;
  location: string;
  deliveryAddress1: string;
  deliveryAddress2: string;
  deliveryAddress3: string;
  deliveryAddress4: string;
  deliveryAddress5: string;
  postalCode: string;
  deliveryMode: string;
  paymentTerm: string;
  paymentMode: string;
  gstFixed: number;
  roundingDifference: number;
  billAmount: number;
  gstAmount: number;
};
export type HeaderBody = {
  [K in keyof HeaderBodyValues]: K extends "customerCode" | "transactionDate" | "currency"
    ? HeaderBodyValues[K]
    : HeaderBodyValues[K] extends string
      ? string | null
      : HeaderBodyValues[K];
};
export type HeaderReceipt = {
  company: string;
  transactionType: string;
  transactionNumber: number;
  documentNumber: string | null;
};
export type DetailReceipt = {
  serialNumber: number;
  detailSerialNumber: number;
  company: string;
  transactionType: string;
  transactionNumber: number;
  product: string;
};
export type DetailBody = {
  isFOC: boolean;
  product: string;
  uom: string;
  orderQuantity: number;
  unitPrice: number;
  productDescription: string;
  lineDiscount1: number;
  lineDiscount2: number;
  lineDiscount3: number;
  itemDeliveryDate: string | null;
  warehouse: string;
  gstType: string;
  lineRemarks: string;
  detailMemo: string;
  quotationNumber: number | null;
  quotationLineNumber: number | null;
};
export type CoSaveAdapters = {
  preflight?: (
    snapshot: CoSnapshot,
  ) => Promise<{ errors: Record<string, string>; totals: CoSnapshot["totals"] }>;
  createHeader: (header: CoHeaderDraft, body: HeaderBody) => Promise<HeaderReceipt>;
  updateHeader: (header: CoHeaderDraft, number: number, body: HeaderBody) => Promise<HeaderReceipt>;
  createDetail: (header: CoHeaderDraft, number: number, body: DetailBody) => Promise<DetailReceipt>;
  updateDetail?: (
    header: CoHeaderDraft,
    number: number,
    serial: number,
    body: DetailBody,
  ) => Promise<void>;
  detailSaved?: (line: SalesOrderLine) => void;
  saveShipping?: (identity: HeaderReceipt, body: ShippingBody) => Promise<void>;
  shippingSaved?: (body: ShippingBody) => void;
  progress: () => void;
};
const encode = (value: unknown) => JSON.stringify(value);
const headerVersion = (h: CoHeaderDraft) =>
  encode({ ...h, fields: { ...h.fields, city: undefined } });
const lineVersion = (line: SalesOrderLine) =>
  encode({ ...line, serverSerialNumber: undefined, serverDetailSerialNumber: undefined });
const validDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date;
const unsupportedHeaderFields: (keyof SalesOrderFields)[] = ["deliveryInfo"];
export function headerBody(h: CoHeaderDraft): HeaderBody {
  const f = h.fields;
  return {
    customerCode: h.customer,
    transactionDate: f.date,
    documentNumber: f.docNo || null,
    currency: f.currency,
    exchangeRate: Number(f.exchangeRate),
    salesPerson: h.salesPerson,
    customerPurchaseOrderNumber: f.custPo,
    gstInclusive: h.flags.taxInclusive,
    backToBackOrder: h.flags.b2b,
    isEmailNotificationCustAddress: h.flags.notify,
    delDate: f.deliveryDate || null,
    deliveryTerm: f.deliveryTerm,
    indicativeWH: f.indicativeWarehouse,
    country: f.deliveryCountry,
    leadTime: f.leadTime,
    contact: f.contact,
    project: f.pdsu1,
    department: f.pdsu2,
    section: f.pdsu3,
    jobCode: f.pdsu4,
    narration: f.narration,
    transactionNarration: f.tranNarration,
    location: f.location,
    deliveryAddress1: f.address1,
    deliveryAddress2: f.address2,
    deliveryAddress3: f.address3,
    deliveryAddress4: f.address4,
    deliveryAddress5: f.address5,
    postalCode: f.postalCode,
    deliveryMode: f.mod,
    paymentTerm: f.paymentTerm,
    paymentMode: f.paymentMode,
    gstFixed: Number(f.gstFixed ?? 0),
    roundingDifference: Number(f.roundingDifference ?? 0),
    billAmount: 0,
    gstAmount: 0,
  };
}
export function detailBody(line: OrderLineDraft): DetailBody {
  const d = line.details;
  return {
    isFOC: line.isFoc ?? false,
    product: line.product,
    uom: line.uom,
    orderQuantity: Number(line.quantity),
    unitPrice: Number(line.price),
    productDescription: line.description,
    lineDiscount1: Number(d.discount1),
    lineDiscount2: Number(d.discount2),
    lineDiscount3: Number(d.discount3),
    itemDeliveryDate: d.deliveryDate || null,
    warehouse: d.warehouse,
    gstType: d.gstType,
    lineRemarks: d.lineRemarks,
    detailMemo: d.itemMemo,
    quotationNumber: d.quotationNumber ? Number(d.quotationNumber) : null,
    quotationLineNumber: d.quotationLineNumber ? Number(d.quotationLineNumber) : null,
  };
}
export function preserveUntouchedHeaderNulls(
  body: HeaderBody,
  baseline: HeaderBody,
  original: Record<string, unknown>,
): HeaderBody {
  const result = { ...body };
  for (const key of Object.keys(body) as (keyof HeaderBody)[]) {
    if (
      key !== "customerCode" &&
      key !== "transactionDate" &&
      key !== "currency" &&
      typeof baseline[key] === "string" &&
      body[key] === baseline[key] &&
      Object.hasOwn(original, key) &&
      original[key] === null
    )
      Object.assign(result, { [key]: null });
  }
  return result;
}
export function coSaveFailure(error: unknown) {
  const e = (error ?? {}) as {
    status?: number | string;
    data?: { message?: string; errors?: unknown };
    error?: string;
    message?: string;
  };
  const message =
    e.data?.message || e.error || e.message || "The request failed. Your draft is retained.";
  // These endpoints do not support idempotency keys or operation lookup. Never
  // replay a write whose commit may have succeeded before the response was lost.
  const uncertain = typeof e.status !== "number" || e.status < 400 || e.status >= 500;
  return { message, uncertain };
}

export class CoSaveCoordinator {
  identity: HeaderReceipt | null;
  errors: Record<string, string> = {};
  busy = false;
  // Feedback only: confirmed writes let callers distinguish partial saves from
  // preflight/field validation failures without changing retry behavior.
  committedWriteCount = 0;
  private baseline: CoHeaderDraft;
  private records = new Map<number, { line: SalesOrderLine; version: string; serial: number }>();
  private uncertain = new Set<string>();
  private inFlight: Promise<boolean> | null = null;
  private totalsPending = false;
  private persistedTotals = { billAmount: 0, gstAmount: 0 };
  private headerReadComplete: boolean;
  private savedShippingVersion: string | null = null;
  private pendingShipping(s: CoSnapshot) {
    return !!s.shipping?.dirty && encode(s.shipping.body) !== this.savedShippingVersion;
  }
  constructor(
    initial: CoSnapshot,
    identity: HeaderReceipt | null,
    headerReadComplete: boolean,
    persistedTotals?: { billAmount: number; gstAmount: number },
  ) {
    this.headerReadComplete =
      headerReadComplete &&
      (!identity || (!!persistedTotals && Object.values(persistedTotals).every(Number.isFinite)));
    if (persistedTotals) this.persistedTotals = { ...persistedTotals };
    this.baseline = structuredClone(initial.header);
    this.identity = identity;
    for (const line of initial.lines)
      if (line.serverSerialNumber != null)
        this.records.set(line.id, {
          line: structuredClone(line),
          version: lineVersion(line),
          serial: line.serverSerialNumber,
        });
  }
  dirty(s: CoSnapshot) {
    return (
      this.pendingShipping(s) ||
      !!s.shipping?.blocked ||
      this.totalsPending ||
      !!s.modalDraft ||
      s.unsupportedTabs.length > 0 ||
      this.uncertain.size > 0 ||
      headerVersion(s.header) !== headerVersion(this.baseline) ||
      s.lines.length !== this.records.size ||
      s.lines.some((line) => this.records.get(line.id)?.version !== lineVersion(line))
    );
  }
  blockChangedTransition() {
    this.errors.transition =
      "More changes arrived while saving. They are retained. Save again before continuing.";
  }
  blockRefresh(message: string) {
    this.errors = { ...this.errors, refresh: message };
  }
  get receiptLines() {
    return [...this.records.values()].map((r) =>
      structuredClone({ ...r.line, serverSerialNumber: r.serial }),
    );
  }
  get savedHeader() {
    return structuredClone(this.baseline);
  }
  get canUpdateHeaderTotals() {
    return this.headerReadComplete;
  }
  acceptPersistedTotals(totals: { billAmount: number; gstAmount: number }) {
    this.persistedTotals = { ...totals };
    this.totalsPending = false;
  }
  pendingLine(line: SalesOrderLine) {
    return this.records.get(line.id)?.version !== lineVersion(line);
  }
  acceptInlineLine(
    id: number,
    line: SalesOrderLine | null,
    totals?: { billAmount: number | null; gstAmount?: number | null },
  ) {
    if (this.busy) throw new Error("An order save is already processing.");
    if (line) {
      if (!Number.isInteger(line.serverSerialNumber) || line.serverSerialNumber! <= 0)
        throw new Error("Missing saved line serial number.");
      this.records.set(id, {
        line: structuredClone(line),
        version: lineVersion(line),
        serial: line.serverSerialNumber!,
      });
    } else this.records.delete(id);
    if (
      totals?.billAmount != null &&
      totals.gstAmount != null &&
      Number.isFinite(totals.billAmount) &&
      Number.isFinite(totals.gstAmount)
    ) {
      this.persistedTotals = { billAmount: totals.billAmount, gstAmount: totals.gstAmount };
    }
    for (const key of Object.keys(this.errors))
      if (key === `line:${id}` || key.startsWith(`line:${id}.`)) delete this.errors[key];
  }
  discardSnapshot(): CoSnapshot {
    return {
      header: this.savedHeader,
      lines: this.receiptLines,
      modalDraft: null,
      unsupportedTabs: [],
    };
  }
  save(s: CoSnapshot, adapters: CoSaveAdapters, explicit = false): Promise<boolean> {
    if (this.inFlight) return this.inFlight;
    this.busy = true;
    this.inFlight = Promise.resolve()
      .then(() => this.run(structuredClone(s), adapters, explicit))
      .catch((error) => {
        this.errors.coordinator =
          coSaveFailure(error).message + " Save/navigation is blocked; your draft is retained.";
        return false;
      })
      .finally(() => {
        this.busy = false;
        this.inFlight = null;
        adapters.progress();
      });
    adapters.progress();
    return this.inFlight;
  }
  private async run(s: CoSnapshot, a: CoSaveAdapters, explicit: boolean) {
    this.errors = {};
    if (!this.dirty(s) && !explicit) return true;
    const headerDirty = !this.identity || headerVersion(s.header) !== headerVersion(this.baseline);
    if (a.preflight && (!headerDirty || !Object.keys(validateCoHeader(s.header)).length)) {
      try {
        const checked = await a.preflight(s);
        s.validationErrors = checked.errors;
        s.totals = checked.totals;
      } catch {
        this.errors.rules = "Unable to verify ERP save rules. Your draft is retained.";
        console.warn("[CO save] ERP_PREFLIGHT_UNAVAILABLE");
        return false;
      }
    }
    const h = s.header,
      f = h.fields;
    if (s.shipping?.blocked) this.errors.shipping = s.shipping.blocked;
    if (this.pendingShipping(s)) {
      for (const [key, message] of Object.entries(s.shipping!.errors))
        this.errors[`shipping.${key}`] = message;
      if (!a.saveShipping)
        this.errors.shipping = "Shipping cannot be saved. Your entries are retained.";
    }
    if (!h.company)
      this.errors.company = "The active company is missing from the trusted MVC context.";
    if (
      this.identity &&
      (this.identity.company !== h.company || this.identity.transactionType !== h.type)
    )
      this.errors.type =
        "The saved order company/type cannot be changed. Open a new order instead.";
    if (s.modalDraft)
      this.errors.itemDraft =
        "Save the item to the local table or Cancel the item modal before saving this order.";
    const writesTotals =
      this.totalsPending ||
      (this.headerReadComplete &&
        s.totals != null &&
        s.lines.some((line) => this.pendingLine(line)));
    Object.assign(
      this.errors,
      headerDirty || writesTotals ? validateCoHeader(h) : {},
      s.validationErrors,
    );
    if (
      (headerDirty || this.totalsPending) &&
      (s.totals === null || (s.totals && !Object.values(s.totals).every(Number.isFinite)))
    )
      this.errors.totals =
        "Order totals are unavailable. Retry the calculation settings before saving header changes.";
    if (headerDirty) {
      for (const key of unsupportedHeaderFields)
        if (f[key] !== this.baseline.fields[key])
          this.errors[key] =
            "Changes to delivery information cannot currently be saved. Your value is retained.";
      if (this.identity && !this.headerReadComplete)
        this.errors.header =
          "Reload this order before saving header changes. Some original header values are unavailable; your edits are retained.";
    }
    for (const tab of s.unsupportedTabs)
      this.errors[`tab:${tab}`] =
        `${tab} has changes that cannot currently be saved. Your entries are retained.`;
    for (const id of this.records.keys())
      if (!s.lines.some((l) => l.id === id))
        this.errors[`line:${id}`] = "Use Delete on this saved line to remove it.";
    for (const line of s.lines) {
      if (!this.pendingLine(line)) continue;
      const prefix = `line:${line.id}`;
      const persisted = this.records.has(line.id);
      if (!persisted && (line.serverSerialNumber != null || line.serverIdentityMissing)) {
        this.errors[prefix] = "Reload this saved line before making further changes.";
        continue;
      }
      if (persisted && !a.updateDetail) {
        this.errors[prefix] = "Use the line's inline Save action to save these changes.";
        continue;
      }
      if (persisted && line.quotationReferencesKnown !== true)
        this.errors[prefix] =
          "Quotation references are unavailable. Reload this line before saving changes.";
      if (!line.details) {
        this.errors[prefix] = "Complete order-line details are required.";
        continue;
      }
      for (const [key, message] of Object.entries(getOrderLineErrors(line as OrderLineDraft)))
        this.errors[`${prefix}.${key}`] = message;
      if (line.details.deliveryDate && validDate(f.date) && line.details.deliveryDate < f.date)
        this.errors[`${prefix}.deliveryDate`] =
          "Delivery date cannot precede the transaction date.";
      const missing = persisted ? [] : unsupportedOrderLineValues(line as OrderLineDraft);
      if (missing.length)
        this.errors[prefix] =
          `These item values cannot currently be saved: ${missing.join(", ")}. Your entries are retained.`;
    }
    for (const key of this.uncertain)
      this.errors[key] =
        "A previous write has an uncertain result. Automatic retry is blocked to avoid duplicates. Verify the server record before retrying; do not recreate it.";
    if (Object.keys(this.errors).length) return false;
    if (headerDirty) {
      const key = "header";
      try {
        const receipt = this.identity
          ? await a.updateHeader(h, this.identity.transactionNumber, {
              ...headerBody(h),
              ...this.persistedTotals,
            })
          : await a.createHeader(h, { ...headerBody(h), ...this.persistedTotals });
        if (
          !receipt ||
          receipt.company !== h.company ||
          receipt.transactionType !== h.type ||
          !Number.isInteger(receipt.transactionNumber) ||
          receipt.transactionNumber <= 0 ||
          (this.identity && receipt.transactionNumber !== this.identity.transactionNumber)
        )
          throw new Error(
            "Header response identity is invalid. Verify the result before retrying.",
          );
        this.totalsPending = s.totals != null;
        this.identity = receipt; // record immediately, before any detail can fail
        this.committedWriteCount++;
        this.baseline = structuredClone(h);
        this.headerReadComplete = true;
        a.progress();
      } catch (error) {
        const failure = coSaveFailure(error);
        if (failure.uncertain) this.uncertain.add(key);
        const fields = backendFieldErrors(error);
        Object.assign(this.errors, fields);
        if (!Object.keys(fields).length || failure.uncertain)
          this.errors[key] =
            failure.message +
            (failure.uncertain
              ? " Result uncertain; automatic retry is blocked. Verify server state."
              : "");
        return false;
      }
    }
    for (const line of s.lines) {
      if (!this.pendingLine(line)) continue;
      const key = `line:${line.id}`;
      try {
        const stored = this.records.get(line.id);
        if (stored) {
          await a.updateDetail!(
            h,
            this.identity!.transactionNumber,
            stored.serial,
            detailBody(line as OrderLineDraft),
          );
          this.committedWriteCount++;
          this.records.set(line.id, {
            line: structuredClone(line),
            version: lineVersion(line),
            serial: stored.serial,
          });
          if (this.headerReadComplete && s.totals != null) this.totalsPending = true;
          a.detailSaved?.({ ...line, serverSerialNumber: stored.serial });
          a.progress();
          continue;
        }
        const receipt = await a.createDetail(
          h,
          this.identity!.transactionNumber,
          detailBody(line as OrderLineDraft),
        );
        if (
          !receipt ||
          !Number.isInteger(receipt.serialNumber) ||
          receipt.serialNumber <= 0 ||
          !Number.isInteger(receipt.detailSerialNumber) ||
          receipt.detailSerialNumber <= 0 ||
          receipt.company !== h.company ||
          receipt.transactionType !== h.type ||
          receipt.transactionNumber !== this.identity!.transactionNumber ||
          receipt.product !== line.product
        )
          throw new Error(
            "Detail response identity is invalid. Verify the result before retrying.",
          );
        this.records.set(line.id, {
          line: structuredClone({ ...line, serverDetailSerialNumber: receipt.detailSerialNumber }),
          version: lineVersion(line),
          serial: receipt.serialNumber,
        });
        this.committedWriteCount++;
        if (this.headerReadComplete && s.totals != null) this.totalsPending = true;
        a.detailSaved?.({
          ...line,
          serverSerialNumber: receipt.serialNumber,
          serverDetailSerialNumber: receipt.detailSerialNumber,
        });
        a.progress();
      } catch (error) {
        const failure = coSaveFailure(error);
        if (failure.uncertain) this.uncertain.add(key);
        const fields = backendFieldErrors(error, line.id);
        Object.assign(this.errors, fields);
        if (!Object.keys(fields).length || failure.uncertain)
          this.errors[key] =
            failure.message +
            (failure.uncertain
              ? " Result uncertain; automatic retry is blocked. Verify server state."
              : "");
        return false;
      }
    }
    if (this.totalsPending && s.totals) {
      try {
        const receipt = await a.updateHeader(h, this.identity!.transactionNumber, {
          ...headerBody(h),
          documentNumber: this.identity!.documentNumber,
          billAmount: s.totals.billAmount,
          gstAmount: s.totals.gstAmount,
        });
        if (
          !receipt ||
          receipt.company !== h.company ||
          receipt.transactionType !== h.type ||
          receipt.transactionNumber !== this.identity!.transactionNumber
        )
          throw new Error("Invalid totals receipt");
        this.persistedTotals = { billAmount: s.totals.billAmount, gstAmount: s.totals.gstAmount };
        this.committedWriteCount++;
        this.totalsPending = false;
        a.progress();
      } catch (error) {
        const failure = coSaveFailure(error);
        if (failure.uncertain) this.uncertain.add("totals");
        const fields = backendFieldErrors(error);
        Object.assign(this.errors, fields);
        if (!Object.keys(fields).length || failure.uncertain) this.errors.totals = failure.message;
        return false;
      }
    }
    if (this.pendingShipping(s)) {
      try {
        await a.saveShipping!(this.identity!, s.shipping!.body);
        this.committedWriteCount++;
        this.savedShippingVersion = encode(s.shipping!.body);
        a.shippingSaved?.(s.shipping!.body);
        a.progress();
      } catch (error) {
        const failure = coSaveFailure(error);
        this.errors.shipping = `Order save is incomplete. Shipping was not saved. ${failure.message} Successfully saved sections are retained; retry saves only pending changes.`;
        const fields = (error as { data?: { errors?: Record<string, unknown> } })?.data?.errors;
        for (const [path, messages] of Object.entries(fields ?? {})) {
          const name =
            path
              .split(/[.[\]]/)
              .filter(Boolean)
              .at(-1) ?? "";
          const key = Object.keys(s.shipping!.body).find(
            (key) => key.toLowerCase() === name.toLowerCase(),
          );
          if (key)
            this.errors[`shipping.${key}`] = Array.isArray(messages)
              ? messages.join(" ")
              : String(messages);
        }
        return false;
      }
    }
    return true;
  }
}
