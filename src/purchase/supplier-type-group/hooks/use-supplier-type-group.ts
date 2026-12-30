import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptySupplierTypeGroupDraft, createInitialSupplierTypeGroups } from "@/purchase/supplier-type-group/data/supplier-type-group-mock-data";
import type { SupplierTypeGroupDraft, SupplierTypeGroupRow, SupplierTypeGroupSort } from "@/purchase/supplier-type-group/types/supplier-type-group.types";

const REQUIRED_MESSAGE = "Group and Description are required.";

const DEFAULT_SORT: SupplierTypeGroupSort = { key: "group", direction: "asc" };

function validateDraft(draft: SupplierTypeGroupDraft) {
  return draft.group.trim() !== "" && draft.description.trim() !== "";
}

function buildRow(draft: SupplierTypeGroupDraft, id: string): SupplierTypeGroupRow {
  return { group: draft.group.trim(), description: draft.description.trim(), id };
}

export function useSupplierTypeGroup() {
  return useEditableList({
    initialRows: createInitialSupplierTypeGroups,
    createEmptyDraft: createEmptySupplierTypeGroupDraft,
    buildRow,
    idPrefix: "stg",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Supplier type group added.",
      updated: "Supplier type group updated.",
      deleted: "Supplier type group deleted.",
    },
    confirmCancelIfDirty: true,
  });
}

export type SupplierTypeGroupState = ReturnType<typeof useSupplierTypeGroup>;
