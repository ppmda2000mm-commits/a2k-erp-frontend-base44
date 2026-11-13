import type { SavedSalesOrderHeader } from "./types/saved-sales-order.types";

export type CoSavedTotals = { billAmount: number; gstAmount: number | null };

export function readCoSavedTotals(header: SavedSalesOrderHeader): CoSavedTotals {
  if (typeof header.billAmount !== "number" || !Number.isFinite(header.billAmount))
    throw new Error("The saved order response has no valid bill amount. Retry refresh.");
  // GST is optional in the current GET contract. Never substitute GST rate,
  // a local recalculation, an old value or zero for the stored GST amount.
  return {
    billAmount: header.billAmount,
    gstAmount:
      typeof header.gstAmount === "number" && Number.isFinite(header.gstAmount)
        ? header.gstAmount
        : null,
  };
}
