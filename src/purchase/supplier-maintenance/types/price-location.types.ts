/** Price & Location tab state for a supplier (frontend prototype only). */

export type SupplierLocationEntry = {
  id: string;
  location: string;
  description: string;
  postalCode: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  address5: string;
  salesPerson: string;
  deliveryMode: string;
  isDefault: boolean;
};

export type SupplierProductPrice = {
  id: string;
  productCode: string;
  actionCode: string;
  subCode: string;
  aliasCode: string;
  productName: string;
  currency: string;
  uom: string;
  purchasePrice: string;
  lastPurchasePrice: string;
  dealerPrice: string;
  retailPrice: string;
  listPrice: string;
  promoPrice: string;
};

export type SupplierGroupPrice = {
  id: string;
  groupCode: string;
  currency: string;
  purchasePrice: string;
  lastPurchasePrice: string;
};

export type SupplierPriceLocation = {
  locations: SupplierLocationEntry[];
  products: SupplierProductPrice[];
  groupPricing: SupplierGroupPrice[];
};
