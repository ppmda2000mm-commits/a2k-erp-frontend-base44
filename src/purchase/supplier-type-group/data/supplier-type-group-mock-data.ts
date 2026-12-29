import type {
  SupplierTypeGroupDraft,
  SupplierTypeGroupRow,
} from "../types/supplier-type-group.types";

/** Frontend-only illustrative records. Supplied values are preserved exactly. */
const SUPPLIED_RECORDS: SupplierTypeGroupDraft[] = [
  { group: "AF", description: "Africa" },
  { group: "Ind", description: "Indonesia" },
  { group: "ML", description: "Malaysia" },
  { group: "SG", description: "Singapore" },
  { group: "SUP-", description: "SUPPLIER Code" },
  { group: "THL", description: "Thailand" },
  { group: "USA", description: "United States of America" },
];

export function createEmptySupplierTypeGroupDraft(): SupplierTypeGroupDraft {
  return { group: "", description: "" };
}

export function createInitialSupplierTypeGroups(): SupplierTypeGroupRow[] {
  return SUPPLIED_RECORDS.map((row, index) => ({
    ...row,
    id: `stg-${index + 1}`,
  }));
}
