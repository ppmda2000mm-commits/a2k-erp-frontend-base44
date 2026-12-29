import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import {
  SupplierDataImportLogActions,
  SupplierDataImportPrimaryActions,
} from "@/purchase/supplier-data-import/components/supplier-data-import-actions";
import { SupplierDataImportHeader } from "@/purchase/supplier-data-import/components/supplier-data-import-header";
import { SupplierDataImportMappingControls } from "@/purchase/supplier-data-import/components/supplier-data-import-mapping-controls";
import {
  SupplierDataImportMappingTable,
  SupplierDataImportPreviewTable,
} from "@/purchase/supplier-data-import/components/supplier-data-import-tables";
import { SupplierDataImportUploadRow } from "@/purchase/supplier-data-import/components/supplier-data-import-upload-row";
import { useSupplierDataImport } from "@/purchase/supplier-data-import/hooks/use-supplier-data-import";

export function SupplierDataImportPage() {
  const state = useSupplierDataImport();

  return (
    <Theme3Page>
      <SupplierDataImportHeader />
      <section
        className="border-border bg-card shadow-panel overflow-hidden rounded-[6px] border"
        aria-label="Supplier data import workspace"
      >
        <SupplierDataImportUploadRow state={state} />
        <SupplierDataImportPreviewTable />
        <SupplierDataImportMappingControls state={state} />
        <SupplierDataImportPrimaryActions />
        <SupplierDataImportMappingTable />
        <SupplierDataImportLogActions />
      </section>
    </Theme3Page>
  );
}
