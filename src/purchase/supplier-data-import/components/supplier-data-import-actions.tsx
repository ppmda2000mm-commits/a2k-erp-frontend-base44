import { ArrowLeftRight, FileUp, List, ScrollText, ShieldCheck } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";

const ACTION_BUTTON_CLASS = "min-w-[7rem]";

const PRIMARY_ACTIONS = [
  { label: "Map Field", icon: ArrowLeftRight },
  { label: "Verify", icon: ShieldCheck },
  { label: "Import", icon: FileUp },
] as const;

const LOG_ACTIONS = [
  { label: "View Error Log", icon: ScrollText },
  { label: "View Import List", icon: List },
] as const;

/** Map Field / Verify / Import actions. The import runs in the A2000 ERP host application. */
export function SupplierDataImportPrimaryActions() {
  const message = useAppMessage();

  return (
    <div className="border-border flex flex-wrap items-center gap-2 border-t px-4 py-3">
      {PRIMARY_ACTIONS.map(({ label, icon: Icon }) => (
        <Button
          key={label}
          type="button"
          size="sm"
          className={ACTION_BUTTON_CLASS}
          onClick={() => message.info(hostOnlyNotice(label))}
        >
          <Icon aria-hidden="true" />
          {label}
        </Button>
      ))}
    </div>
  );
}

/** Error log and import list entry points, kept in the host application. */
export function SupplierDataImportLogActions() {
  const message = useAppMessage();

  return (
    <div className="border-border flex flex-wrap items-center gap-2 border-t px-4 py-3">
      {LOG_ACTIONS.map(({ label, icon: Icon }) => (
        <Button
          key={label}
          type="button"
          variant="outline"
          size="sm"
          className={ACTION_BUTTON_CLASS}
          onClick={() => message.info(hostOnlyNotice(label))}
        >
          <Icon aria-hidden="true" />
          {label}
        </Button>
      ))}
    </div>
  );
}
