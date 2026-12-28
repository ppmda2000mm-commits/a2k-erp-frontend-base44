import type { ReactNode } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";
import { cn } from "@/components/ui/utils";
import { SupplierFormSection } from "@/purchase/supplier-maintenance/components/supplier-form-section";
import type { SupplierBankInformationState } from "@/purchase/supplier-maintenance/hooks/use-supplier-bank-information";
import type { SupplierBankInformation } from "@/purchase/supplier-maintenance/types/bank-information.types";

const ROW_CLASS =
  "grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center";
const LABEL_CLASS = "mb-0 sm:pt-0";

function BankRow({
  label,
  htmlFor,
  children,
}: {
  label?: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className={ROW_CLASS}>
      {label ? (
        <FieldLabel htmlFor={htmlFor} className={LABEL_CLASS}>
          {label}
        </FieldLabel>
      ) : (
        <span className="hidden sm:block" aria-hidden="true" />
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

type SupplierBankInformationTabProps = {
  state: SupplierBankInformationState;
};

/** Redesigned Bank Information tab for the shared Supplier Maintenance Add/Edit form. */
export function SupplierBankInformationTab({ state }: SupplierBankInformationTabProps) {
  const { values, changeField } = state;
  const textField = (key: keyof SupplierBankInformation, id: string, label: string, medium = false) => (
    <Input
      id={id}
      aria-label={label}
      value={values[key]}
      onChange={(event) => changeField(key, event.target.value)}
      className={cn(medium && "sm:max-w-[320px]")}
    />
  );

  return (
    <SupplierFormSection title="Bank Information">
      <div className="space-y-3">
        <BankRow label="Bank Name" htmlFor="supplier-bank-name">
          {textField("bankName", "supplier-bank-name", "Bank Name", true)}
        </BankRow>
        <BankRow label="Bank Code" htmlFor="supplier-bank-code">
          {textField("bankCode", "supplier-bank-code", "Bank Code", true)}
        </BankRow>
        <BankRow label="Bank Branch" htmlFor="supplier-bank-branch">
          {textField("bankBranch", "supplier-bank-branch", "Bank Branch")}
        </BankRow>
        <BankRow label="Bank Account No" htmlFor="supplier-bank-account-no">
          {textField("bankAccountNo", "supplier-bank-account-no", "Bank Account No")}
        </BankRow>
        <BankRow label="SWIFT Code" htmlFor="supplier-bank-swift-code">
          {textField("swiftCode", "supplier-bank-swift-code", "SWIFT Code")}
        </BankRow>
        <BankRow label="Bank Address" htmlFor="supplier-bank-address-1">
          {textField("bankAddress1", "supplier-bank-address-1", "Bank Address Line 1")}
        </BankRow>
        <BankRow>
          {textField("bankAddress2", "supplier-bank-address-2", "Bank Address Line 2")}
        </BankRow>
        <BankRow>
          {textField("bankAddress3", "supplier-bank-address-3", "Bank Address Line 3")}
        </BankRow>
        <BankRow>
          {textField("bankAddress4", "supplier-bank-address-4", "Bank Address Line 4")}
        </BankRow>
      </div>
    </SupplierFormSection>
  );
}
