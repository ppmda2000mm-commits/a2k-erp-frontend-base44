import { useRef } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import type { SupplierDataImportState } from "@/purchase/supplier-data-import/hooks/use-supplier-data-import";

const LINK_BUTTON_CLASS =
  "theme-3-focus text-primary hover:text-primary-hover rounded-[2px] text-[13px] font-semibold underline underline-offset-2 transition-colors";

/** Import method labels, file picker, upload and template download row. */
export function SupplierDataImportUploadRow({ state }: { state: SupplierDataImportState }) {
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <div className="border-border flex flex-wrap items-start gap-x-6 gap-y-3 border-b px-4 py-3">
      <div className="text-label flex flex-col text-xs font-semibold">
        <span className="flex h-4 items-center">Import Method</span>
        <span className="mt-1.5 flex h-9 items-center">External Data Path</span>
      </div>

      <div className="min-w-0">
        <FieldLabel htmlFor="supplier-data-import-file">Fields Mapping</FieldLabel>
        <div className="flex items-center gap-2">
          <input
            ref={fileInput}
            id="supplier-data-import-file"
            type="file"
            className="sr-only"
            onChange={(event) => state.selectFile(event.target.files?.[0])}
          />
          <Button type="button" variant="outline" onClick={() => fileInput.current?.click()}>
            Choose File
          </Button>
          <span
            className="text-muted-foreground max-w-[18rem] truncate text-xs"
            title={state.fileName ?? undefined}
          >
            {state.fileName ?? "No file chosen"}
          </span>
        </div>
      </div>

      <div className="ml-auto">
        <div className="mb-1.5 h-4" aria-hidden="true" />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <Button type="button" onClick={state.upload}>
            Upload
          </Button>
          <button type="button" className={LINK_BUTTON_CLASS} onClick={state.downloadTemplate}>
            Download Template
          </button>
        </div>
      </div>
    </div>
  );
}
