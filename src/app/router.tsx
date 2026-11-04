import { createBrowserRouter, Navigate } from "react-router-dom";

import { CreditInvoiceCreatePage } from "@/features/credit-invoice/pages/credit-invoice-create-page";
import { CreditInvoicePage } from "@/pages/sales/credit-invoice-page";
import { CustomerSalesListPage } from "@/pages/sales/customer-sales-order-new-page";
import { CustomerSalesAddPage } from "@/pages/sales/customer-sales-order-add-page";

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/sales/credit-invoices" replace /> },
  { path: "/sales/credit-invoices", element: <CreditInvoicePage /> },
  { path: "/feature/credit-invoice", element: <CreditInvoicePage /> },
  { path: "/feature/credit-invoice/create", element: <CreditInvoiceCreatePage /> },
  { path: "/sales/customer-sales-order-new", element: <CustomerSalesListPage /> },
  { path: "/sales/customer-sales-order-new/add", element: <CustomerSalesAddPage /> },
]);
