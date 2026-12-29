import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { SupplierCategoryFilters } from "@/purchase/supplier-category/components/supplier-category-filters";
import { SupplierCategoryHeader } from "@/purchase/supplier-category/components/supplier-category-header";
import { SupplierCategoryTable } from "@/purchase/supplier-category/components/supplier-category-table";
import { useSupplierCategory } from "@/purchase/supplier-category/hooks/use-supplier-category";

export function SupplierCategoryPage() {
  const state = useSupplierCategory();

  return (
    <Theme3Page>
      <SupplierCategoryHeader />
      <SupplierCategoryFilters
        value={state.filterText}
        onChange={state.setFilterText}
        onReset={() => state.setFilterText("")}
      />
      <SupplierCategoryTable state={state} />
    </Theme3Page>
  );
}
