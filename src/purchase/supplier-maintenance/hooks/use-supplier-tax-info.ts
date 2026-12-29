import { useState } from "react";

import {
  createDefaultTaxInfo,
  type SupplierTaxInfo,
} from "@/purchase/supplier-maintenance/types/tax-info.types";

/**
 * Holds the Tax Info tab state above the tab panel so switching tabs
 * preserves the entered values.
 */
export function useSupplierTaxInfo(initial: SupplierTaxInfo = createDefaultTaxInfo()) {
  const [values, setValues] = useState<SupplierTaxInfo>(initial);

  const changeField = <Key extends keyof SupplierTaxInfo>(
    key: Key,
    value: SupplierTaxInfo[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return { values, changeField };
}

export type SupplierTaxInfoState = ReturnType<typeof useSupplierTaxInfo>;
