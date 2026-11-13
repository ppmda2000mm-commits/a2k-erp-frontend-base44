export type RangeMode = "number" | "reference" | "date";

export type Period = "T-M" | "T-Y" | "";

export type SalesOrdersQuery = {
  pageNumber: number;
  pageSize: number;
  transactionType: string;
  search: string;
  customer: string;
  filterType: RangeMode;
  from: string;
  to: string;
  status: "1" | "2" | "3";
  period: Period;
  sortBy: string;
  sortDirection: "asc" | "desc";
};

export type InvoiceStatus = "all" | "invoiced" | "not-invoiced";

export type SalesOrderListingSnapshot = {
  transactionType: string;
  customerCode: string;
  customerSearch: string;
  searchText: string;
  invoiceStatus: InvoiceStatus;
  rangeMode: RangeMode;
  period: Period;
  numberFrom: string;
  numberTo: string;
  referenceFrom: string;
  referenceTo: string;
  dateFrom: string;
  dateTo: string;
  query: SalesOrdersQuery;
};

// API row from response.data.data; keep wire names through the hook and table.
export type SalesOrderRow = {
  trnType: string;
  trnNo: number;
  refNo: string | null;
  trnDate: string | null;
  code: string | null;
  customerName: string | null;
  custPONumber: string | null;
  currency: string | null;
  deliveredDate: string | null;
  amount: number | null;
  refInvNo: string | null;
  refDocNo: string | null;
  salesPerson: string | null;
  status: string | null;
  flagStatus?: number | null;
  ckFlagStatus?: number | null;
};

export const salesOrderColumns = [
  "Type",
  "Trn No",
  "Ref No",
  "Trn Date",
  "Customer",
  "Customer PO",
  "Curr",
  "Delivery Date",
  "Amount",
  "Ref Inv No",
  "Ref Doc No",
  "Sales Person",
  "Delivery / Invoice",
  "CK Status",
] as const;
