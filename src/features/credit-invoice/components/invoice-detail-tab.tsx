import { InvoiceFooterDetails } from "@/features/credit-invoice/components/invoice-footer-details";
import { InvoiceItemsTable } from "@/features/credit-invoice/components/invoice-items-table";

export function InvoiceDetailTab() {
  return (
    <div>
      <InvoiceItemsTable />
      <InvoiceFooterDetails />
    </div>
  );
}
