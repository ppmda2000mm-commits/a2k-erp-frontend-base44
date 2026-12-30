import { useEditableList } from "@/hooks/use-editable-list";
import { createEmptyUnitOfMeasureDraft, createInitialUnitOfMeasures } from "@/purchase/unit-of-measure/data/unit-of-measure-mock-data";
import type { UnitOfMeasureDraft, UnitOfMeasureRow, UnitOfMeasureSort } from "@/purchase/unit-of-measure/types/unit-of-measure.types";

const REQUIRED_MESSAGE = "Code and Description are required.";

const DEFAULT_SORT: UnitOfMeasureSort = { key: "code", direction: "asc" };

function validateDraft(draft: UnitOfMeasureDraft) {
  return draft.code.trim() !== "" && draft.description.trim() !== "";
}

function buildRow(draft: UnitOfMeasureDraft, id: string): UnitOfMeasureRow {
  return {
    code: draft.code.trim(),
    description: draft.description.trim(),
    remarks: draft.remarks.trim(),
    peppolCode: draft.peppolCode.trim(),
    id,
  };
}

export function useUnitOfMeasure() {
  return useEditableList({
    initialRows: createInitialUnitOfMeasures,
    createEmptyDraft: createEmptyUnitOfMeasureDraft,
    buildRow,
    idPrefix: "uom",
    defaultSort: DEFAULT_SORT,
    validate: validateDraft,
    requiredMessage: REQUIRED_MESSAGE,
    messages: {
      added: "Unit of measure added.",
      updated: "Unit of measure updated.",
      deleted: "Unit of measure deleted.",
    },
  });
}

export type UnitOfMeasureState = ReturnType<typeof useUnitOfMeasure>;
