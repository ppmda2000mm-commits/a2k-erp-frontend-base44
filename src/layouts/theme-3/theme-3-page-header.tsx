import { List, Settings, Star } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toggleMvcSidebar } from "@/utils/mvc-bridge"

export function Theme3PageHeader({ title }: { title: string }) {
  return (
    <header className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" className="grid size-9 shrink-0 place-items-center rounded-[5px] border border-border bg-card text-primary shadow-sm" aria-label="Toggle navigation menu" onClick={toggleMvcSidebar}><List className="size-5" aria-hidden="true" /></button>
        <div><p className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">Sales</p><h1 className="truncate text-xl font-semibold tracking-tight text-foreground">{title}</h1></div>
      </div>
      <div className="flex items-center gap-2 self-end sm:self-auto">
        <Button variant="outline" size="sm"><Star />Add To Shortcut</Button>
        <Button variant="outline" size="sm"><Settings />Settings</Button>
      </div>
    </header>
  )
}
