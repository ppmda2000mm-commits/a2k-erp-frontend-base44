import { Rocket } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";

export function SupplierTypeGroupHeader() {
  const message = useAppMessage();

  return (
    <Theme3PageHeader
      title="Supplier Type Group"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Supplier Type Group" }]}
      actions={
        <span className="relative inline-flex">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => message.info(hostOnlyNotice("Add To Shortcut"))}
          >
            <Rocket />
            Add To Shortcut
          </Button>
          <span
            className="bg-primary text-primary-foreground ring-header-surface pointer-events-none absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] leading-none font-semibold ring-2"
            aria-label="0 shortcuts"
          >
            0
          </span>
        </span>
      }
    />
  );
}
