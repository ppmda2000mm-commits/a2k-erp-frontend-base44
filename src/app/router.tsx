import { createHashRouter, Navigate } from "react-router-dom";

import { SupplierMaintenancePage } from "@/pages/supplier/supplier-maintenance-page";
import { SupplierMaintenanceDetailPage } from "@/pages/supplier/supplier-maintenance-detail-page";
import { SUPPLIER_ROUTES } from "@/purchase/supplier-maintenance/routes";

export const router = createHashRouter([
  { path: "/", element: <Navigate to={SUPPLIER_ROUTES.listing} replace /> },
  { path: SUPPLIER_ROUTES.listing, element: <SupplierMaintenancePage /> },
  { path: SUPPLIER_ROUTES.create, element: <SupplierMaintenanceDetailPage /> },
  { path: SUPPLIER_ROUTES.detail, element: <SupplierMaintenanceDetailPage /> },
  { path: "*", element: <Navigate to={SUPPLIER_ROUTES.listing} replace /> },
]);
