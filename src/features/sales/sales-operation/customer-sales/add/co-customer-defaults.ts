import type { CustomerDetail } from "../maintenance/types/customer-maintenance.types";

// CommonController.AfterCustomer: Contact, CusDelTerm, Project/Department/Section/JobCode.
export function coAdditionalCustomerDefaults(customer?: CustomerDetail) {
  return {
    deliveryTerm: customer?.deliveryTerm ?? "",
    contact: customer?.contactPerson ?? "",
    pdsu1: customer?.project ?? "",
    pdsu2: customer?.department ?? "",
    pdsu3: customer?.section ?? "",
    pdsu4: customer?.jobCode ?? "",
  };
}
