import type { PurchaseControlAccountConfig } from "../types/purchase-control-account.types";

/** Frontend-only sample options and initial values for the standalone preview. */
export const POSTING_TYPE_OPTIONS = ["Fixed", "Variable"] as const;

export const FIXED_ACCOUNT_CODE_OPTIONS = ["501-5003", "501-5004", "501-5010"] as const;

export const FIXED_ACCOUNT_NAME_OPTIONS = [
  "Other Income (AYT)",
  "Other Income",
  "Interest Income",
] as const;

export function createInitialPurchaseControlAccountConfig(): PurchaseControlAccountConfig {
  return {
    accountName: "Creditor Account",
    postingType: "Fixed",
    fixedAccountCode: "501-5003",
    fixedAccountName: "Other Income (AYT)",
  };
}
