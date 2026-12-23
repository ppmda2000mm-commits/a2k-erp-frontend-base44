import { CreditInvoiceFilters } from "@/features/credit-invoice/components/credit-invoice-filters";
import { CreditInvoiceListToolbar } from "@/features/credit-invoice/components/credit-invoice-list-toolbar";
import { CreditInvoiceTable } from "@/features/credit-invoice/components/credit-invoice-table";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";

export function CreditInvoicePage() {
  return (
    <Theme3Page>
      <Theme3PageHeader title="Credit Invoice Listing" />
      <CreditInvoiceFilters />
      <CreditInvoiceListToolbar />
      <CreditInvoiceTable />
    </Theme3Page>
  );
}
