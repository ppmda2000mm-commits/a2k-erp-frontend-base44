import { useState } from "react";

import {
  createEmptyBankInformation,
  type SupplierBankInformation,
} from "@/purchase/supplier-maintenance/types/bank-information.types";

/**
 * Holds the Bank Information tab state above the tab panel so switching tabs
 * preserves the entered values.
 */
export function useSupplierBankInformation(initial: SupplierBankInformation = createEmptyBankInformation()) {
  const [values, setValues] = useState<SupplierBankInformation>(initial);

  const changeField = <Key extends keyof SupplierBankInformation>(
    key: Key,
    value: SupplierBankInformation[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return { values, changeField };
}

export type SupplierBankInformationState = ReturnType<typeof useSupplierBankInformation>;
