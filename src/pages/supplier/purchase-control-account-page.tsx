import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { PurchaseControlAccountForm } from "@/purchase/purchase-control-account/components/purchase-control-account-form";
import { PurchaseControlAccountHeader } from "@/purchase/purchase-control-account/components/purchase-control-account-header";

export function PurchaseControlAccountPage() {
  return (
    <Theme3Page>
      <PurchaseControlAccountHeader />
      <PurchaseControlAccountForm />
    </Theme3Page>
  );
}
