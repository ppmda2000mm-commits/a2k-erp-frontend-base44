import { useState } from "react";

import { useAppMessage } from "@/app/use-app-message";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";
import type { SupplierImportField } from "@/purchase/supplier-data-import/types/supplier-data-import.types";

/**
 * Supplier Data Import workspace state. The import itself runs in the A2000 ERP host
 * application, so every host action only reports that it is unavailable here.
 */
export function useSupplierDataImport() {
  const message = useAppMessage();
  const [fileName, setFileName] = useState<string | null>(null);
  const [databaseField, setDatabaseField] = useState<SupplierImportField>("Code");
  const [excelField, setExcelField] = useState<string>("");
  const [autoMap, setAutoMap] = useState(false);

  const selectFile = (file: File | undefined) => {
    setFileName(file?.name ?? null);
  };

  const downloadTemplate = () => message.info(hostOnlyNotice("Download Template"));
  const upload = () => {
    if (!fileName) {
      message.warning("Choose a file to upload.");
      return;
    }
    message.info(hostOnlyNotice("Upload"));
  };

  return {
    fileName,
    selectFile,
    downloadTemplate,
    upload,
    databaseField,
    setDatabaseField,
    excelField,
    setExcelField,
    autoMap,
    setAutoMap,
  };
}

export type SupplierDataImportState = ReturnType<typeof useSupplierDataImport>;
