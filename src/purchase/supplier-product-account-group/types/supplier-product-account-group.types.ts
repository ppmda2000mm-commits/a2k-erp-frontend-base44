export type SupplierProductAccountGroupRow = {
  id: string;
  suppGroup: string;
  productGroup: string;
  purchAccount: string;
  purchReturnAccount: string;
};

export type SupplierProductAccountGroupDraft = Omit<SupplierProductAccountGroupRow, "id">;

export type SupplierProductAccountGroupSortKey =
  | "suppGroup"
  | "productGroup"
  | "purchAccount"
  | "purchReturnAccount";

export type SupplierProductAccountGroupSort = {
  key: SupplierProductAccountGroupSortKey;
  direction: "asc" | "desc";
};
