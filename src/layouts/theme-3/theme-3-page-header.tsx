import { ChevronRight, List, Settings, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toggleMvcSidebar } from "@/utils/mvc-bridge";

export function Theme3PageHeader({ title }: { title: string }) {
  return (
    <header className="border-border bg-card shadow-panel mb-3 flex flex-col gap-3 rounded-[6px] border px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="theme-3-focus border-primary/15 bg-primary/8 text-primary hover:border-primary/30 hover:bg-primary/12 grid size-9 shrink-0 place-items-center rounded-[5px] border transition-colors"
          aria-label="Toggle navigation menu"
          onClick={toggleMvcSidebar}
        >
          <List className="size-[18px]" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <nav
            className="text-muted-foreground mb-0.5 flex items-center gap-1 text-[11px] font-medium"
            aria-label="Breadcrumb"
          >
            <span>Sales</span>
            <ChevronRight className="size-3 opacity-70" aria-hidden="true" />
            <span>Credit Invoices</span>
          </nav>
          <h1 className="text-foreground truncate text-[22px] leading-tight font-semibold tracking-tight">
            {title}
          </h1>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
        <Button variant="outline" size="sm">
          <Star />
          Add To Shortcut
        </Button>
        <Button variant="outline" size="sm">
          <Settings />
          Settings
        </Button>
      </div>
    </header>
  );
}
