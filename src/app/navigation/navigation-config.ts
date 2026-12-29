import { DELIVERY_MODE_ROUTES } from "@/purchase/delivery-mode/routes";
import { ITEM_ACCOUNT_GROUP_ROUTES } from "@/purchase/item-account-group/routes";
import { PRODUCT_GROUP_ROUTES } from "@/purchase/product-group/routes";
import { PURCHASE_CONTROL_ACCOUNT_ROUTES } from "@/purchase/purchase-control-account/routes";
import { SUPPLIER_ACCOUNT_GROUP_ROUTES } from "@/purchase/supplier-account-group/routes";
import { SUPPLIER_CATEGORY_ROUTES } from "@/purchase/supplier-category/routes";
import { SUPPLIER_DATA_IMPORT_ROUTES } from "@/purchase/supplier-data-import/routes";
import { SUPPLIER_PRODUCT_ACCOUNT_GROUP_ROUTES } from "@/purchase/supplier-product-account-group/routes";
import { SUPPLIER_ROUTES } from "@/purchase/supplier-maintenance/routes";
import { SUPPLIER_TYPE_GROUP_ROUTES } from "@/purchase/supplier-type-group/routes";
import { UNIT_OF_MEASURE_ROUTES } from "@/purchase/unit-of-measure/routes";

export type AppNavigationItem = {
  id: string;
  label: string;
  /** Only set when the destination route is implemented. */
  to?: string;
};

export type AppNavigationSection = {
  id: string;
  label: string;
  defaultExpanded: boolean;
  items: AppNavigationItem[];
};

export const APP_NAVIGATION_SECTIONS: AppNavigationSection[] = [
  {
    id: "master-setting",
    label: "MASTER SETTING",
    defaultExpanded: true,
    items: [
      { id: "supplier-maintenance", label: "Supplier Maintenance", to: SUPPLIER_ROUTES.listing },
      {
        id: "supplier-account-group",
        label: "Supplier Account Group",
        to: SUPPLIER_ACCOUNT_GROUP_ROUTES.listing,
      },
      {
        id: "supplier-product-account-group",
        label: "Supplier/Product Account Group",
        to: SUPPLIER_PRODUCT_ACCOUNT_GROUP_ROUTES.listing,
      },
      {
        id: "supplier-type-group",
        label: "Supplier Type Group",
        to: SUPPLIER_TYPE_GROUP_ROUTES.listing,
      },
      {
        id: "purchase-control-account",
        label: "Purchase Control Account",
        to: PURCHASE_CONTROL_ACCOUNT_ROUTES.listing,
      },
      {
        id: "unit-of-measure",
        label: "Unit Of Measure",
        to: UNIT_OF_MEASURE_ROUTES.listing,
      },
      {
        id: "item-account-group",
        label: "Item Account Group",
        to: ITEM_ACCOUNT_GROUP_ROUTES.listing,
      },
      { id: "delivery-mode", label: "Delivery Mode", to: DELIVERY_MODE_ROUTES.listing },
      { id: "product-group", label: "Product Group", to: PRODUCT_GROUP_ROUTES.listing },
      {
        id: "supplier-category",
        label: "Supplier Category",
        to: SUPPLIER_CATEGORY_ROUTES.listing,
      },
      {
        id: "supplier-data-import",
        label: "Supplier Data Import",
        to: SUPPLIER_DATA_IMPORT_ROUTES.listing,
      },
    ],
  },
  {
    id: "price-settings",
    label: "PRICE SETTINGS",
    defaultExpanded: false,
    items: [],
  },
];
