import { useMemo, useState } from "react";
import { Rocket, Settings, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AddShortcutDialog,
  type AddShortcutDialogProps,
} from "@/features/common/shortcut/components/add-shortcut-dialog";
import {
  FormSettingsDialog,
  type FormSettingsDialogProps,
} from "@/features/common/form-settings/components/form-settings-dialog";
import { useGetShortcutCountQuery } from "@/features/common/shortcut/shortcut-api";
import { useProductModalViewport } from "../../product-maintenance/hooks/use-product-modal-viewport";
import { CustomerSalesGlobalChangesDialog } from "./customer-sales-global-changes-dialog";

type CustomerSalesAddHeaderProps = {
  transactionNumber?: number;
  shortcut?: Partial<Omit<AddShortcutDialogProps, "open" | "onOpenChange" | "contentStyle">>;
  settings?: Partial<Omit<FormSettingsDialogProps, "open" | "onOpenChange" | "contentStyle">>;
  useShortcutCount?: () => number;
  globalTaxOptions?: { id: string; text: string }[];
};

function useDefaultShortcutCount() {
  const { data } = useGetShortcutCountQuery();
  return data?.data?.count ?? 0;
}

export function CustomerSalesAddHeader({
  transactionNumber,
  shortcut,
  settings,
  useShortcutCount = useDefaultShortcutCount,
  globalTaxOptions,
}: CustomerSalesAddHeaderProps) {
  const [globalOpen, setGlobalOpen] = useState(false);
  const [shortcutOpen, setShortcutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const shortcutCount = useShortcutCount();
  const viewport = useProductModalViewport();
  const contentStyle = viewport
    ? {
        left: viewport.left + viewport.width / 2,
        top: viewport.top + viewport.height / 2,
        width: Math.min(600, viewport.width * 0.94),
        maxHeight: viewport.height * 0.94,
        visibility: !viewport.width || !viewport.height ? ("hidden" as const) : undefined,
      }
    : undefined;
  const siteLink = useMemo(() => {
    let origin = window.location.origin;
    try {
      if (window.parent !== window) origin = window.parent.location.origin;
    } catch {
      /* Cross-origin iframe: keep the same fallback as the listing. */
    }
    return `${origin}/Sales/A21OPOrder/10`;
  }, []);
  return (
    <>
      <header className="so-heading">
        <div>
          <h1>Customer Sales Order</h1>

          <span>{transactionNumber ?? "New order"}</span>
        </div>

        <div className="so-header-actions">
          <span className="so-draft">
            {transactionNumber == null ? "Unsaved draft" : "Saved order"}
          </span>
          <Button type="button" variant="secondary" size="sm" onClick={() => setGlobalOpen(true)}>
            <SlidersHorizontal aria-hidden="true" />
            Global Changes
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8"
            onClick={() => setShortcutOpen(true)}
          >
            <Rocket className="size-4" aria-hidden="true" />
            Add to Shortcut
            <span className="sr-only" aria-label={`${shortcutCount} shortcuts`}>
              {shortcutCount}
            </span>
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={() => setSettingsOpen(true)}>
            <Settings aria-hidden="true" />
            Settings
          </Button>
        </div>
      </header>
      <CustomerSalesGlobalChangesDialog
        open={globalOpen}
        onOpenChange={setGlobalOpen}
        contentStyle={contentStyle}
        taxOptions={globalTaxOptions}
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
        {...shortcut}
        contentStyle={contentStyle}
      />
      <FormSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        controllerName="A21OPOrder"
        {...settings}
        contentStyle={contentStyle}
      />
    </>
  );
}
