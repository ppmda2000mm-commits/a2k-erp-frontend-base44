import type { SupplierDiscountGroupDraft } from "@/purchase/supplier-maintenance/types/discount-group.types";
import type { CodeNameOption } from "./supplier-form-options";

/** Frontend-only mock options for the Supplier Maintenance Discount Group tab. */

export const IM_GROUP_OPTIONS: CodeNameOption[] = [
  { code: "IMG001", name: "General Merchandise" },
  { code: "IMG002", name: "Electronics" },
  { code: "IMG003", name: "Household Products" },
  { code: "IMG004", name: "Furniture" },
  { code: "IMG005", name: "Office Supplies" },
];

export const ROUND_OPTIONS: CodeNameOption[] = [
  { code: "RD001", name: "Round Up" },
  { code: "RD002", name: "Round Down" },
  { code: "RD003", name: "Nearest Integer" },
  { code: "RD004", name: "No Rounding" },
];

export function createEmptyDiscountGroupDraft(): SupplierDiscountGroupDraft {
  return {
    imGroupCode: "",
    level1: "",
    level2: "",
    level3: "",
    exchangeRate: "",
    roundCode: "",
  };
}
