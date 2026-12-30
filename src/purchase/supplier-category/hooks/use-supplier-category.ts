import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptySupplierCategoryDraft, createInitialSupplierCategories } from "@/purchase/supplier-category/data/supplier-category-mock-data";
import type { SupplierCategoryDraft, SupplierCategoryRow, SupplierCategorySort } from "@/purchase/supplier-category/types/supplier-category.types";

const REQUIRED_MESSAGE = "Category and Description are required.";

const DEFAULT_SORT: SupplierCategorySort = { key: "category", direction: "asc" };

function matchesCategoryFilter(row: SupplierCategoryRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.category.toLocaleLowerCase().includes(term);
}

function validateDraft(draft: SupplierCategoryDraft) {
  return draft.category.trim() !== "" && draft.description.trim() !== "";
}

function buildRow(draft: SupplierCategoryDraft, id: string): SupplierCategoryRow {
  return {
    category: draft.category.trim(),
    description: draft.description.trim(),
    id,
  };
}

export function useSupplierCategory() {
  return useEditableList({
    initialRows: createInitialSupplierCategories,
    createEmptyDraft: createEmptySupplierCategoryDraft,
    buildRow,
    idPrefix: "scg",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Supplier category added.",
      updated: "Supplier category updated.",
      deleted: "Supplier category deleted.",
    },
    filterRow: matchesCategoryFilter,
    clearErrorOnKeys: ["category", "description"],
  });
}

export type SupplierCategoryState = ReturnType<typeof useSupplierCategory>;
