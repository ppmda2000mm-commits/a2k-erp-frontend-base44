import { createBrowserRouter, Navigate } from "react-router-dom"

import { CreditInvoiceCreatePage } from "@/features/credit-invoice/pages/credit-invoice-create-page"
import { CreditInvoicePage } from "@/pages/sales/credit-invoice-page"

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/sales/credit-invoices" replace /> },
  { path: "/sales/credit-invoices", element: <CreditInvoicePage /> },
  { path: "/feature/credit-invoice", element: <CreditInvoicePage /> },
  { path: "/feature/credit-invoice/create", element: <CreditInvoiceCreatePage /> },
])
