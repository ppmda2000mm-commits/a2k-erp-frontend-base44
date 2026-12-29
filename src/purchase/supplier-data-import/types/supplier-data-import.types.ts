export type SupplierImportSortDirection = "asc" | "desc";

export type SupplierImportSort<Key extends string> = {
  key: Key;
  direction: SupplierImportSortDirection;
};

/** Supplier fields offered by the field mapping dropdowns. */
export const SUPPLIER_IMPORT_FIELDS = ["Company", "Code", "CName", "Type"] as const;

export type SupplierImportField = (typeof SUPPLIER_IMPORT_FIELDS)[number];

export type SupplierPreviewSortKey = "company" | "code" | "cname" | "type";

export type SupplierMappingSortKey = "columnName" | "mappedColumnName";
