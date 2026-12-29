import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { ProductGroupFilters } from "@/purchase/product-group/components/product-group-filters";
import { ProductGroupHeader } from "@/purchase/product-group/components/product-group-header";
import { ProductGroupTable } from "@/purchase/product-group/components/product-group-table";
import { useProductGroup } from "@/purchase/product-group/hooks/use-product-group";

export function ProductGroupPage() {
  const state = useProductGroup();

  return (
    <Theme3Page>
      <ProductGroupHeader />
      <ProductGroupFilters
        value={state.filterText}
        onChange={state.setFilterText}
        onReset={() => state.setFilterText("")}
      />
      <ProductGroupTable state={state} />
    </Theme3Page>
  );
}
