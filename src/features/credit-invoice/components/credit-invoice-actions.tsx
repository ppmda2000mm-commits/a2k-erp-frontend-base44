import { DoorOpen, FileSpreadsheet, IdCard, Printer, Save, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CreditInvoiceActions({ onExit }: { onExit: () => void }) {
  return (
    <section
      className="border-border bg-card shadow-panel flex flex-wrap items-center justify-between gap-3 rounded-[6px] border px-4 py-3"
      aria-label="Credit invoice actions"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50"
        >
          <Trash2 />
          Void
        </Button>
        <span className="bg-border hidden h-5 w-px sm:block" aria-hidden="true" />
        <Button type="button" variant="outline" size="sm">
          <Printer />
          Print D/O
        </Button>
        <Button type="button" variant="outline" size="sm">
          <Printer />
          Print Serial
        </Button>
        <Button type="button" variant="secondary" size="sm">
          <IdCard />
          UID
        </Button>
        <Button type="button" variant="outline" size="sm">
          <Printer />
          Print UID
        </Button>
        <Button type="button" variant="outline" size="sm">
          <FileSpreadsheet />
          Excel Template
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant="outline" size="sm">
          <Search />
          Preview (F7)
        </Button>
        <Button type="button" variant="secondary" size="sm">
          <Printer />
          Reprint Original
        </Button>
        <Button type="button" variant="outline" size="sm">
          <Printer />
          Print
        </Button>
        <span className="bg-border hidden h-5 w-px sm:block" aria-hidden="true" />
        <Button type="submit" className="h-8 px-3.5 text-xs font-semibold shadow-sm">
          <Save />
          Save (F9)
        </Button>
        <Button type="button" variant="secondary" size="sm" onClick={onExit}>
          <DoorOpen />
          Exit (F10)
        </Button>
      </div>
      {/* TODO(API): connect invoice commands when their frontend services are available. */}
    </section>
  );
}
