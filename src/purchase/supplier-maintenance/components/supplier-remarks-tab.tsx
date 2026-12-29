import { RichTextEditor } from "@/purchase/supplier-maintenance/components/rich-text-editor";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import type { SupplierRemarksState } from "@/purchase/supplier-maintenance/hooks/use-supplier-remarks";

type SupplierRemarksTabProps = {
  state: SupplierRemarksState;
};

/** Redesigned Remarks tab for the shared Supplier Maintenance Add/Edit form. */
export function SupplierRemarksTab({ state }: SupplierRemarksTabProps) {
  return (
    <SupplierFormSection title="Remarks">
      <RichTextEditor
        id="supplier-remarks-editor"
        label="Remarks"
        value={state.html}
        onChange={state.setHtml}
      />
    </SupplierFormSection>
  );
}
