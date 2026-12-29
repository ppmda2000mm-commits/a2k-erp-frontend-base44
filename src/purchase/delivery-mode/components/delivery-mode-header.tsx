import { ChevronRight, List } from "lucide-react";

import { useTheme3Sidebar } from "@/layouts/theme-3/theme-3-sidebar-context";
import { SUPPLIER_MANAGEMENT_BREADCRUMB } from "@/purchase/supplier-maintenance/routes";
import { toggleMvcSidebar } from "@/utils/mvc-bridge";

/** Delivery Mode header bar: solid blue with the shared navigation toggle behavior. */
export function DeliveryModeHeader() {
  const sidebar = useTheme3Sidebar();
  const handleMenuClick = sidebar ? sidebar.toggle : toggleMvcSidebar;

  return (
    <header className="border-primary bg-primary shadow-panel mb-3 overflow-hidden rounded-[6px] border">
      <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="grid size-9 shrink-0 place-items-center rounded-[5px] border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-primary focus-visible:outline-none"
            aria-label="Toggle navigation menu"
            aria-expanded={sidebar?.isOpen}
            aria-controls={sidebar ? "app-navigation-sidebar" : undefined}
            onClick={handleMenuClick}
          >
            <List className="size-[18px]" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <nav
              className="mb-0.5 flex flex-wrap items-center gap-1 text-[11px] font-medium text-white/75"
              aria-label="Breadcrumb"
            >
              <span>{SUPPLIER_MANAGEMENT_BREADCRUMB.label}</span>
              <ChevronRight className="size-3 opacity-70" aria-hidden="true" />
              <span className="text-white">Delivery Mode</span>
            </nav>
            <h1 className="truncate text-[24px] leading-tight font-bold tracking-tight text-white">
              Delivery Mode
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
}
