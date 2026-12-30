import { ChevronLeft, ChevronRight, List, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { Theme3Page } from "@/layouts/theme-3/theme-3-page";
import { Theme3PageHeader } from "@/layouts/theme-3/theme-3-page-header";
import { Theme3Toolbar } from "@/layouts/theme-3/theme-3-toolbar";
import {
  SupplierDetailForm,
  type SupplierFormValues,
} from "@/purchase/supplier-maintenance/components/supplier-detail-form";
import {
  createEmptyPriceLocation,
  getSupplierPriceLocation,
} from "@/purchase/supplier-maintenance/data/price-location-mock-data";
import { SUPPLIER_RECORDS } from "@/purchase/supplier-maintenance/data/supplier-mock-data";
import {
  createDefaultTaxInfo,
  getSupplierTaxInfo,
} from "@/purchase/supplier-maintenance/data/tax-info-mock-data";
import {
  COUNTRY_OPTIONS,
  CREDIT_PERIOD_UNIT_OPTIONS,
  CURRENCY_OPTIONS,
  TYPE_OPTIONS,
} from "@/purchase/supplier-maintenance/data/supplier-form-options";
import {
  SUPPLIER_MANAGEMENT_BREADCRUMB,
  SUPPLIER_ROUTES,
  supplierDetailPath,
} from "@/purchase/supplier-maintenance/routes";
import type { Supplier } from "@/purchase/supplier-maintenance/types/supplier-maintenance.types";

function createEmptyFormValues(): SupplierFormValues {
  return {
    code: "",
    name: "",
    group: "",
    accountGroup: "",
    buyer: "",
    shortName: "",
    type: TYPE_OPTIONS[0].name,
    inactive: false,
    nonPo: false,
    address: "",
    postalCode: "",
    city: "",
    country: COUNTRY_OPTIONS[0].name,
    territory: "",
    telephoneOffice: "",
    telephoneResidence: "",
    mobile: "",
    fax: "",
    email: "",
    contact: "",
    whatsAppReceiptNumber: "",
    expiryDate: "",
    category: "",
    deliveryTerm: "",
    deliveryMode: "",
    defaultPdsu: "",
    remarks: "",
    createdDate: new Date().toISOString().slice(0, 10),
    commercialPercentage: "0",
    password: "",
    defaultCurrency: CURRENCY_OPTIONS[0].name,
    paymentMode: "",
    paymentTerm: "",
    priceType: "",
    discountGroup: "",
    defaultLineDiscount: "0",
    defaultRebate: "0",
    creditPeriod: "0",
    creditPeriodUnit: CREDIT_PERIOD_UNIT_OPTIONS[0].code as SupplierFormValues["creditPeriodUnit"],
    checkCreditLimit: false,
    creditUsedInv: "0",
    creditUsedGrn: "0",
  };
}

function toFormValues(supplier: Supplier): SupplierFormValues {
  return supplier;
}

function SupplierDetailView({
  supplier,
  supplierIndex,
}: {
  supplier: Supplier | null;
  supplierIndex: number;
}) {
  const navigate = useNavigate();
  const message = useAppMessage();
  const [values, setValues] = useState<SupplierFormValues>(() =>
    supplier ? toFormValues(supplier) : createEmptyFormValues(),
  );
  const [initialPriceLocation] = useState(() =>
    supplier ? getSupplierPriceLocation(supplier) : createEmptyPriceLocation(),
  );
  const [initialTaxInfo] = useState(() =>
    supplier ? getSupplierTaxInfo(supplier) : createDefaultTaxInfo(),
  );
  const isEdit = supplier !== null;
  const previousSupplier = supplierIndex > 0 ? SUPPLIER_RECORDS[supplierIndex - 1] : undefined;
  const nextSupplier =
    supplierIndex >= 0 && supplierIndex < SUPPLIER_RECORDS.length - 1
      ? SUPPLIER_RECORDS[supplierIndex + 1]
      : undefined;

  const changeField = <Key extends keyof SupplierFormValues>(
    key: Key,
    value: SupplierFormValues[Key],
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return (
    <Theme3Page>
      <Theme3PageHeader
        title="Supplier Maintenance"
        breadcrumb={[
          SUPPLIER_MANAGEMENT_BREADCRUMB,
          { label: "Supplier Maintenance", to: SUPPLIER_ROUTES.listing },
          { label: isEdit ? `Edit Supplier · ${supplier.code}` : "Add Supplier" },
        ]}
      />
      <Theme3Toolbar
        left={
          <>
            <Button
              type="button"
              size="sm"
              onClick={() =>
                message.info("This standalone preview does not save changes to a database.")
              }
            >
              <Save />
              Save
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={!isEdit}
              onClick={() =>
                message.info("This standalone preview does not delete supplier records.")
              }
            >
              <Trash2 />
              Delete
            </Button>
          </>
        }
        right={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate(SUPPLIER_ROUTES.listing)}
            >
              <List />
              Listing
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!previousSupplier}
              onClick={() =>
                previousSupplier && navigate(supplierDetailPath(previousSupplier.id))
              }
            >
              <ChevronLeft />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!nextSupplier}
              onClick={() => nextSupplier && navigate(supplierDetailPath(nextSupplier.id))}
            >
              Next
              <ChevronRight />
            </Button>
          </>
        }
      />
      <div className="mt-3">
        <SupplierDetailForm
          values={values}
          isEdit={isEdit}
          initialPriceLocation={initialPriceLocation}
          initialTaxInfo={initialTaxInfo}
          onChange={changeField}
        />
      </div>
    </Theme3Page>
  );
}

export function SupplierMaintenanceDetailPage() {
  const { id } = useParams();

  if (!id) {
    return <SupplierDetailView key="new" supplier={null} supplierIndex={-1} />;
  }

  const supplierIndex = SUPPLIER_RECORDS.findIndex((supplier) => String(supplier.id) === id);
  const supplier = supplierIndex >= 0 ? SUPPLIER_RECORDS[supplierIndex] : undefined;

  if (!supplier) {
    return <Navigate to={SUPPLIER_ROUTES.listing} replace />;
  }

  return <SupplierDetailView key={supplier.id} supplier={supplier} supplierIndex={supplierIndex} />;
}
