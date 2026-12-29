import type {
  SupplierDepartmentDraft,
  SupplierDepartmentRow,
} from "../types/department.types";

export function createEmptyDepartmentDraft(): SupplierDepartmentDraft {
  return {
    department: "",
    telephone: "",
    fax: "",
    email: "",
    personInCharge: "",
    address1: "",
    address2: "",
    address3: "",
    address4: "",
    isDefault: false,
  };
}

/** Frontend-only mock Department records used as the initial table data. */
export function createInitialSupplierDepartments(): SupplierDepartmentRow[] {
  return [
    {
      id: "dept-1",
      department: "HQ",
      telephone: "",
      fax: "",
      email: "thanthana2000@gmail.com",
      personInCharge: "",
      address1: "Ang Mo Kio Ave",
      address2: "",
      address3: "",
      address4: "",
      isDefault: false,
    },
    {
      id: "dept-2",
      department: "Office",
      telephone: "123456789",
      fax: "",
      email: "zofia.uniq.esolutions.yang@example.com",
      personInCharge: "",
      address1: "add1",
      address2: "add2",
      address3: "add3",
      address4: "add4",
      isDefault: true,
    },
  ];
}
