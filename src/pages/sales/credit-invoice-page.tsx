import { CircleAlert, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CreditInvoiceFilters } from "@/features/credit-invoice/components/credit-invoice-filters";
import { CreditInvoiceTable } from "@/features/credit-invoice/components/credit-invoice-table";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { Theme3Toolbar } from "@/layouts/theme-3/theme-3-toolbar";

export function CreditInvoicePage() {
  const navigate = useNavigate();

  return (
    <Theme3Page>
      <Theme3PageHeader title="Credit Invoice Listing" />
      <CreditInvoiceFilters />
      <Theme3Toolbar
        left={
          <>
            <Button size="sm" onClick={() => navigate("/feature/credit-invoice/create")}>
              <Plus />
              Add
            </Button>
            <Button variant="outline" size="sm">
              <CircleAlert />
              Incomplete Transactions
            </Button>
          </>
        }
      />
      <CreditInvoiceTable />
    </Theme3Page>
  );
}
