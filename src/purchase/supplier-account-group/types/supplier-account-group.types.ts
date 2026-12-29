export type SupplierAccountGroupRow = {
  id: string;
  group: string;
  description: string;
  purchase: string;
  creditor: string;
  purchaseReturn: string;
  discount: string;
};

export type SupplierAccountGroupDraft = Omit<SupplierAccountGroupRow, "id">;

export type SupplierAccountGroupSortKey =
  | "group"
  | "description"
  | "purchase"
  | "creditor"
  | "purchaseReturn"
  | "discount";

export type SupplierAccountGroupSort = {
  key: SupplierAccountGroupSortKey;
  direction: "asc" | "desc";
};
