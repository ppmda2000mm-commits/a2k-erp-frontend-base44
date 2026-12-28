import { FileSpreadsheet, History, Plus, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { hostOnlyNotice } from "@/features/supplier-maintenance/host-actions";
import { SUPPLIER_ROUTES } from "@/features/supplier-maintenance/routes";
import type { Supplier } from "@/features/supplier-maintenance/types/supplier-maintenance.types";
import { Theme3Toolbar } from "@/layouts/theme-3/theme-3-toolbar";

type SupplierMaintenanceToolbarProps = {
  selectedSupplier: Supplier | null;
  onClearSelection: () => void;
};

export function SupplierMaintenanceToolbar({
  selectedSupplier,
  onClearSelection,
}: SupplierMaintenanceToolbarProps) {
  const navigate = useNavigate();
  const message = useAppMessage();

  return (
    <Theme3Toolbar
      left={
        <>
          <Button
            type="button"
            size="sm"
            onClick={() => navigate(SUPPLIER_ROUTES.create)}
          >
            <Plus />
            Add
          </Button>
          <span className="border-border hidden h-5 border-l sm:block" aria-hidden="true" />
          {selectedSupplier ? (
            <span className="border-primary/20 bg-primary/8 text-primary inline-flex h-7 max-w-[22rem] items-center gap-1.5 rounded-[4px] border px-2 text-xs font-medium">
              <span className="truncate">
                {selectedSupplier.code} · {selectedSupplier.name}
              </span>
              <button
                type="button"
                className="theme-3-focus hover:bg-primary/15 -mr-0.5 grid size-4 shrink-0 place-items-center rounded-[2px]"
                onClick={onClearSelection}
                aria-label="Clear row selection"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </span>
          ) : null}
        </>
      }
      right={
        <>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => message.info(hostOnlyNotice("Change Audit Trail"))}
          >
            <History />
            Change Audit Trail
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => message.info(hostOnlyNotice("Export Excel"))}
          >
            <FileSpreadsheet />
            Export Excel
          </Button>
        </>
      }
    />
  );
}
