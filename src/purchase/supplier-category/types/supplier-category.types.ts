export type SupplierCategoryRow = {
  id: string;
  category: string;
  description: string;
};

export type SupplierCategoryDraft = Omit<SupplierCategoryRow, "id">;

export type SupplierCategorySortKey = "category" | "description";

export type SupplierCategorySort = {
  key: SupplierCategorySortKey;
  direction: "asc" | "desc";
};
