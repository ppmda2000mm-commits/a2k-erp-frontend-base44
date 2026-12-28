import type { CodeNameOption } from "./supplier-form-options";

/** Frontend-only fictional mock options for the Supplier Maintenance Tax Info tab. */

export const TAX_TYPE_OPTIONS: CodeNameOption[] = [
  { code: "TT001", name: "Supply GST 9% Deemed Supplies" },
  { code: "TT002", name: "Standard-Rated Supplies" },
  { code: "TT003", name: "Zero-Rated Supplies" },
  { code: "TT004", name: "Exempt Supplies" },
];

export const TAX_OPTIONS: CodeNameOption[] = [
  { code: "TAX001", name: "Add GST" },
  { code: "TAX002", name: "No GST" },
  { code: "TAX003", name: "GST Exempt" },
];

export const INDUSTRY_CLASSIFICATION_OPTIONS: CodeNameOption[] = [
  { code: "SIC001", name: "Activities of call centres" },
  { code: "SIC002", name: "Software development activities" },
  { code: "SIC003", name: "Wholesale trade" },
  { code: "SIC004", name: "Retail sale activities" },
];
