import { useCoShortcutDestination } from "../../add/hooks/use-co-shortcut-destination";
import { useState } from "react";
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

  const destination = useCoShortcutDestination(shortcutOpen);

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
        siteLink={destination?.siteLink ?? ""}
        controller={destination?.controller ?? ""}
        screenId={destination?.screenId ?? null}
        saveBlockedReason={
          !destination
            ? "Waiting for the MVC host page URL."
            : new URL(destination.siteLink).search || new URL(destination.siteLink).hash
              ? "The shortcut API cannot preserve this page query or fragment."
              : undefined
        }
        reportId={null}
        trnType={null}
        reportName=""
        module="SALES"
        group="SALES OPERATIONS"
      />
    </>
  );
}
