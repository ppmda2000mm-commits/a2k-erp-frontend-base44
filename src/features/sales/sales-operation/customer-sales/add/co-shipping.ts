import { coSaveFailure } from "./co-save-coordinator";

// SaveSalesOrderShippingRequest, verified against the local API Swagger schema.
export const shippingLimits = {
  invoiceHeader: 35,
  portOfLoading: 25,
  portOfDischarge: 25,
  vesselCarrier: 50,
  importExportPermit: 25,
  hsCode: 25,
  otherInformation: 255,
  consigneeAddress1: 50,
  consigneeAddress2: 50,
  consigneeAddress3: 50,
  consigneeAddress4: 50,
  consigneeAttention: 50,
  consigneeTel: 20,
  consigneeFax: 20,
  notifyingPartyAddress1: 50,
  notifyingPartyAddress2: 50,
  notifyingPartyAddress3: 50,
  notifyingPartyAddress4: 50,
  notifyingPartyAttention: 50,
  notifyingPartyTel: 20,
  notifyingPartyFax: 20,
  requestorName: 50,
} as const;
export const shippingFields = [
  ...Object.keys(shippingLimits),
  "containerNo",
  "etd",
  "ets",
  "eta",
] as ShippingField[];
export type ShippingField = keyof typeof shippingLimits | "containerNo" | "etd" | "ets" | "eta";
export type ShippingBody = Record<ShippingField, string | null>;
export type ShippingIdentity = {
  company: string;
  transactionType: string;
  transactionNumber: number;
};
export type ShippingResponse = ShippingBody & ShippingIdentity & { exists: boolean };
export type ShippingSnapshot = {
  body: ShippingBody;
  dirty: boolean;
  blocked?: string;
  errors: Record<string, string>;
};
export const emptyShipping = (): ShippingBody =>
  Object.fromEntries(shippingFields.map((key) => [key, null])) as ShippingBody;
export const shippingBody = (values: ShippingBody): ShippingBody =>
  Object.fromEntries(shippingFields.map((key) => [key, values[key]])) as ShippingBody;
export const shippingVersion = (values: ShippingBody) => JSON.stringify(shippingBody(values));

export function shippingDate(value: string | null) {
  const date = value?.match(/^\d{4}-\d{2}-\d{2}(?=T|$)/)?.[0] ?? "";
  if (!date || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)
    return "";
  return date;
}
export function shippingDateValue(value: string): string | null {
  // ASP.NET DateTime: keep the selected calendar day, with no UTC conversion.
  return value ? `${value}T00:00:00` : null;
}
export function validateShipping(body: ShippingBody, baseline: ShippingBody) {
  const errors: Record<string, string> = {};
  for (const [key, limit] of Object.entries(shippingLimits)) {
    if ((body[key as ShippingField]?.length ?? 0) > limit)
      errors[key] = `Maximum ${limit} characters.`;
  }
  for (const key of ["etd", "ets", "eta"] as const) {
    if (body[key] !== baseline[key] && body[key] != null && !shippingDate(body[key]))
      errors[key] = "Enter a valid date.";
  }
  return errors;
}

// Independent of RTK's cache: refetches cannot replace a local draft. Each order
// owns a store, so a late response can only update its original order's store.
export class ShippingDraft {
  values = emptyShipping();
  baseline = emptyShipping();
  status: "unopened" | "loading" | "ready" | "error";
  error = "";
  fieldErrors: Record<string, string> = {};
  private request = 0;
  readonly identity: ShippingIdentity | null;
  constructor(identity: ShippingIdentity | null) {
    this.identity = identity;
    this.status = identity ? "unopened" : "ready";
  }
  get dirty() {
    return shippingVersion(this.values) !== shippingVersion(this.baseline);
  }
  get snapshot(): ShippingSnapshot {
    return {
      body: shippingBody(this.values),
      dirty: this.dirty,
      blocked:
        this.status === "loading"
          ? "Shipping is loading. Wait before saving."
          : this.status === "error"
            ? `Shipping could not be read. Retry loading before saving. ${this.error}`
            : undefined,
      errors: this.dirty ? validateShipping(this.values, this.baseline) : {},
    };
  }
  async load(
    fetch: (
      identity: ShippingIdentity,
    ) => Promise<{ success: boolean; data: ShippingResponse | null; message?: string }>,
    notify: () => void,
  ) {
    if (!this.identity || this.status === "loading" || this.status === "ready") return;
    const request = ++this.request;
    this.status = "loading";
    this.error = "";
    notify();
    try {
      const response = await fetch(this.identity);
      if (request !== this.request) return;
      const data = response.data;
      if (!response.success || !data)
        throw new Error(response.message || "Shipping data is unavailable.");
      if (
        data.company !== this.identity.company ||
        data.transactionType !== this.identity.transactionType ||
        data.transactionNumber !== this.identity.transactionNumber ||
        typeof data.exists !== "boolean"
      )
        throw new Error("Shipping response does not match this order.");
      if (
        data.exists &&
        shippingFields.some((key) => data[key] !== null && typeof data[key] !== "string")
      )
        throw new Error("Shipping response is incomplete. Retry loading.");
      this.values = data.exists ? shippingBody(data) : emptyShipping();
      this.baseline = shippingBody(this.values);
      this.status = "ready";
    } catch (error) {
      if (request !== this.request) return;
      this.status = "error";
      this.error = coSaveFailure(error).message;
    } finally {
      if (request === this.request) notify();
    }
  }
  change(key: ShippingField, value: string | null) {
    if (this.status !== "ready") return;
    this.values = { ...this.values, [key]: value };
    delete this.fieldErrors[key];
  }
  accept(body: ShippingBody) {
    this.baseline = shippingBody(body);
    this.error = "";
    this.fieldErrors = {};
  }
  discard() {
    this.values = shippingBody(this.baseline);
    this.fieldErrors = {};
    this.error = "";
  }
  reset() {
    this.request++;
    this.values = emptyShipping();
    this.baseline = emptyShipping();
    this.status = this.identity ? "unopened" : "ready";
    this.error = "";
    this.fieldErrors = {};
  }
}
