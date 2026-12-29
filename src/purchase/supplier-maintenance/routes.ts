export const SUPPLIER_ROUTES = {
  listing: "/purchase/supplier-maintenance",
  create: "/purchase/supplier-maintenance/create",
  detail: "/purchase/supplier-maintenance/:id",
} as const;

export function supplierDetailPath(id: number | string) {
  return `/purchase/supplier-maintenance/${id}`;
}

export const SUPPLIER_MANAGEMENT_BREADCRUMB = { label: "Supplier Management" } as const;
