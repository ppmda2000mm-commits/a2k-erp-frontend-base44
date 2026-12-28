import { Star } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";

export function SupplierMaintenanceHeader() {
  const message = useAppMessage();

  return (
    <Theme3PageHeader
      title="Supplier Maintenance"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Supplier Maintenance" }]}
      actions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => message.info(hostOnlyNotice("Add To Shortcut"))}
        >
          <Star />
          Add To Shortcut
        </Button>
      }
    />
  );
}
