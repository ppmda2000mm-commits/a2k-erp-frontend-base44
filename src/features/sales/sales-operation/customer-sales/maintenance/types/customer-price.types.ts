export type CustomerPriceKey = {
  company: string;
  code: string;
  product: string;
  currency: string;
  productSubCode: string;
  uom: string;
};
export type CustomerProductPriceRequest = CustomerPriceKey & {
  aliasCode: string;
  subcodeDescription: string;
  sellingPrice: number | null;
  lastSellPrice: number | null;
  dealerPrice: number | null;
  retailPrice: number | null;
  listPrice: number | null;
  promotionPrice: number | null;
};
export type CustomerProductPrice = CustomerProductPriceRequest & {
  productName: string;
  sellingDiscount: number | null;
  standardCost: number | null;
  transactionDateSell: string | null;
  inactive: boolean;
  specialPrice: boolean;
};
export type CustomerGroupPrice = {
  group: string;
  currency: string;
  purchasePrice: number | null;
  lastPurchasePrice: number | null;
};

export type CustomerPriceProductOption = {
  company: string;
  product: string;
  productName: string;
  stockUnit: string | null;
  salesUnit: string | null;
  listPrice: number | null;
  obsolete: boolean;
};
