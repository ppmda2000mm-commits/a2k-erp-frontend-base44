import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptyDeliveryModeDraft, createInitialDeliveryModes } from "@/purchase/delivery-mode/data/delivery-mode-mock-data";
import type { DeliveryModeDraft, DeliveryModeRow, DeliveryModeSort } from "@/purchase/delivery-mode/types/delivery-mode.types";

const REQUIRED_MESSAGE = "Mode and Description are required.";

const DEFAULT_SORT: DeliveryModeSort = { key: "mode", direction: "asc" };

function matchesModeFilter(row: DeliveryModeRow, filterText: string) {
  const term = filterText.trim().toLocaleLowerCase();
  return !term || row.mode.toLocaleLowerCase().includes(term);
}

function validateDraft(draft: DeliveryModeDraft) {
  return draft.mode.trim() !== "" && draft.description.trim() !== "";
}

function buildRow(draft: DeliveryModeDraft, id: string): DeliveryModeRow {
  return { mode: draft.mode.trim(), description: draft.description.trim(), id };
}

export function useDeliveryMode() {
  return useEditableList({
    initialRows: createInitialDeliveryModes,
    createEmptyDraft: createEmptyDeliveryModeDraft,
    buildRow,
    idPrefix: "dm",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Delivery mode added.",
      updated: "Delivery mode updated.",
      deleted: "Delivery mode deleted.",
    },
    filterRow: matchesModeFilter,
    clearErrorOnKeys: ["mode", "description"],
  });
}

export type DeliveryModeState = ReturnType<typeof useDeliveryMode>;
