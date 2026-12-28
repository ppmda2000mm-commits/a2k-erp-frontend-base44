import { createHashRouter, Navigate } from "react-router-dom";

import { CreditInvoiceCreatePage } from "@/features/credit-invoice/pages/credit-invoice-create-page";
import { CreditInvoicePage } from "@/pages/sales/credit-invoice-page";
import { CustomerSalesListPage } from "@/pages/sales/customer-sales-order-new-page";
import { CustomerSalesAddPage } from "@/pages/sales/customer-sales-order-add-page";
import { SupplierMaintenancePage } from "@/pages/supplier/supplier-maintenance-page";
import { SupplierMaintenanceCreatePage } from "@/pages/supplier/supplier-maintenance-create-page";
import { SUPPLIER_ROUTES } from "@/features/supplier-maintenance/routes";

export const router = createHashRouter([
  { path: "/", element: <Navigate to={SUPPLIER_ROUTES.listing} replace /> },
  { path: "/sales/credit-invoices", element: <CreditInvoicePage /> },
  { path: "/feature/credit-invoice", element: <CreditInvoicePage /> },
  { path: "/feature/credit-invoice/create", element: <CreditInvoiceCreatePage /> },
  { path: "/sales/customer-sales-order-new", element: <CustomerSalesListPage /> },
  { path: "/sales/customer-sales-order-new/add", element: <CustomerSalesAddPage /> },
  { path: SUPPLIER_ROUTES.listing, element: <SupplierMaintenancePage /> },
  { path: SUPPLIER_ROUTES.create, element: <SupplierMaintenanceCreatePage /> },
  { path: "*", element: <Navigate to={SUPPLIER_ROUTES.listing} replace /> },
]);
