export type SupplierStatus = "Active" | "Inactive";

export type SupplierStatusFilter = SupplierStatus | "All";

export type Supplier = {
  id: number;
  code: string;
  name: string;
  group: string;
  accountGroup: string;
  buyer: string;
  shortName: string;
  status: SupplierStatus;
};

/** Listing criteria shown on the Supplier Maintenance page. */
export type SupplierFilters = {
  code: string;
  description: string;
  shortName: string;
  group: string;
  status: SupplierStatusFilter;
};
