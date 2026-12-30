import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptySupplierProductAccountGroupDraft, createInitialSupplierProductAccountGroups } from "@/purchase/supplier-product-account-group/data/supplier-product-account-group-mock-data";
import type { SupplierProductAccountGroupDraft, SupplierProductAccountGroupRow, SupplierProductAccountGroupSort } from "@/purchase/supplier-product-account-group/types/supplier-product-account-group.types";

const REQUIRED_MESSAGE =
  "Supplier group, product group, purchase account and purchase return account are required.";

const DEFAULT_SORT: SupplierProductAccountGroupSort = { key: "suppGroup", direction: "asc" };

function validateDraft(draft: SupplierProductAccountGroupDraft) {
  return (
    draft.suppGroup.trim() !== "" &&
    draft.productGroup.trim() !== "" &&
    draft.purchAccount.trim() !== "" &&
    draft.purchReturnAccount.trim() !== ""
  );
}

function buildRow(
  draft: SupplierProductAccountGroupDraft,
  id: string,
): SupplierProductAccountGroupRow {
  return { ...draft, id };
}

export function useSupplierProductAccountGroup() {
  return useEditableList({
    initialRows: createInitialSupplierProductAccountGroups,
    createEmptyDraft: createEmptySupplierProductAccountGroupDraft,
    buildRow,
    idPrefix: "spag",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Supplier/product account group added.",
      updated: "Supplier/product account group updated.",
      deleted: "Supplier/product account group deleted.",
    },
  });
}

export type SupplierProductAccountGroupState = ReturnType<typeof useSupplierProductAccountGroup>;
