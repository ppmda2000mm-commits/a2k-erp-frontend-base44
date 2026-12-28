import type { ReactNode } from "react";

import { FieldLabel } from "@/components/common/field-label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/components/ui/utils";
import { CodeNameSelect } from "@/purchase/supplier-maintenance/components/code-name-select";
import { SupplierBankInformationTab } from "@/purchase/supplier-maintenance/components/supplier-bank-information-tab";
import { SupplierDepartmentTab } from "@/purchase/supplier-maintenance/components/supplier-department-tab";
import { SupplierDiscountGroupTab } from "@/purchase/supplier-maintenance/components/supplier-discount-group-tab";
import { SupplierPriceLocationTab } from "@/purchase/supplier-maintenance/components/supplier-price-location-tab";
import { SupplierRemarksTab } from "@/purchase/supplier-maintenance/components/supplier-remarks-tab";
import {
  ACCOUNT_GROUP_OPTIONS,
  BUYER_OPTIONS,
  CATEGORY_OPTIONS,
  COUNTRY_OPTIONS,
  CREDIT_PERIOD_UNIT_OPTIONS,
  CURRENCY_OPTIONS,
  DELIVERY_MODE_OPTIONS,
  DELIVERY_TERM_OPTIONS,
  DISCOUNT_GROUP_OPTIONS,
  GROUP_OPTIONS,
  PAYMENT_MODE_OPTIONS,
  PAYMENT_TERM_OPTIONS,
  PDSU_OPTIONS,
  PRICE_TYPE_OPTIONS,
  TERRITORY_OPTIONS,
  TYPE_OPTIONS,
} from "@/purchase/supplier-maintenance/data/supplier-form-options";
import { useSupplierBankInformation } from "@/purchase/supplier-maintenance/hooks/use-supplier-bank-information";
import { useSupplierDepartments } from "@/purchase/supplier-maintenance/hooks/use-supplier-departments";
import { useSupplierDiscountGroup } from "@/purchase/supplier-maintenance/hooks/use-supplier-discount-group";
import { useSupplierPriceLocation } from "@/purchase/supplier-maintenance/hooks/use-supplier-price-location";
import { useSupplierRemarks } from "@/purchase/supplier-maintenance/hooks/use-supplier-remarks";
import type { SupplierPriceLocation } from "@/purchase/supplier-maintenance/types/price-location.types";
import type { Supplier } from "@/purchase/supplier-maintenance/types/supplier-maintenance.types";

export type SupplierFormValues = Omit<Supplier, "id" | "status">;

const PLACEHOLDER_TABS = [{ value: "tax-info", label: "Tax Info" }] as const;

type SupplierDetailFormProps = {
  values: SupplierFormValues;
  isEdit: boolean;
  initialPriceLocation: SupplierPriceLocation;
  onChange: <Key extends keyof SupplierFormValues>(
    key: Key,
    value: SupplierFormValues[Key],
  ) => void;
};

function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-border bg-card shadow-panel rounded-[6px] border">
      <div className="border-border flex items-center gap-3 border-b px-4 py-2.5">
        <h2 className="text-foreground text-[11px] font-semibold tracking-[0.08em] uppercase">
          {title}
        </h2>
        <span className="bg-border h-px flex-1" aria-hidden="true" />
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 px-4 py-4 sm:grid-cols-2 xl:grid-cols-3">
        {children}
      </div>
    </section>
  );
}

function FormField({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <FieldLabel htmlFor={htmlFor}>{label}</FieldLabel>
      {children}
    </div>
  );
}

function CheckboxField({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label
      htmlFor={id}
      className="text-foreground flex h-9 cursor-pointer items-center gap-2 text-sm"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="border-input accent-primary theme-3-focus size-4 rounded-[3px]"
      />
      {label}
    </label>
  );
}

