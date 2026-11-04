export type CreditInvoice = {
  id: number;
  type: "CR";
  transactionNumber: string;
  referenceNumber: string;
  customerPO: string;
  transactionDate: string;
  currency: string;
  customer: string;
  amount: number;
  salesPerson: string;
};

export type InvoiceSearchBy = "number" | "reference" | "date";
