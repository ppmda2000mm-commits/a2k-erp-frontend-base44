/** Department tab state for a supplier (frontend prototype only). */

export type SupplierDepartmentRow = {
  id: string;
  department: string;
  telephone: string;
  fax: string;
  email: string;
  personInCharge: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  isDefault: boolean;
};

export type SupplierDepartmentDraft = Omit<SupplierDepartmentRow, "id">;
