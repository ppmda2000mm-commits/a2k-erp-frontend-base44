import type { FormSetting } from "@/features/common/form-settings/form-settings.types";
import type { SavedSalesOrder } from "./types/saved-sales-order.types";

// MVC _ScriptFormSettingExt.cshtml uses these exact, case-sensitive FieldName keys.
// ExcelTemplate has no settings wrapper ID. CT's CO wrapper does not match the
// shared CreateCTButton selector, so its visibility contract remains unverified.
export const coFooterActions = [
  { label: "Exchange Rate", fieldName: "ExchangeRateButton" },
  { label: "Close Order", fieldName: "CloseOrderButton" },
  { label: "Clear & Close", fieldName: "CleanCloseOrderButton" },
  { label: "Clone", fieldName: "CloneButton" },
  { label: "Create PO", fieldName: "CreatePOButton" },
  { label: "Pending Only", fieldName: "PendingOnlyButton" },
  { label: "Flush Details", fieldName: "FlushDetailsButton" },
  { label: "Excel Template", fieldName: null },
  { label: "Create CE", fieldName: "CreateCEButton", permission: "isAllowCreateCE" },
  { label: "Create DO", fieldName: "CreateDOButton", permission: "isAllowCreateCE" },
  { label: "Create CA", fieldName: "CreateCAButton", permission: "isAllowCreateCA" },
  { label: "Create CK", fieldName: "CreateCKButton" },
  { label: "Production Order", fieldName: "ProductionOrderButton" },
  { label: "Sales Order History", fieldName: "COHistoryButton" },
  { label: "Negative Stock Check", fieldName: "NegativeStockCheckButton" },
  { label: "Create CT", fieldName: null, permission: "AllowToCreateCTFromCO" },
] as const;

export type CoFooterAction = (typeof coFooterActions)[number];
export type CoFooterPermissions = {
  isAllowCreateCE?: boolean;
  isAllowCreateCA?: boolean;
  AllowToCreateCTFromCO?: boolean;
};

export function coFooterActionVisible(action: CoFooterAction, settings: FormSetting[]) {
  // MVC hides only when a matching row exists and Display is false.
  return settings.find((row) => row.fieldName === action.fieldName)?.display ?? true;
}

export function coFooterActionBlockedReason(
  action: CoFooterAction,
  order: SavedSalesOrder | undefined,
  permissions: CoFooterPermissions | undefined,
) {
  if ("permission" in action) {
    if (permissions?.[action.permission] !== true)
      return `${action.permission} is not granted or is unavailable from the backend.`;
    if (
      action.permission !== "AllowToCreateCTFromCO" &&
      (!order ||
        order.header.transactionNumber <= 0 ||
        !order.lines.some((line) => line.clearFlag === "N" && (line.orderQuantity ?? 0) > 0))
    )
      return "A saved order with an uncleared positive-quantity line is required.";
  }
  return `${action.label} has no connected CO action handler.`;
}
