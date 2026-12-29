import { Menu, Rocket } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { useTheme3Sidebar } from "@/layouts/theme-3/theme-3-sidebar-context";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";
import { toggleMvcSidebar } from "@/utils/mvc-bridge";

export function SupplierAccountGroupHeader() {
  const sidebar = useTheme3Sidebar();
  const message = useAppMessage();
  const handleMenuClick = sidebar ? sidebar.toggle : toggleMvcSidebar;

  return (
    <header className="border-border shadow-panel bg-primary mb-3 overflow-hidden rounded-[6px] border text-white">
      <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="theme-3-focus grid size-9 shrink-0 place-items-center rounded-[5px] border border-white/30 bg-white/10 text-white transition-colors hover:border-white/50 hover:bg-white/20"
            aria-label="Toggle navigation menu"
            aria-expanded={sidebar?.isOpen}
            aria-controls={sidebar ? "app-navigation-sidebar" : undefined}
            onClick={handleMenuClick}
          >
            <Menu className="size-[18px]" aria-hidden="true" />
          </button>
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="h-6 w-[3px] shrink-0 rounded-full bg-white/80" aria-hidden="true" />
            <h1 className="text-[20px] leading-tight font-bold tracking-tight text-white sm:text-[24px]">
              Supplier Account Group
            </h1>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          <div className="relative inline-flex">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-white/40 bg-white/10 text-white hover:border-white/60 hover:bg-white/20 hover:text-white"
              onClick={() => message.info(hostOnlyNotice("Add To Shortcut"))}
            >
              <Rocket />
              Add To Shortcut
            </Button>
            <span
              className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-slate-900/85 px-1 text-[10px] leading-none font-semibold text-white shadow-sm"
              aria-label="0 shortcuts"
            >
              0
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
