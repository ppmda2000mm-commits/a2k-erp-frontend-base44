import { SupplierDepartmentTable } from "@/purchase/supplier-maintenance/components/supplier-department-table";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import type { SupplierDepartmentsState } from "@/purchase/supplier-maintenance/hooks/use-supplier-departments";

type SupplierDepartmentTabProps = {
  state: SupplierDepartmentsState;
};

/** Redesigned Department tab for the shared Supplier Maintenance Add/Edit form. */
export function SupplierDepartmentTab({ state }: SupplierDepartmentTabProps) {
  return (
    <SupplierFormSection title="Department">
      <SupplierDepartmentTable state={state} />
    </SupplierFormSection>
  );
}
