import { Rocket } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";

export function PurchaseControlAccountHeader() {
  const message = useAppMessage();

  return (
    <Theme3PageHeader
      title="Payable Control Account"
      breadcrumb={[SUPPLIER_MANAGEMENT_BREADCRUMB, { label: "Payable Control Account" }]}
      actions={
        <div className="relative">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="bg-card/80"
            onClick={() => message.info(hostOnlyNotice("Add To Shortcut"))}
          >
            <Rocket />
            Add To Shortcut
          </Button>
          <span
            className="border-header-surface bg-slate-700 absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full border px-1 text-[10px] leading-none font-semibold text-white shadow-sm"
            aria-label="0 shortcuts saved"
          >
            0
          </span>
        </div>
      }
    />
  );
}