export function SupplierDetailForm({
  values,
  isEdit,
  initialPriceLocation,
  onChange,
}: SupplierDetailFormProps) {
  const priceLocation = useSupplierPriceLocation(initialPriceLocation);
  const discountGroup = useSupplierDiscountGroup();
  const departments = useSupplierDepartments();
  const remarks = useSupplierRemarks();
  const bankInformation = useSupplierBankInformation();

  return (
    <Tabs defaultValue="detail">
      <div className="overflow-x-auto">
        <TabsList className="rounded-t-[6px] border border-b-0 px-1">
          <TabsTrigger value="detail">Detail</TabsTrigger>
          <TabsTrigger value="price-location">Price & Location</TabsTrigger>
          <TabsTrigger value="discount-group">Discount Group</TabsTrigger>
          <TabsTrigger value="department">Department</TabsTrigger>
          <TabsTrigger value="remarks">Remarks</TabsTrigger>
          <TabsTrigger value="bank-information">Bank Information</TabsTrigger>
          {PLACEHOLDER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      <TabsContent value="detail" className="mt-3 space-y-3">
        <FormSection title="Basic Information">
          <FormField label="Supplier" htmlFor="supplier-form-code">
            <Input
              id="supplier-form-code"
              value={values.code}
              readOnly={isEdit}
              onChange={(event) => onChange("code", event.target.value)}
              placeholder="Supplier code"
            />
          </FormField>
          <FormField label="Name" htmlFor="supplier-form-name">
            <Input
              id="supplier-form-name"
              value={values.name}
              onChange={(event) => onChange("name", event.target.value)}
              placeholder="Supplier name"
            />
          </FormField>
          <FormField label="Type" htmlFor="supplier-form-type">
            <CodeNameSelect
              id="supplier-form-type"
              value={values.type}
              options={TYPE_OPTIONS}
              onValueChange={(value) => onChange("type", value)}
              placeholder="Select type"
            />
          </FormField>
          <FormField label="Short Name" htmlFor="supplier-form-short-name">
            <Input
              id="supplier-form-short-name"
              value={values.shortName}
              onChange={(event) => onChange("shortName", event.target.value)}
              placeholder="Short name"
            />
          </FormField>
          <div>
            <CheckboxField
              id="supplier-form-inactive"
              label="Inactive"
              checked={values.inactive}
              onChange={(checked) => onChange("inactive", checked)}
            />
          </div>
          <div>
            <CheckboxField
              id="supplier-form-non-po"
              label="Non PO"
              checked={values.nonPo}
              onChange={(checked) => onChange("nonPo", checked)}
            />
          </div>
        </FormSection>

        <FormSection title="Contact Information">
          <FormField label="Address" htmlFor="supplier-form-address" className="sm:col-span-2">
            <Input
              id="supplier-form-address"
              value={values.address}
              onChange={(event) => onChange("address", event.target.value)}
              placeholder="Street address"
            />
          </FormField>
          <FormField label="Postal Code" htmlFor="supplier-form-postal-code">
            <Input
              id="supplier-form-postal-code"
              value={values.postalCode}
              onChange={(event) => onChange("postalCode", event.target.value)}
              placeholder="Postal code"
            />
          </FormField>
          <FormField label="City" htmlFor="supplier-form-city">
            <Input
              id="supplier-form-city"
              value={values.city}
              onChange={(event) => onChange("city", event.target.value)}
              placeholder="City"
            />
          </FormField>
          <FormField label="Country" htmlFor="supplier-form-country">
            <CodeNameSelect
              id="supplier-form-country"
              value={values.country}
              options={COUNTRY_OPTIONS}
              onValueChange={(value) => onChange("country", value)}
              placeholder="Select country"
            />
          </FormField>
          <FormField label="Territory" htmlFor="supplier-form-territory">
            <CodeNameSelect
              id="supplier-form-territory"
              value={values.territory}
              options={TERRITORY_OPTIONS}
              onValueChange={(value) => onChange("territory", value)}
              placeholder="Select territory"
            />
          </FormField>
          <FormField label="Telephone Office" htmlFor="supplier-form-tel-office">
            <Input
              id="supplier-form-tel-office"
              value={values.telephoneOffice}
              onChange={(event) => onChange("telephoneOffice", event.target.value)}
              placeholder="Telephone office"
            />
          </FormField>
          <FormField label="Telephone Residence" htmlFor="supplier-form-tel-residence">
            <Input
              id="supplier-form-tel-residence"
              value={values.telephoneResidence}
              onChange={(event) => onChange("telephoneResidence", event.target.value)}
              placeholder="Telephone residence"
            />
          </FormField>
          <FormField label="Mobile" htmlFor="supplier-form-mobile">
            <Input
              id="supplier-form-mobile"
              value={values.mobile}
              onChange={(event) => onChange("mobile", event.target.value)}
              placeholder="Mobile"
            />
          </FormField>
          <FormField label="Fax" htmlFor="supplier-form-fax">
            <Input
              id="supplier-form-fax"
              value={values.fax}
              onChange={(event) => onChange("fax", event.target.value)}
              placeholder="Fax"
            />
          </FormField>
          <FormField label="Email" htmlFor="supplier-form-email">
            <Input
              id="supplier-form-email"
              type="email"
              value={values.email}
              onChange={(event) => onChange("email", event.target.value)}
              placeholder="name@example.test"
            />
          </FormField>
          <FormField label="Contact" htmlFor="supplier-form-contact">
            <Input
              id="supplier-form-contact"
              value={values.contact}
              onChange={(event) => onChange("contact", event.target.value)}
              placeholder="Contact person"
            />
          </FormField>
          <FormField label="Buyer" htmlFor="supplier-form-buyer">
            <CodeNameSelect
              id="supplier-form-buyer"
              value={values.buyer}
              options={BUYER_OPTIONS}
              onValueChange={(value) => onChange("buyer", value)}
              placeholder="Select buyer"
            />
          </FormField>
          <FormField label="WhatsApp Receipt Number" htmlFor="supplier-form-whatsapp">
            <Input
              id="supplier-form-whatsapp"
              value={values.whatsAppReceiptNumber}
              onChange={(event) => onChange("whatsAppReceiptNumber", event.target.value)}
              placeholder="WhatsApp receipt number"
            />
          </FormField>
          <FormField label="Expiry Date" htmlFor="supplier-form-expiry-date">
            <Input
              id="supplier-form-expiry-date"
              type="date"
              value={values.expiryDate}
              onChange={(event) => onChange("expiryDate", event.target.value)}
            />
          </FormField>
        </FormSection>

        <FormSection title="Supplier Classification">
          <FormField label="Group" htmlFor="supplier-form-group">
            <CodeNameSelect
              id="supplier-form-group"
              value={values.group}
              options={GROUP_OPTIONS}
              onValueChange={(value) => onChange("group", value)}
              placeholder="Select group"
            />
          </FormField>
          <FormField label="Category" htmlFor="supplier-form-category">
            <CodeNameSelect
              id="supplier-form-category"
              value={values.category}
              options={CATEGORY_OPTIONS}
              onValueChange={(value) => onChange("category", value)}
              placeholder="Select category"
            />
          </FormField>
          <FormField label="Delivery Term" htmlFor="supplier-form-delivery-term">
            <CodeNameSelect
              id="supplier-form-delivery-term"
              value={values.deliveryTerm}
              options={DELIVERY_TERM_OPTIONS}
              onValueChange={(value) => onChange("deliveryTerm", value)}
              placeholder="Select delivery term"
            />
          </FormField>
          <FormField label="Delivery Mode" htmlFor="supplier-form-delivery-mode">
            <CodeNameSelect
              id="supplier-form-delivery-mode"
              value={values.deliveryMode}
              options={DELIVERY_MODE_OPTIONS}
              onValueChange={(value) => onChange("deliveryMode", value)}
              placeholder="Select delivery mode"
            />
          </FormField>
          <FormField label="Default PDSU" htmlFor="supplier-form-pdsu">
            <CodeNameSelect
              id="supplier-form-pdsu"
              value={values.defaultPdsu}
              options={PDSU_OPTIONS}
              onValueChange={(value) => onChange("defaultPdsu", value)}
              placeholder="Select PDSU"
            />
          </FormField>
          <FormField label="Remarks" htmlFor="supplier-form-remarks">
            <Input
              id="supplier-form-remarks"
              value={values.remarks}
              onChange={(event) => onChange("remarks", event.target.value)}
              placeholder="Remarks"
            />
          </FormField>
        </FormSection>

        <FormSection title="Additional Information">
          <FormField label="Created Date" htmlFor="supplier-form-created-date">
            <Input
              id="supplier-form-created-date"
              type="date"
              value={values.createdDate}
              onChange={(event) => onChange("createdDate", event.target.value)}
            />
          </FormField>
          <FormField label="Commercial Percentage" htmlFor="supplier-form-commercial">
            <Input
              id="supplier-form-commercial"
              type="number"
              min="0"
              step="0.01"
              value={values.commercialPercentage}
              onChange={(event) => onChange("commercialPercentage", event.target.value)}
            />
          </FormField>
          <FormField label="Password" htmlFor="supplier-form-password">
            <Input
              id="supplier-form-password"
              type="password"
              value={values.password}
              onChange={(event) => onChange("password", event.target.value)}
            />
          </FormField>
        </FormSection>

        <FormSection title="Finance Information">
          <FormField label="Default Currency" htmlFor="supplier-form-currency">
            <CodeNameSelect
              id="supplier-form-currency"
              value={values.defaultCurrency}
              options={CURRENCY_OPTIONS}
              onValueChange={(value) => onChange("defaultCurrency", value)}
              placeholder="Select currency"
            />
          </FormField>
          <FormField label="Account Group" htmlFor="supplier-form-account-group">
            <CodeNameSelect
              id="supplier-form-account-group"
              value={values.accountGroup}
              options={ACCOUNT_GROUP_OPTIONS}
              onValueChange={(value) => onChange("accountGroup", value)}
              placeholder="Select account group"
            />
          </FormField>
          <FormField label="Payment Mode" htmlFor="supplier-form-payment-mode">
            <CodeNameSelect
              id="supplier-form-payment-mode"
              value={values.paymentMode}
              options={PAYMENT_MODE_OPTIONS}
              onValueChange={(value) => onChange("paymentMode", value)}
              placeholder="Select payment mode"
            />
          </FormField>
          <FormField label="Payment Term" htmlFor="supplier-form-payment-term">
            <CodeNameSelect
              id="supplier-form-payment-term"
              value={values.paymentTerm}
              options={PAYMENT_TERM_OPTIONS}
              onValueChange={(value) => onChange("paymentTerm", value)}
              placeholder="Select payment term"
            />
          </FormField>
          <FormField label="Price Type" htmlFor="supplier-form-price-type">
            <CodeNameSelect
              id="supplier-form-price-type"
              value={values.priceType}
              options={PRICE_TYPE_OPTIONS}
              onValueChange={(value) => onChange("priceType", value)}
              placeholder="Select price type"
            />
          </FormField>
          <FormField label="Discount Group" htmlFor="supplier-form-discount-group">
            <CodeNameSelect
              id="supplier-form-discount-group"
              value={values.discountGroup}
              options={DISCOUNT_GROUP_OPTIONS}
              onValueChange={(value) => onChange("discountGroup", value)}
              placeholder="Select discount group"
            />
          </FormField>
          <FormField label="Default Line Discount (%)" htmlFor="supplier-form-line-discount">
            <Input
              id="supplier-form-line-discount"
              type="number"
              min="0"
              step="0.01"
              value={values.defaultLineDiscount}
              onChange={(event) => onChange("defaultLineDiscount", event.target.value)}
            />
          </FormField>
          <FormField label="Default Rebate (%)" htmlFor="supplier-form-rebate">
            <Input
              id="supplier-form-rebate"
              type="number"
              min="0"
              step="0.01"
              value={values.defaultRebate}
              onChange={(event) => onChange("defaultRebate", event.target.value)}
            />
          </FormField>
          <FormField label="Credit Period" htmlFor="supplier-form-credit-period">
            <div className="flex items-center gap-2">
              <Input
                id="supplier-form-credit-period"
                type="number"
                min="0"
                className="min-w-0 flex-1"
                value={values.creditPeriod}
                onChange={(event) => onChange("creditPeriod", event.target.value)}
              />
              <div className="w-28 shrink-0">
                <CodeNameSelect
                  id="supplier-form-credit-period-unit"
                  value={values.creditPeriodUnit}
                  options={CREDIT_PERIOD_UNIT_OPTIONS}
                  valueKey="code"
                  onValueChange={(value) =>
                    onChange("creditPeriodUnit", value as SupplierFormValues["creditPeriodUnit"])
                  }
                  placeholder="Unit"
                />
              </div>
            </div>
          </FormField>
          <div className="flex items-end">
            <CheckboxField
              id="supplier-form-check-credit-limit"
              label="Check Credit Limit"
              checked={values.checkCreditLimit}
              onChange={(checked) => onChange("checkCreditLimit", checked)}
            />
          </div>
          <FormField label="Credit Used (INV)" htmlFor="supplier-form-credit-inv">
            <Input
              id="supplier-form-credit-inv"
              type="number"
              min="0"
              step="0.01"
              value={values.creditUsedInv}
              onChange={(event) => onChange("creditUsedInv", event.target.value)}
            />
          </FormField>
          <FormField label="Credit Used (GRN)" htmlFor="supplier-form-credit-grn">
            <Input
              id="supplier-form-credit-grn"
              type="number"
              min="0"
              step="0.01"
              value={values.creditUsedGrn}
              onChange={(event) => onChange("creditUsedGrn", event.target.value)}
            />
          </FormField>
        </FormSection>
      </TabsContent>

      <TabsContent value="price-location" className="mt-3">
        <SupplierPriceLocationTab state={priceLocation} />
      </TabsContent>

      <TabsContent value="discount-group" className="mt-3">
        <SupplierDiscountGroupTab state={discountGroup} />
      </TabsContent>

      <TabsContent value="department" className="mt-3">
        <SupplierDepartmentTab state={departments} />
      </TabsContent>

      <TabsContent value="remarks" className="mt-3">
        <SupplierRemarksTab state={remarks} />
      </TabsContent>

      <TabsContent value="bank-information" className="mt-3">
        <SupplierBankInformationTab state={bankInformation} />
      </TabsContent>

      {PLACEHOLDER_TABS.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-3">
          <section
            className={cn(
              "border-border bg-card shadow-panel rounded-[6px] border px-4 py-12 text-center",
            )}
            aria-label={tab.label}
          >
            <p className="text-foreground text-sm font-semibold">{tab.label}</p>
            <p className="text-muted-foreground mx-auto mt-1 max-w-md text-xs leading-relaxed">
              This tab is preserved from the existing Supplier Maintenance workflow and will be
              redesigned separately.
            </p>
          </section>
        </TabsContent>
      ))}
    </Tabs>
  );
}
