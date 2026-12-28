import { useState, type ReactNode } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import { CodeNameSelect } from "@/purchase/supplier-maintenance/components/code-name-select";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import {
  INDUSTRY_CLASSIFICATION_OPTIONS,
  TAX_OPTIONS,
  TAX_TYPE_OPTIONS,
} from "@/purchase/supplier-maintenance/data/tax-info-options";
import type { SupplierTaxInfoState } from "@/purchase/supplier-maintenance/hooks/use-supplier-tax-info";
import type { SupplierTaxInfo } from "@/purchase/supplier-maintenance/types/tax-info.types";

const ROW_CLASS =
  "grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center";
const LABEL_CLASS = "mb-0 sm:pt-0";
const MEDIUM_FIELD_CLASS = "sm:max-w-[320px]";

function TaxRow({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className={ROW_CLASS}>
      <FieldLabel htmlFor={htmlFor} className={LABEL_CLASS}>
        {label}
      </FieldLabel>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

type SupplierTaxInfoTabProps = {
  state: SupplierTaxInfoState;
};

/** Redesigned Tax Info tab for the shared Supplier Maintenance Add/Edit form. */
export function SupplierTaxInfoTab({ state }: SupplierTaxInfoTabProps) {
  const { values, changeField } = state;
  const [peppolNotice, setPeppolNotice] = useState<string | null>(null);

  const textField = (key: keyof SupplierTaxInfo, id: string, label: string, medium = false) => (
    <Input
      id={id}
      aria-label={label}
      value={values[key]}
      onChange={(event) => {
        changeField(key, event.target.value);
        if (key === "peppolId") setPeppolNotice(null);
      }}
      className={cn(medium && MEDIUM_FIELD_CLASS)}
    />
  );

  const handleRetrievePeppolId = () => {
    if (values.peppolId.trim()) {
      setPeppolNotice("Demo only — no Peppol service is connected. Your entered value was kept.");
      return;
    }
    changeField("peppolId", "0195:SGUENDEMO0001");
    setPeppolNotice("Illustrative dummy ID for this prototype — not retrieved from Peppol.");
  };

  return (
    <SupplierFormSection title="Tax Info">
      <div className="space-y-3">
        <TaxRow label="Tax Identification No" htmlFor="supplier-tax-identification-no">
          {textField("taxIdentificationNo", "supplier-tax-identification-no", "Tax Identification No", true)}
        </TaxRow>
        <TaxRow label="Tax Type" htmlFor="supplier-tax-type">
          <CodeNameSelect
            id="supplier-tax-type"
            value={values.taxType}
            options={TAX_TYPE_OPTIONS}
            onValueChange={(value) => changeField("taxType", value)}
            placeholder="Select tax type"
            searchable
            clearable
          />
        </TaxRow>
        <TaxRow label="Tax" htmlFor="supplier-tax">
          <CodeNameSelect
            id="supplier-tax"
            value={values.tax}
            options={TAX_OPTIONS}
            onValueChange={(value) => changeField("tax", value)}
            placeholder="Select tax"
            searchable
            clearable
          />
        </TaxRow>
        <TaxRow label="Company Reg. No. / UEN No" htmlFor="supplier-tax-company-reg-no">
          {textField("companyRegNo", "supplier-tax-company-reg-no", "Company Reg. No. / UEN No")}
        </TaxRow>
        <TaxRow label="Peppol ID" htmlFor="supplier-tax-peppol-id">
          <div className="flex flex-wrap items-center gap-2 sm:max-w-[420px]">
            <Input
              id="supplier-tax-peppol-id"
              aria-label="Peppol ID"
              value={values.peppolId}
              onChange={(event) => {
                changeField("peppolId", event.target.value);
                setPeppolNotice(null);
              }}
              className="min-w-0 flex-1"
            />
            <Button type="button" className="shadow-sm" onClick={handleRetrievePeppolId}>
              Retrieve ID
            </Button>
          </div>
          {peppolNotice ? (
            <p className="text-muted-foreground mt-1 text-xs" role="status">
              {peppolNotice}
            </p>
          ) : null}
        </TaxRow>
        <TaxRow label="SST No" htmlFor="supplier-tax-sst-no">
          {textField("sstNo", "supplier-tax-sst-no", "SST No")}
        </TaxRow>
        <TaxRow label="Tax Exemption Certificate No" htmlFor="supplier-tax-exemption-cert-no">
          {textField(
            "taxExemptionCertificateNo",
            "supplier-tax-exemption-cert-no",
            "Tax Exemption Certificate No",
          )}
        </TaxRow>
        <TaxRow label="Industry Classification Code" htmlFor="supplier-tax-industry-code">
          <CodeNameSelect
            id="supplier-tax-industry-code"
            value={values.industryClassificationCode}
            options={INDUSTRY_CLASSIFICATION_OPTIONS}
            onValueChange={(value) => changeField("industryClassificationCode", value)}
            placeholder="Select industry classification"
            searchable
            clearable
          />
        </TaxRow>
      </div>
    </SupplierFormSection>
  );
}
