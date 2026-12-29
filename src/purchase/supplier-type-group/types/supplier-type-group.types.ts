export type SupplierTypeGroupRow = {
  id: string;
  group: string;
  description: string;
};

export type SupplierTypeGroupDraft = Omit<SupplierTypeGroupRow, "id">;

export type SupplierTypeGroupSortKey = "group" | "description";

export type SupplierTypeGroupSort = {
  key: SupplierTypeGroupSortKey;
  direction: "asc" | "desc";
};
