import { useState } from "react";

/**
 * Holds the Remarks tab content above the tab panel so switching tabs
 * preserves the rich-text editor value.
 */
export function useSupplierRemarks(initial = "") {
  const [html, setHtml] = useState(initial);
  return { html, setHtml };
}

export type SupplierRemarksState = ReturnType<typeof useSupplierRemarks>;
