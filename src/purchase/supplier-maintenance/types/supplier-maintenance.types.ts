export type SupplierStatus = "Active" | "Inactive";

export type SupplierStatusFilter = SupplierStatus | "All";

export type CreditPeriodUnit = "D" | "W" | "M";

export type SupplierBase = {
  code: string;
  name: string;
  group: string;
  accountGroup: string;
  buyer: string;
  shortName: string;
};

/** Detail form fields shown on the Supplier Maintenance Detail tab. */
export type SupplierDetail = {
  type: string;
  inactive: boolean;
  nonPo: boolean;
  address: string;
  postalCode: string;
  city: string;
  country: string;
  territory: string;
  telephoneOffice: string;
  telephoneResidence: string;
  mobile: string;
  fax: string;
  email: string;
  contact: string;
  whatsAppReceiptNumber: string;
  expiryDate: string;
  category: string;
  deliveryTerm: string;
  deliveryMode: string;
  defaultPdsu: string;
  remarks: string;
  createdDate: string;
  commercialPercentage: string;
  password: string;
  defaultCurrency: string;
  paymentMode: string;
  paymentTerm: string;
  priceType: string;
  discountGroup: string;
  defaultLineDiscount: string;
  defaultRebate: string;
  creditPeriod: string;
  creditPeriodUnit: CreditPeriodUnit;
  checkCreditLimit: boolean;
  creditUsedInv: string;
  creditUsedGrn: string;
};

export type Supplier = SupplierBase &
  SupplierDetail & {
    id: number;
    status: SupplierStatus;
  };

/** Listing criteria shown on the Supplier Maintenance page. */
export type SupplierFilters = {
  code: string;
  description: string;
  shortName: string;
  group: string;
  status: SupplierStatusFilter;
};
