import { FieldLabel } from "@/components/common/field-label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SupplierDataImportState } from "@/purchase/supplier-data-import/hooks/use-supplier-data-import";
import {
  SUPPLIER_IMPORT_FIELDS,
  type SupplierImportField,
} from "@/purchase/supplier-data-import/types/supplier-data-import.types";

/** Database/Excel field selectors and the auto map toggle. */
export function SupplierDataImportMappingControls({ state }: { state: SupplierDataImportState }) {
  return (
    <div className="border-border flex flex-wrap items-end gap-x-3 gap-y-3 px-4 py-3">
      <div className="w-full sm:w-[220px]">
        <FieldLabel htmlFor="supplier-import-database-field">Database fields(s)</FieldLabel>
        <Select
          value={state.databaseField}
          onValueChange={(value) => state.setDatabaseField(value as SupplierImportField)}
        >
          <SelectTrigger id="supplier-import-database-field">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SUPPLIER_IMPORT_FIELDS.map((field) => (
              <SelectItem key={field} value={field}>
                {field}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="w-full sm:w-[220px]">
        <FieldLabel htmlFor="supplier-import-excel-field">Excel/Access fields(s)</FieldLabel>
        <Select value={state.excelField} onValueChange={state.setExcelField}>
          <SelectTrigger id="supplier-import-excel-field">
            <SelectValue placeholder="Select Database Fields" />
          </SelectTrigger>
          <SelectContent>
            {SUPPLIER_IMPORT_FIELDS.map((field) => (
              <SelectItem key={field} value={field}>
                {field}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <label className="text-label flex h-9 cursor-pointer items-center gap-2 text-xs font-semibold">
        <input
          type="checkbox"
          className="border-input accent-primary theme-3-focus size-4 cursor-pointer rounded-[3px] border"
          checked={state.autoMap}
          onChange={(event) => state.setAutoMap(event.target.checked)}
        />
        Auto Map
      </label>
    </div>
  );
}
