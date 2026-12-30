import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptySupplierAccountGroupDraft, createInitialSupplierAccountGroups } from "@/purchase/supplier-account-group/data/supplier-account-group-mock-data";
import type { SupplierAccountGroupDraft, SupplierAccountGroupRow, SupplierAccountGroupSort } from "@/purchase/supplier-account-group/types/supplier-account-group.types";

const REQUIRED_MESSAGE = "Group and Description are required.";

const DEFAULT_SORT: SupplierAccountGroupSort = { key: "group", direction: "asc" };

function matchesGroupFilter(row: SupplierAccountGroupRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.group.toLocaleLowerCase().includes(term);
}

function validateDraft(draft: SupplierAccountGroupDraft) {
  return draft.group.trim() !== "" && draft.description.trim() !== "";
}

function buildRow(draft: SupplierAccountGroupDraft, id: string): SupplierAccountGroupRow {
  return {
    ...draft,
    group: draft.group.trim(),
    description: draft.description.trim(),
    id,
  };
}

export function useSupplierAccountGroup() {
  return useEditableList({
    initialRows: createInitialSupplierAccountGroups,
    createEmptyDraft: createEmptySupplierAccountGroupDraft,
    buildRow,
    idPrefix: "sag",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Supplier account group added.",
      updated: "Supplier account group updated.",
      deleted: "Supplier account group deleted.",
    },
    filterRow: matchesGroupFilter,
    clearErrorOnKeys: ["group", "description"],
  });
}

export type SupplierAccountGroupState = ReturnType<typeof useSupplierAccountGroup>;
