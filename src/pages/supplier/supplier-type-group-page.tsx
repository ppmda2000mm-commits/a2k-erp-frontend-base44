import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { SupplierTypeGroupHeader } from "@/purchase/supplier-type-group/components/supplier-type-group-header";
import { SupplierTypeGroupTable } from "@/purchase/supplier-type-group/components/supplier-type-group-table";
import { useSupplierTypeGroup } from "@/purchase/supplier-type-group/hooks/use-supplier-type-group";

export function SupplierTypeGroupPage() {
  const state = useSupplierTypeGroup();

  return (
    <Theme3Page>
      <SupplierTypeGroupHeader />
      <SupplierTypeGroupTable state={state} />
    </Theme3Page>
  );
}
