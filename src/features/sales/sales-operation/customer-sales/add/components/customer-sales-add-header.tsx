import { useAppMessage } from "@/app/use-app-message";
import type { SalesOrderLine } from "../types/customer-sales-add.types";
import { useCoShortcutDestination } from "../hooks/use-co-shortcut-destination";
import { useState } from "react";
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
  lines?: readonly SalesOrderLine[];
  pendingDeleteLineId?: number | null;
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
  lines = [],
  pendingDeleteLineId,
  shortcut,
  settings,
  useShortcutCount = useDefaultShortcutCount,
  globalTaxOptions,
}: CustomerSalesAddHeaderProps) {
  const message = useAppMessage();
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
  const destination = useCoShortcutDestination(shortcutOpen);
  return (
    <>
      <header className="so-heading">
        <div>
          <h1>Customer Sales Order</h1>

          {transactionNumber != null && <span>{transactionNumber}</span>}
        </div>

        <div className="so-header-actions">
          <Button type="button" variant="secondary" size="sm" onClick={() => {
            if (!lines.some((line) => line.id !== pendingDeleteLineId && line.product.trim())) {
              void message.info("Please insert or create line detail first.");
              return;
            }
            setGlobalOpen(true);
          }}>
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
        reportId={null}
        trnType={null}
        reportName=""
        module="SALES"
        group="SALES OPERATIONS"
        {...shortcut}
        siteLink={destination?.siteLink ?? ""}
        controller={destination?.controller ?? ""}
        screenId={destination?.screenId ?? null}
        saveBlockedReason={
          !destination
            ? "The MVC host has not supplied its page URL. Update the host delivery context to include hostPageUrl."
            : new URL(destination.siteLink).search || new URL(destination.siteLink).hash
              ? "The shortcut API cannot preserve this page query or fragment. Its destination contract needs an update."
              : undefined
        }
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
