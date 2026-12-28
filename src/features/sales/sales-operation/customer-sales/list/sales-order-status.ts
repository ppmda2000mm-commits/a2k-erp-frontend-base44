import type { SalesOrderRow } from "./types/customer-sales-list.types";
export const salesOrderStatuses = {
  green: "Fully Delivered And Invoiced",
  red: "Not Delivered / Partially Delivered / Not Invoiced",
  blue: "Transaction that Already CK",
  cyan: "Transaction that is Not Yet CK",
} as const;
export function deliveryStatus(order: SalesOrderRow) {
  if (order.flagStatus === undefined || order.flagStatus === null) return null;
  return order.flagStatus === 0 && !!order.refInvNo?.trim() ? "green" : "red";
}
export function ckStatus(order: SalesOrderRow) {
  return order.ckFlagStatus === 1 ? "blue" : order.ckFlagStatus === 0 ? "cyan" : null;
}
