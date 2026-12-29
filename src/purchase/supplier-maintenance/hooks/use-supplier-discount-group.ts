import { useRef, useState } from "react";

import { createEmptyDiscountGroupDraft } from "@/purchase/supplier-maintenance/data/discount-group-options";
import type {
  SupplierDiscountGroupDraft,
  SupplierDiscountGroupRow,
} from "@/purchase/supplier-maintenance/types/discount-group.types";

/**
 * Holds the Discount Group tab state above the tab panel so switching tabs
 * preserves the enable checkbox, discount rows and the in-progress inline entry.
 */
export function useSupplierDiscountGroup() {
  const [enabled, setEnabled] = useState(false);
  const [rows, setRows] = useState<SupplierDiscountGroupRow[]>([]);
  const [draft, setDraft] = useState<SupplierDiscountGroupDraft>(createEmptyDiscountGroupDraft);
  const idCounter = useRef(0);

  const toggleEnabled = (checked: boolean) => setEnabled(checked);

  const changeDraft = <Key extends keyof SupplierDiscountGroupDraft>(
    key: Key,
    value: SupplierDiscountGroupDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const canAddRow = enabled && draft.imGroupCode !== "";

  const addRow = () => {
    if (!canAddRow) return;
    idCounter.current += 1;
    setRows((current) => [...current, { ...draft, id: `dgrp-new-${idCounter.current}` }]);
    setDraft(createEmptyDiscountGroupDraft());
  };

  const removeRow = (id: string) => {
    setRows((current) => current.filter((row) => row.id !== id));
  };

  return {
    enabled,
    toggleEnabled,
    rows,
    draft,
    changeDraft,
    canAddRow,
    addRow,
    removeRow,
  };
}

export type SupplierDiscountGroupState = ReturnType<typeof useSupplierDiscountGroup>;
