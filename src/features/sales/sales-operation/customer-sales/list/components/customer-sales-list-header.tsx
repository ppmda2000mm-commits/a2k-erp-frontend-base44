import { useMemo, useState } from "react";
import { Settings, Rocket } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormSettingsDialog } from "@/features/common/form-settings/components/form-settings-dialog";

import { AddShortcutDialog } from "@/features/common/shortcut/components/add-shortcut-dialog";
import { useGetShortcutCountQuery } from "@/features/common/shortcut/shortcut-api";

export function CustomerSalesListHeader() {
  const [formSettingsOpen, setFormSettingsOpen] = useState(false);

  const [shortcutOpen, setShortcutOpen] = useState(false);

  const { data: shortcutCountResponse } = useGetShortcutCountQuery();

  const shortcutCount = shortcutCountResponse?.data?.count ?? 0;

  /*
   * Legacy Customer Sales Order shortcut:
   * Controller = A21OPOrder
   * ScreenId   = 10
   *
   * Build the URL from the current MVC origin
   * instead of hardcoding localhost:65518.
   */
  const siteLink = useMemo(() => {
    let origin = window.location.origin;

    try {
      if (window.parent && window.parent !== window) {
        origin = window.parent.location.origin;
      }
    } catch {
      // Cross-origin iframe.
      // Keep current origin as fallback.
    }

    return `${origin}/Sales/A21OPOrder/10`;
  }, []);

  return (
    <>
      <header className="order-page-header">
        <h1>Customer Sales Orders</h1>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => setShortcutOpen(true)}
          >
            <Rocket className="size-4" aria-hidden="true" />
            Add To ShortCut
            <span className="bg-primary text-primary-foreground ml-0.5 inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4">
              {shortcutCount}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-primary/40 text-primary h-8 text-[length:inherit]"
            onClick={() => setFormSettingsOpen(true)}
          >
            <Settings className="size-4" aria-hidden="true" />
            Settings
          </Button>
        </div>
      </header>

      <FormSettingsDialog
        open={formSettingsOpen}
        onOpenChange={setFormSettingsOpen}
        controllerName="A21OPOrder"
      />

      <AddShortcutDialog
        open={shortcutOpen}
        onOpenChange={setShortcutOpen}
        description="Customer Sales Order"
        siteLink={siteLink}
        controller="A21OPOrder"
        screenId={10}
        reportId={null}
        trnType={null}
        reportName=""
        module="SALES"
        group="SALES OPERATIONS"
      />
    </>
  );
}
