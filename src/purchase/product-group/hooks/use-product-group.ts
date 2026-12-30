import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptyProductGroupDraft, createInitialProductGroups } from "@/purchase/product-group/data/product-group-mock-data";
import type { ProductGroupDraft, ProductGroupRow, ProductGroupSort } from "@/purchase/product-group/types/product-group.types";

const REQUIRED_MESSAGE = "Group and Description are required.";

const DEFAULT_SORT: ProductGroupSort = { key: "group", direction: "asc" };

function matchesGroupFilter(row: ProductGroupRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.group.toLocaleLowerCase().includes(term);
}

function validateDraft(draft: ProductGroupDraft) {
  return draft.group.trim() !== "" && draft.description.trim() !== "";
}

function buildRow(draft: ProductGroupDraft, id: string): ProductGroupRow {
  return {
    group: draft.group.trim(),
    description: draft.description.trim(),
    productManager: draft.productManager.trim(),
    pictureLocation: draft.pictureLocation.trim(),
    id,
  };
}

/** New quick-add rows start without a picture location. */
function buildNewRow(draft: ProductGroupDraft, id: string): ProductGroupRow {
  return { ...buildRow(draft, id), pictureLocation: "" };
}

export function useProductGroup() {
  return useEditableList({
    initialRows: createInitialProductGroups,
    createEmptyDraft: createEmptyProductGroupDraft,
    buildRow,
    buildNewRow,
    idPrefix: "pg",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Product group added.",
      updated: "Product group updated.",
      deleted: "Product group deleted.",
    },
    filterRow: matchesGroupFilter,
    clearErrorOnKeys: ["group", "description"],
  });
}

export type ProductGroupState = ReturnType<typeof useProductGroup>;
