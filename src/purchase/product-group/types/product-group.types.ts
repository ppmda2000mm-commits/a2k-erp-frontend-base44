export type ProductGroupRow = {
  id: string;
  group: string;
  description: string;
  productManager: string;
  pictureLocation: string;
};

export type ProductGroupDraft = Omit<ProductGroupRow, "id">;

export type ProductGroupSortKey = "group" | "description" | "productManager" | "pictureLocation";

export type ProductGroupSort = {
  key: ProductGroupSortKey;
  direction: "asc" | "desc";
};
