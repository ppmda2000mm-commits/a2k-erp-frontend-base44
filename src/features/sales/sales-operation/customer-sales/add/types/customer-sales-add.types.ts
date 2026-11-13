export type SalesOrderLine = {
  id: number;
  serverSerialNumber?: number;
  serverDetailSerialNumber?: number;
  quotationReferencesKnown?: boolean;
  serverIdentityMissing?: boolean;
  referenceLocked?: boolean;
  gstRate?: number;
  gstTypeSelected?: boolean;
  stockUom?: string;
  isFoc?: boolean;
  calculationInputs?: {
    pwdDiscountAmount?: number | null;
    withholdingTaxRate?: number | null;
    withholdingTaxType?: string | null;
  };
  discount1?: number;
  discount2?: number;
  discount3?: number;
  product: string;
  description: string;
  quantity: string;
  uom: string;
  price: string;
  cs: string;
  listPrice: string;
  details?: OrderLineDetails;
};

export type OrderLineDetails = {
  legacy: Record<string, string>;
  aliasUom: string;
  aliasUom2: string;
  warrantyDate: string;
  warranty: string;
  customerWarranty: string;
  quotationNumber: string;
  quotationLineNumber: string;
  rrpPriceLevel: string;
  gstType: string;
  warehouse: string;
  additionalDescriptions: string[];
  purchaseOrder: string;
  deliveryDate: string;
  serviceCost: string;
  deliveryGroup: string;
  lineRemarks: string;
  itemMemo: string;
  discount1: string;
  discount2: string;
  discount3: string;
};

export type OrderLineDraft = SalesOrderLine & { details: OrderLineDetails };

export type SalesOrderFields = {
  gstFixed: string;
  roundingDifference: string;
  location: string;
  address5: string;
  docNo: string;
  date: string;
  salesPerson: string;
  currency: string;
  custPo: string;
  exchangeRate: string;
  deliveryDate: string;
  deliveryTerm: string;
  indicativeWarehouse: string;
  leadTime: string;
  contact: string;
  pdsu1: string;
  pdsu2: string;
  pdsu3: string;
  pdsu4: string;
  tranNarration: string;
  narration: string;
  delivery: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  postalCode: string;
  city: string;
  deliveryCountry: string;
  deliveryInfo: string;
  mod: string;
  paymentTerm: string;
  paymentMode: string;
};

// Supplied by the trusted host/company context, never inferred from customer data.
export type CustomerSalesDeliveryContext = {
  company: string;
  canMaintainCustomers?: boolean;
  AccessCustomerPriceTable?: boolean;
  SalespersonByLocation?: boolean;
  MODByLocation?: boolean;
};

export type SalesOrderFlags = {
  taxInclusive: boolean;
  b2b: boolean;
  notify: boolean;
};

export type ExchangeRateChoice = {
  currency: string;
  defaultRate: number;
  latestRate: number;
  latestRateDate: string | null;
};

export const customerSalesTabs = [
  "Order Detail",
  "Shipping",
  "Additional Detail",
  "Customer Dept",
  "Progress Claim",
  "Profit Estimator",
  "Consol-Bill",
  "Custom",
  "Attachment",
  "Activate RR Deposit",
] as const;
