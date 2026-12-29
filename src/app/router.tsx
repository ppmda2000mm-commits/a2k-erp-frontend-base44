import { createHashRouter, Navigate } from "react-router-dom";

import { Theme3AppShell } from "@/layouts/theme-3/theme-3-app-shell";
import { DeliveryModePage } from "@/pages/supplier/delivery-mode-page";
import { ItemAccountGroupPage } from "@/pages/supplier/item-account-group-page";
import { ProductGroupPage } from "@/pages/supplier/product-group-page";
import { PurchaseControlAccountPage } from "@/pages/supplier/purchase-control-account-page";
import { SupplierAccountGroupPage } from "@/pages/supplier/supplier-account-group-page";
import { SupplierCategoryPage } from "@/pages/supplier/supplier-category-page";
import { SupplierDataImportPage } from "@/pages/supplier/supplier-data-import-page";
import { SupplierMaintenancePage } from "@/pages/supplier/supplier-maintenance-page";
import { SupplierMaintenanceDetailPage } from "@/pages/supplier/supplier-maintenance-detail-page";
import { SupplierProductAccountGroupPage } from "@/pages/supplier/supplier-product-account-group-page";
import { SupplierTypeGroupPage } from "@/pages/supplier/supplier-type-group-page";
import { UnitOfMeasurePage } from "@/pages/supplier/unit-of-measure-page";
import { SUPPLIER_ACCOUNT_GROUP_ROUTES } from "@/purchase/supplier-account-group/routes";
import { SUPPLIER_CATEGORY_ROUTES } from "@/purchase/supplier-category/routes";
import { SUPPLIER_DATA_IMPORT_ROUTES } from "@/purchase/supplier-data-import/routes";
import { DELIVERY_MODE_ROUTES } from "@/purchase/delivery-mode/routes";
import { ITEM_ACCOUNT_GROUP_ROUTES } from "@/purchase/item-account-group/routes";
import { PRODUCT_GROUP_ROUTES } from "@/purchase/product-group/routes";
import { PURCHASE_CONTROL_ACCOUNT_ROUTES } from "@/purchase/purchase-control-account/routes";
import { SUPPLIER_PRODUCT_ACCOUNT_GROUP_ROUTES } from "@/purchase/supplier-product-account-group/routes";
import { SUPPLIER_ROUTES } from "@/purchase/supplier-maintenance/routes";
import { SUPPLIER_TYPE_GROUP_ROUTES } from "@/purchase/supplier-type-group/routes";
import { UNIT_OF_MEASURE_ROUTES } from "@/purchase/unit-of-measure/routes";

export const router = createHashRouter([
  {
    element: <Theme3AppShell />,
    children: [
      { path: "/", element: <Navigate to={SUPPLIER_ROUTES.listing} replace /> },
      { path: SUPPLIER_ROUTES.listing, element: <SupplierMaintenancePage /> },
      { path: SUPPLIER_ROUTES.create, element: <SupplierMaintenanceDetailPage /> },
      { path: SUPPLIER_ROUTES.detail, element: <SupplierMaintenanceDetailPage /> },
      {
        path: SUPPLIER_ACCOUNT_GROUP_ROUTES.listing,
        element: <SupplierAccountGroupPage />,
      },
      {
        path: SUPPLIER_PRODUCT_ACCOUNT_GROUP_ROUTES.listing,
        element: <SupplierProductAccountGroupPage />,
      },
      {
        path: SUPPLIER_TYPE_GROUP_ROUTES.listing,
        element: <SupplierTypeGroupPage />,
      },
      {
        path: PURCHASE_CONTROL_ACCOUNT_ROUTES.listing,
        element: <PurchaseControlAccountPage />,
      },
      {
        path: UNIT_OF_MEASURE_ROUTES.listing,
        element: <UnitOfMeasurePage />,
      },
      {
        path: ITEM_ACCOUNT_GROUP_ROUTES.listing,
        element: <ItemAccountGroupPage />,
      },
      {
        path: DELIVERY_MODE_ROUTES.listing,
        element: <DeliveryModePage />,
      },
      {
        path: PRODUCT_GROUP_ROUTES.listing,
        element: <ProductGroupPage />,
      },
      {
        path: SUPPLIER_CATEGORY_ROUTES.listing,
        element: <SupplierCategoryPage />,
      },
      {
        path: SUPPLIER_DATA_IMPORT_ROUTES.listing,
        element: <SupplierDataImportPage />,
      },
      { path: "*", element: <Navigate to={SUPPLIER_ROUTES.listing} replace /> },
    ],
  },
]);
