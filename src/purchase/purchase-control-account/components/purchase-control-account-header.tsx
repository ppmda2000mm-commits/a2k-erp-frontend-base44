import { AddToShortcutButton } from "@/components/common/add-to-shortcut-button";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";

export function PurchaseControlAccountHeader() {
  return (
    <Theme3PageHeader
      title="Payable Control Account"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Payable Control Account" }]}
      actions={<AddToShortcutButton />}
    />
  );
}
