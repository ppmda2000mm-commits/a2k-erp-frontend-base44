export const customerTextFields = [
  "shortName",
  "address2",
  "address3",
  "address4",
  "postalCode",
  "city",
  "country",
  "contactPerson",
  "telephone1",
  "telephone2",
  "pager",
  "mobile",
  "fax",
  "email",
  "currency",
  "territory",
  "salesPerson",
  "customerAccountGroup",
  "customerClass1",
  "customerClass2",
  "creditClass",
  "deliveryTerm",
  "deliveryMode",
  "paymentTerm",
  "paymentMode",
  "gstType",
  "gstRegistrationNumber",
  "companyRegistrationNumber",
  "customerType",
  "priceGroupName",
  "commissionType",
  "creditUnit",
  "defaultValidityPeriod",
  "project",
  "department",
  "section",
  "jobCode",
  "remarks",
  "bankCode",
  "bankBranchNumber",
  "bankAccountNumber",
  "marking",
] as const;

export const customerBooleanFields = [
  "gstInclusive",
  "autoSendEmail",
  "allowInvoiceOnDeliveryOrderOnly",
  "webOrderMarkingMandatory",
  "inactive",
] as const;

export const customerNumberFields = [
  "flatDiscount",
  "creditPeriod",
  "creditLimit",
  "creditUsed",
  "creditUsedOnDeliveryOrder",
  "supplierCreditLimit",
  "commissionPercentage",
  "creditUsedOnGoodsReceipt",
] as const;

export type CustomerTextField = (typeof customerTextFields)[number];
export type CustomerBooleanField = (typeof customerBooleanFields)[number];
export type CustomerNumberField = (typeof customerNumberFields)[number];

// Verified against the running localhost CustomerCreate/UpdateRequest schema.
export const customerSaveNumberFields = [
  "flatDiscount",
  "creditPeriod",
  "creditLimit",
  "creditUsed",
  "creditUsedOnDeliveryOrder",
] as const;

export type CustomerDraft = Record<
  | CustomerTextField
  | CustomerNumberField
  | "code"
  | "customerName"
  | "address1"
  | "createdDate"
  | "approvedBy"
  | "expiryDate",
  string
> &
  Record<CustomerBooleanField, boolean> & {
    isApproved: boolean;
  };

export type CustomerCreateRequest = {
  company: string;
  code: string;
  customerName: string;
  address1: string;
  createdDate?: string | null;
} & Partial<Record<CustomerTextField, string | null>> &
  Partial<Record<(typeof customerSaveNumberFields)[number], number>> &
  Record<CustomerBooleanField, boolean>;

export type CustomerUpdateRequest = Omit<CustomerCreateRequest, "code">;

export type CustomerDetail = Record<
  | "code"
  | "customerName"
  | "shortName"
  | "type"
  | "address1"
  | "address2"
  | "address3"
  | "address4"
  | "postalCode"
  | "city"
  | "country"
  | "contactPerson"
  | "telephone1"
  | "telephone2"
  | "mobile"
  | "fax"
  | "email"
  | "currency"
  | "territory"
  | "salesPerson"
  | "customerAccountGroup"
  | "customerClass1"
  | "customerClass2"
  | "deliveryTerm"
  | "deliveryMode"
  | "paymentTerm"
  | "paymentMode"
  | "gstType"
  | "gstRegistrationNumber"
  | "companyRegistrationNumber"
  | "project"
  | "department"
  | "section"
  | "jobCode"
  | "remarks"
  | "bankCode"
  | "bankBranchNumber"
  | "bankAccountNumber",
  string
> & {
  gstInclusive: boolean;
  inactive: boolean;

  // Optional until the updated backend is deployed.
  supplierCreditLimit?: number | null;
  commissionPercentage?: number | null;
  creditUsedOnGoodsReceipt?: number | null;
  isApproved?: boolean;
  approvedBy?: string | null;
  expiryDate?: string | null;
  createdDate?: string | null;
  userAccess?: string | null;
} & Partial<Record<CustomerTextField, string | null>> &
  Partial<Record<CustomerNumberField, number | null>> &
  Partial<Record<CustomerBooleanField, boolean>>;

export type CustomerMaintenanceContext = {
  company: string;
  canMaintainCustomers: boolean;
  AccessCustomerPriceTable?: boolean;
};

export type CustomerLocationIdentity = {
  company: string;
  code: string;
  location: string;
};

export type CustomerLocationUpdateRequest = {
  company: string;
  description: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  address5: string;
  country: string;
  postalCode: string;
  salesPerson: string;
  deliveryMode: string;
  email: string;
  defaultLocation: boolean;
  inactive: boolean;
  isFindStore: boolean;
};

export type CustomerLocationCreateRequest = CustomerLocationUpdateRequest &
  CustomerLocationIdentity & { locMode: "new" };

export type CustomerLocationResponse = CustomerLocationUpdateRequest & CustomerLocationIdentity;
