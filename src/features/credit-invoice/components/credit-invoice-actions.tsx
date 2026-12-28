import { DoorOpen, FileSpreadsheet, IdCard, Printer, Save, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function CreditInvoiceActions({ onExit }: { onExit: () => void }) {
  return (
    <section
      className="border-border bg-card shadow-panel flex flex-col gap-3 border px-4 py-3"
      aria-label="Credit invoice actions"
    >
      <div>
        <Button type="button" variant="outline" size="sm">
          <Trash2 />
          Void
        </Button>
      </div>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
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
        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
          <Button type="button" variant="outline" size="sm">
            <Printer />
            Print
          </Button>
          <Button type="button" variant="secondary" size="sm">
            <Printer />
            Reprint Original
          </Button>
          <Button type="button" variant="outline" size="sm">
            <Search />
            Preview (F7)
          </Button>
          <Button type="button" variant="outline" size="sm">
            <Printer />
            Print
          </Button>
          <Button type="submit" size="sm">
            <Save />
            Save (F9)
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onExit}>
            <DoorOpen />
            Exit (F10)
          </Button>
        </div>
      </div>
      {/* TODO(API): connect invoice commands when their frontend services are available. */}
    </section>
  );
}
