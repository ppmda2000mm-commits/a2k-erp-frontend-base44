import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { SupplierAccountGroupFilters } from "@/purchase/supplier-account-group/components/supplier-account-group-filters";
import { SupplierAccountGroupHeader } from "@/purchase/supplier-account-group/components/supplier-account-group-header";
import { SupplierAccountGroupTable } from "@/purchase/supplier-account-group/components/supplier-account-group-table";
import { useSupplierAccountGroup } from "@/purchase/supplier-account-group/hooks/use-supplier-account-group";

export function SupplierAccountGroupPage() {
  const state = useSupplierAccountGroup();

  return (
    <Theme3Page>
      <SupplierAccountGroupHeader />
      <SupplierAccountGroupFilters
        value={state.filterText}
        onChange={state.setFilterText}
        onReset={() => state.setFilterText("")}
      />
      <SupplierAccountGroupTable state={state} />
    </Theme3Page>
  );
}
