export const productTextFields = [
  "productName",
  "otherDescription",
  "remarks",
  "type",
  "accountGroup",
  "group",
  "usage",
  "manufacturer",
  "manufacturerCode",
  "brand",
  "model",
  "made",
  "size",
  "abc",
  "packInfo",
  "stockUnit",
  "purchaseUnit",
  "salesUnit",
  "biggestUnit",
  "defaultWarehouse",
  "costType",
  "priceType",
  "currency",
  "barcode",
  "packingType",
  "salesGstType",
  "purchaseGstType",
  "mainProductCategory",
  "subProductCategory",
  "countryCode",
] as const;
export const productNumberFields = [
  "minStockLevel",
  "maxStockLevel",
  "reorderLevel",
  "reorderQuantity",
  "weightedCost",
  "fifoCost",
  "standardCost",
  "otherCost",
  "lastLandedCost",
  "purchasePrice",
  "lastSellingPrice",
  "dealerPrice",
  "retailPrice",
  "listPrice",
  "promotionPrice",
  "minimumPrice",
  "weight",
  "volume",
] as const;
export const productBooleanFields = [
  "obsolete",
  "obsoleteInReport",
  "isLotItem",
  "serialType",
  "isUid",
  "jitItem",
  "workingAsset",
  "nonStockingProduct",
  "trackExpiryDate",
  "conversionFactor",
] as const;
export type ProductUpdateRequest = Record<(typeof productTextFields)[number], string> &
  Record<(typeof productNumberFields)[number], number> &
  Record<(typeof productBooleanFields)[number], boolean>;
export type ProductCreateRequest = ProductUpdateRequest & { company: string; product: string };
export type ProductDetail = Record<string, unknown> & { company: string; product: string };
export type ProductListItem = {
  company: string;
  product: string;
  productName: string;
  stockUnit: string | null;
  salesUnit: string | null;
  listPrice: number | null;
  obsolete: boolean;
};
export type ProductMaintenancePermissions = {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
};
