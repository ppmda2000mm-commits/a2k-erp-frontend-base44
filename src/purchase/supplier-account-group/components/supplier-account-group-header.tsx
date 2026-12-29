import { AddToShortcutButton } from "@/components/common/add-to-shortcut-button";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";

export function SupplierAccountGroupHeader() {
  return (
    <Theme3PageHeader
      title="Supplier Account Group"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Supplier Account Group" }]}
      actions={<AddToShortcutButton />}
    />
  );
}
