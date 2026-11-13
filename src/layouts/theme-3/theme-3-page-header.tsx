import { List, Settings, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toggleMvcSidebar } from "@/utils/mvc-bridge";

export function Theme3PageHeader({ title }: { title: string }) {
  return (
    <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          className="border-border bg-card text-primary grid size-9 shrink-0 place-items-center rounded-[5px] border shadow-sm"
          aria-label="Toggle navigation menu"
          onClick={toggleMvcSidebar}
        >
          <List className="size-5" aria-hidden="true" />
        </button>
        <div>
          <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.12em] uppercase">
            Sales
          </p>
          <h1 className="text-foreground truncate text-xl font-semibold tracking-tight">{title}</h1>
        </div>
      </div>
      <div className="flex items-center gap-2 self-end sm:self-auto">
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
