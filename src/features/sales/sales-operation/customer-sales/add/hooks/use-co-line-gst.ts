import { useEffect, useRef } from "react";
import { useGetMaintenanceProductQuery } from "../../product-maintenance/product-maintenance-api";
import { defaultCoGstType } from "../co-gst";
import type { OrderLineDraft } from "../types/customer-sales-add.types";

// The product list omits SalesGstType; read it from the existing product detail API.
export function useCoLineGst(company: string, draft: OrderLineDraft, fallback: string, change: (gstType: string) => void) {
  const state = useRef({ id: draft.id, selected: false });
  if (state.current.id !== draft.id) state.current = { id: draft.id, selected: false };
  const product = useGetMaintenanceProductQuery({ company, product: draft.product }, { skip: !company || !draft.product });
  const detail = product.currentData?.success ? product.currentData.data : null;
  useEffect(() => {
    if (state.current.selected || draft.gstTypeSelected || draft.serverSerialNumber != null) return;
    if (draft.product && (!detail || detail.company !== company || detail.product !== draft.product)) return;
    const code = defaultCoGstType(typeof detail?.salesGstType === "string" ? detail.salesGstType : "", fallback);
    if (code && code !== draft.details.gstType) change(code);
  }, [company, draft.gstTypeSelected, draft.product, draft.serverSerialNumber, draft.details.gstType, detail, fallback, change]);
  return () => { state.current.selected = true; };
}
