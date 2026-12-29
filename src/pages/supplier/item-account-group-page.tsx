import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { ItemAccountGroupHeader } from "@/purchase/item-account-group/components/item-account-group-header";
import { ItemAccountGroupTable } from "@/purchase/item-account-group/components/item-account-group-table";
import { ItemAccountGroupToolbar } from "@/purchase/item-account-group/components/item-account-group-toolbar";
import { useItemAccountGroup } from "@/purchase/item-account-group/hooks/use-item-account-group";

export function ItemAccountGroupPage() {
  const state = useItemAccountGroup();

  return (
    <Theme3Page>
      <ItemAccountGroupHeader />
      <ItemAccountGroupToolbar state={state} />
      <ItemAccountGroupTable state={state} />
    </Theme3Page>
  );
}
