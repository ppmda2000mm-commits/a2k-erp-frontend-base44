// Registered in app/router.tsx; saved identifiers select the editor's edit mode.
export function salesOrderEditUrl(
  company: string,
  transactionType: string,
  transactionNumber: number,
): string {
  return `/sales/customer-sales-order-new/add?${new URLSearchParams({ company, transactionType, transactionNumber: String(transactionNumber) })}`;
}

export type SalesOrderActionHandler = (trnType: string, trnNo: number) => void;
