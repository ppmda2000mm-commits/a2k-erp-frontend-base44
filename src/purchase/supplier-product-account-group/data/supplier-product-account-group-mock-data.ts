import type {
  SupplierProductAccountGroupDraft,
  SupplierProductAccountGroupRow,
} from "../types/supplier-product-account-group.types";

/** Frontend-only sample records. Supplied values are preserved exactly. */
const SUPPLIED_RECORDS: SupplierProductAccountGroupDraft[] = [
  { suppGroup: "AA", productGroup: "STK2", purchAccount: "L30300", purchReturnAccount: "L30100" },
  { suppGroup: "OTH", productGroup: "HW", purchAccount: "A00202", purchReturnAccount: "A00203" },
  { suppGroup: "OTH", productGroup: "STK1", purchAccount: "L35500", purchReturnAccount: "L35500" },
  { suppGroup: "SAG", productGroup: "STK1", purchAccount: "L35500", purchReturnAccount: "L35500" },
  { suppGroup: "Sup", productGroup: "SVS1", purchAccount: "A00202", purchReturnAccount: "A00203" },
  { suppGroup: "TC", productGroup: "STK1", purchAccount: "L35500", purchReturnAccount: "L35500" },
  { suppGroup: "TC", productGroup: "Z_AD", purchAccount: "A00200", purchReturnAccount: "A00201" },
  { suppGroup: "Test", productGroup: "Z_AD", purchAccount: "L35500", purchReturnAccount: "A00200" },
];

/** Illustrative dropdown options based on the supplied record codes. */
export const SUPPLIER_GROUP_OPTIONS = ["AA", "OTH", "SAG", "Sup", "TC", "Test"] as const;

export const PRODUCT_GROUP_OPTIONS = ["HW", "STK1", "STK2", "SVS1", "Z_AD"] as const;

export const ACCOUNT_CODE_OPTIONS = Array.from(
  new Set(
    SUPPLIED_RECORDS.flatMap((row) => [row.purchAccount, row.purchReturnAccount]).filter(Boolean),
  ),
).sort((first, second) => first.localeCompare(second, undefined, { numeric: true }));

export function createEmptySupplierProductAccountGroupDraft(): SupplierProductAccountGroupDraft {
  return {
    suppGroup: "",
    productGroup: "",
    purchAccount: "",
    purchReturnAccount: "",
  };
}

export function createInitialSupplierProductAccountGroups(): SupplierProductAccountGroupRow[] {
  return SUPPLIED_RECORDS.map((row, index) => ({
    ...row,
    id: `spag-${index + 1}`,
  }));
}
