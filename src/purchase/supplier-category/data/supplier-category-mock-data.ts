import type {
  SupplierCategoryDraft,
  SupplierCategoryRow,
} from "../types/supplier-category.types";

/** Frontend-only records. Supplied values are preserved exactly. */
const SUPPLIED_RECORDS: SupplierCategoryDraft[] = [
  { category: "SCG1", description: "Supplier 1" },
  { category: "SCG2", description: "Supplier 2" },
  { category: "SCG3", description: "Supplier 3" },
];

export function createEmptySupplierCategoryDraft(): SupplierCategoryDraft {
  return { category: "", description: "" };
}

export function createInitialSupplierCategories(): SupplierCategoryRow[] {
  return SUPPLIED_RECORDS.map((row, index) => ({
    ...row,
    id: `scg-${index + 1}`,
  }));
}
