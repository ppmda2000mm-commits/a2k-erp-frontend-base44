import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";

const ACTION_BUTTON_CLASS = "min-w-[7rem]";

/** Map Field / Verify / Import actions. The import runs in the A2000 ERP host application. */
export function SupplierDataImportPrimaryActions() {
  const message = useAppMessage();

  return (
    <div className="border-border flex flex-wrap items-center gap-2 border-t px-4 py-3">
      {["Map Field", "Verify", "Import"].map((action) => (
        <Button
          key={action}
          type="button"
          className={ACTION_BUTTON_CLASS}
          onClick={() => message.info(hostOnlyNotice(action))}
        >
          {action}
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
      {["View Error Log", "View Import List"].map((action) => (
        <Button
          key={action}
          type="button"
          className={ACTION_BUTTON_CLASS}
          onClick={() => message.info(hostOnlyNotice(action))}
        >
          {action}
        </Button>
      ))}
    </div>
  );
}
