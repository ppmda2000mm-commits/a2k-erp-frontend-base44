import { AddToShortcutButton } from "@/components/common/add-to-shortcut-button";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";

export function SupplierTypeGroupHeader() {
  return (
    <Theme3PageHeader
      title="Supplier Type Group"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Supplier Type Group" }]}
      actions={<AddToShortcutButton />}
    />
  );
}
