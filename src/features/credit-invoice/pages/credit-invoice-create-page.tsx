import { useNavigate } from "react-router-dom";

import { CreditInvoiceCreateHeader } from "@/features/credit-invoice/components/credit-invoice-create-header";
import { CreditInvoiceForm } from "@/features/credit-invoice/components/credit-invoice-form";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";

export function CreditInvoiceCreatePage() {
  const navigate = useNavigate();

  return (
    <Theme3Page>
      <CreditInvoiceCreateHeader />
      <CreditInvoiceForm onExit={() => navigate("/feature/credit-invoice")} />
    </Theme3Page>
  );
}
