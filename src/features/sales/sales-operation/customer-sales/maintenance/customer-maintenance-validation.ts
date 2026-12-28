import { z } from "zod";
import {
  customerBooleanFields,
  customerNumberFields,
  customerTextFields,
  customerSaveNumberFields,
  type CustomerDraft,
  type CustomerCreateRequest,
  type CustomerDetail,
  type CustomerUpdateRequest,
} from "./types/customer-maintenance.types";

export function createCustomerDraft(): CustomerDraft {
  return {
    ...Object.fromEntries([...customerTextFields, ...customerNumberFields].map((key) => [key, ""])),
    ...Object.fromEntries(customerBooleanFields.map((key) => [key, false])),
    code: "",
    customerName: "",
    address1: "",
    createdDate: "",
    approvedBy: "",
    expiryDate: "",
    isApproved: false,
  } as CustomerDraft;
}

const numeric = z
  .string()
  .refine((value) => value.trim() === "" || Number.isFinite(Number(value)), "Enter a valid number");

const nonNegativeNumeric = numeric.refine(
  (value) => value.trim() === "" || Number(value) >= 0,
  "Enter a non-negative number",
);

function validDate(value: string): boolean {
  if (value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const parsed = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export const customerDraftSchema = z.object({
  ...Object.fromEntries(customerTextFields.map((key) => [key, z.string()])),
  ...Object.fromEntries(customerNumberFields.map((key) => [key, numeric])),
  ...Object.fromEntries(customerBooleanFields.map((key) => [key, z.boolean()])),

  code: z.string().trim().min(1, "Customer code is required").max(20),
  customerName: z.string().trim().min(1, "Name is required").max(200),
  address1: z.string().trim().min(1, "Address 1 is required"),
  currency: z.string().trim().min(1, "Default currency is required"),
  email: z.union([z.literal(""), z.email("Enter a valid email address")]),
  bankCode: z.string().max(10),
  bankBranchNumber: z.string().max(20),
  bankAccountNumber: z.string().max(20),
  pager: z.string().max(30),

  // Database CusCreditPeriod is a nullable short.
  creditPeriod: numeric.refine(
    (value) =>
      value.trim() === "" ||
      (Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 32767),
    "Enter a whole number from 0 to 32767",
  ),

  supplierCreditLimit: nonNegativeNumeric,
  commissionPercentage: numeric,
  createdDate: z.string(),
  approvedBy: z.string(),
  isApproved: z.boolean(),
  expiryDate: z.string().refine(validDate, "Enter a valid expiry date"),
});

export function buildCreateCustomerRequest(
  draft: CustomerDraft,
  company: string,
): CustomerCreateRequest {
  customerDraftSchema.parse(draft);

  const request: CustomerCreateRequest = {
    company: z.string().trim().min(1).max(20).parse(company),
    code: draft.code.trim(),
    customerName: draft.customerName.trim(),
    address1: draft.address1.trim(),
    gstInclusive: draft.gstInclusive,
    autoSendEmail: draft.autoSendEmail,
    allowInvoiceOnDeliveryOrderOnly: draft.allowInvoiceOnDeliveryOrderOnly,
    webOrderMarkingMandatory: draft.webOrderMarkingMandatory,
    inactive: draft.inactive,
  };

  for (const key of customerTextFields) {
    request[key] = draft[key].trim() || null;
  }

  for (const key of ["flatDiscount", "creditPeriod", "creditLimit"] as const) {
    if (draft[key].trim()) {
      request[key] = Number(draft[key]);
    }
  }

  // Approval, approver, balances and Created Date are not submitted.
  return request;
}

export function createInitialCustomerDraft(detail?: CustomerDetail): CustomerDraft {
  const initial = createCustomerDraft();
  if (!detail) return initial;
  for (const key of Object.keys(initial) as (keyof CustomerDraft)[]) {
    const value = detail[key as keyof CustomerDetail];
    if (value === undefined) continue;
    Object.assign(initial, {
      [key]:
        typeof initial[key] === "boolean"
          ? value === true
          : value == null
            ? ""
            : key === "expiryDate" || key === "createdDate"
              ? String(value).slice(0, 10)
              : String(value),
    });
  }
  return initial;
}

export const customerUpdateFields = [
  "customerName",
  "address1",
  ...customerTextFields,
  ...customerSaveNumberFields,
  ...customerBooleanFields,
  "createdDate",
] as const;

export function getCustomerUpdateIssues(detail: CustomerDetail): string[] {
  // Do not confuse explicit null/false/zero with a property omitted by GET.
  const missing = [...customerUpdateFields, "type", "userAccess"].filter(
    (key) => !Object.hasOwn(detail, key) || detail[key as keyof CustomerDetail] === undefined,
  );
  const issues = missing.length
    ? [`GET is missing fields required to preserve this customer: ${missing.join(", ")}.`]
    : [];
  const invalid = customerSaveNumberFields.filter(
    (key) => key in detail && (typeof detail[key] !== "number" || !Number.isFinite(detail[key])),
  );
  const invalidBooleans = customerBooleanFields.filter(
    (key) => key in detail && typeof detail[key] !== "boolean",
  );
  const invalidText = ["customerName", "address1", ...customerTextFields].filter((key) => {
    const value = detail[key as keyof CustomerDetail];
    return key in detail && value !== null && typeof value !== "string";
  });
  if (invalid.length || invalidBooleans.length || invalidText.length) {
    issues.push(
      `GET returned invalid field values: ${[...invalid, ...invalidBooleans, ...invalidText].join(", ")}.`,
    );
  }
  if (
    "createdDate" in detail &&
    (!detail.createdDate || !Number.isFinite(Date.parse(detail.createdDate)))
  ) {
    issues.push(
      "GET must return a valid createdDate; PUT replaces an absent/null date with today.",
    );
  }
  // The current PUT also hard-codes these columns, independently of the body.
  if ("type" in detail && detail.type !== "C")
    issues.push("PUT forces type to C and cannot preserve this customer's type.");
  if ("userAccess" in detail && detail.userAccess !== "")
    issues.push("PUT clears userAccess and cannot preserve this customer's access setting.");
  return issues;
}

export function buildUpdateCustomerRequest(
  draft: CustomerDraft,
  company: string,
  detail: CustomerDetail,
): CustomerUpdateRequest {
  const issues = getCustomerUpdateIssues(detail);
  if (issues.length) throw new Error(issues.join(" "));
  const initial = createInitialCustomerDraft(detail);
  const createRequest = buildCreateCustomerRequest({ ...draft, code: detail.code }, company);
  const request: CustomerUpdateRequest = {
    company: createRequest.company,
    customerName: createRequest.customerName,
    address1: createRequest.address1,
    gstInclusive: draft.gstInclusive,
    autoSendEmail: detail.autoSendEmail!,
    allowInvoiceOnDeliveryOrderOnly: draft.allowInvoiceOnDeliveryOrderOnly,
    webOrderMarkingMandatory: draft.webOrderMarkingMandatory,
    inactive: draft.inactive,
  };
  for (const key of customerUpdateFields) {
    // Preserve untouched values exactly, including nulls, balances and date/time precision.
    const readOnly =
      key === "createdDate" ||
      key === "creditUsed" ||
      key === "creditUsedOnDeliveryOrder" ||
      key === "autoSendEmail";
    const value =
      readOnly || draft[key] === initial[key]
        ? detail[key as keyof CustomerDetail]
        : (customerSaveNumberFields as readonly string[]).includes(key)
          ? Number(draft[key])
          : createRequest[key];
    Object.assign(request, { [key]: value });
  }
  return request;
}

export function customerErrorMessage(error: unknown): string {
  if (error && typeof error === "object") {
    if ("data" in error) return customerErrorMessage(error.data);
    if ("message" in error && typeof error.message === "string") {
      return error.message;
    }
    if ("title" in error && typeof error.title === "string") {
      return error.title;
    }
    if ("error" in error && typeof error.error === "string") {
      return error.error;
    }
  }

  return "Customer service is unavailable. Your entries have been retained.";
}
