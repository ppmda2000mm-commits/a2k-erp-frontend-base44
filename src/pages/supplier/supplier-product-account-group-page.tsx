import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { SupplierProductAccountGroupHeader } from "@/purchase/supplier-product-account-group/components/supplier-product-account-group-header";
import { SupplierProductAccountGroupTable } from "@/purchase/supplier-product-account-group/components/supplier-product-account-group-table";
import { useSupplierProductAccountGroup } from "@/purchase/supplier-product-account-group/hooks/use-supplier-product-account-group";

export function SupplierProductAccountGroupPage() {
  const state = useSupplierProductAccountGroup();

  return (
    <Theme3Page>
      <SupplierProductAccountGroupHeader />
      <SupplierProductAccountGroupTable state={state} />
    </Theme3Page>
  );
}
