import { AddToShortcutButton } from "@/components/common/add-to-shortcut-button";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";

export function SupplierMaintenanceHeader() {
  return (
    <Theme3PageHeader
      title="Supplier Maintenance"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Supplier Maintenance" }]}
      actions={<AddToShortcutButton />}
    />
  );
}
