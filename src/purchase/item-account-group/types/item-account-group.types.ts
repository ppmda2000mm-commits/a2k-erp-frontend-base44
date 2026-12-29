export type ItemAccountGroupType = "Stock" | "Service";

export type ItemAccountGroupRow = {
  id: string;
  name: string;
  description: string;
  type: ItemAccountGroupType;
  salesAccount: string;
  purchaseAccount: string;
  costOfSalesAccount: string;
  issueAccount: string;
  salesReturnAccount: string;
  purchaseReturnAccount: string;
  stockAdjustAccount: string;
  receiptAccount: string;
  stockAccount: string;
  closingStockAccount: string;
  active: boolean;
};

export type ItemAccountGroupDraft = Omit<ItemAccountGroupRow, "id" | "active">;

export type ItemAccountGroupSortKey =
  | "name"
  | "description"
  | "type"
  | "salesAccount"
  | "purchaseAccount"
  | "costOfSalesAccount"
  | "issueAccount"
  | "salesReturnAccount"
  | "purchaseReturnAccount"
  | "stockAdjustAccount"
  | "receiptAccount"
  | "stockAccount"
  | "closingStockAccount";

export type ItemAccountGroupSort = {
  key: ItemAccountGroupSortKey;
  direction: "asc" | "desc";
};

export type ItemAccountGroupStatusFilter = "active" | "all";

export type ItemAccountGroupFilters = {
  status: ItemAccountGroupStatusFilter;
  name: string;
  description: string;
  stock: boolean;
  service: boolean;
};
