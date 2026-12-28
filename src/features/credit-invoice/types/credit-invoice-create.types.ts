export type CreditInvoiceHeader = {
  type: string;
  customer: string;
  salesPerson: string;
  currency: string;
  narration: string;
  docNo: string;
  customerName: string;
  product: string;
  customerPO: string;
  exchangeRate: string;
  refRate: string;
  selfCollect: string;
  docStatus: string;
  date: string;
  taxInclusive: boolean;
  consolidatedEInvoice: boolean;
};

export type InvoiceLineItem = {
  id: string;
  product: string;
  productDescription: string;
  lotId: string;
  warehouse: string;
  quantity: number;
  uom: string;
  unitPrice: number;
  discount?: number;
  discountedUnitPrice?: number;
  taxAmount?: number;
  withholdingTaxAmount?: number;
  valueBeforeDiscount?: number;
  value: number;
  taxType?: string;
  withholdingTaxType?: string;
  total: number;
  listPrice: number;
};

export type DeliveryInformation = {
  deliveryTo: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  address5: string;
};

export type PaymentTermsInformation = {
  deliveryMode: string;
  paymentTerm: string;
  paymentMode: string;
  invoiceType: string;
  buyerReference: string;
  vendorId: string;
};

export type InvoiceTotals = {
  subTotal: number;
  discount: number;
  taxable: number;
  tax: number;
  withholdingTax: number;
  roundingDifference: number;
  scPwdDiscount: number;
  billAmount: number;
};

export type CreditInvoiceFormValues = {
  header: CreditInvoiceHeader;
  delivery: DeliveryInformation;
  terms: PaymentTermsInformation;
  totals: InvoiceTotals;
};
