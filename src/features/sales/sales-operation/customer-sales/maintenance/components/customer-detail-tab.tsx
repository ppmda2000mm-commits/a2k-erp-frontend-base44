import { Controller, useFormContext } from "react-hook-form";
import { formatOptionLabel } from "@/components/ui/option-label";
import { useGetCustomerTypesQuery } from "../customer-maintenance-api";
import type { CustomerDraft } from "../types/customer-maintenance.types";
import { CustomerFields, CustomerSection as Section } from "./customer-section";
import {
  CustomerCheckbox as Check,
  CustomerCurrencyField,
  CustomerField as Field,
  CustomerLookupField as Lookup,
  CustomerSalesPersonField,
} from "./customer-fields";

type CustomerDetailTabProps = {
  customerType?: string;
  codeReadOnly?: boolean;
};

export function CustomerDetailTab({
  customerType = "C",
  codeReadOnly = false,
}: CustomerDetailTabProps) {
  const { control } = useFormContext<CustomerDraft>();

  const typesQuery = useGetCustomerTypesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const typeOptions = typesQuery.data ?? [];
  const selectedType = customerType || "C";

  return (
    <>
      <CustomerFields>
        <div className="cm-owner">
          <div>
            Account Owner
            <span className="cm-hint">Account owner service unavailable</span>
          </div>

          <Check name="inactive" label="Inactive" />
        </div>

        <div className="cm-grid">
          <div className="cm-column">
            <Field name="code" label="Customer" required readOnly={codeReadOnly} />

            <Field name="customerName" label="Name" required />

            <div className="cm-field">
              <label htmlFor="cm-type">Type</label>

              <select
                id="cm-type"
                value={selectedType}
                title="Customer type is assigned by the API."
              >
                {!typeOptions.some((item) => item.id === selectedType) && (
                  <option value={selectedType}>{selectedType}</option>
                )}

                {typeOptions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {formatOptionLabel(item.id, item.text)}
                  </option>
                ))}
              </select>

              {typesQuery.isLoading && <span className="cm-hint">Loading customer types…</span>}

              {typesQuery.isError && (
                <div>
                  <span className="cm-hint">Unable to load customer types.</span>

                  <button
                    type="button"
                    disabled={typesQuery.isFetching}
                    onClick={() => void typesQuery.refetch()}
                  >
                    {typesQuery.isFetching ? "Retrying…" : "Retry"}
                  </button>
                </div>
              )}
            </div>

            <Field name="shortName" label="Short Name" />

            <Field name="city" label="City" />

            <Lookup name="country" label="Country" />

            <Lookup name="territory" label="Territory" />

            <Field name="address1" label="Address 1" required />

            <Field name="address2" label="Address 2" />

            <Field name="address3" label="Address 3" />

            <Field name="address4" label="Address 4" />
          </div>

          <div className="cm-column">
            <Field name="postalCode" label="Postal Code" />

            <Field name="contactPerson" label="Contact" />

            <Field name="telephone1" label="Tele Office" type="tel" />

            <Field name="mobile" label="Mobile Phone" type="tel" />

            <Field name="fax" label="Fax" />

            <Field name="email" label="Email" type="email" />

            <Field name="telephone2" label="Tele Res" type="tel" />

            <Field name="remarks" label="Remarks" type="textarea" />
          </div>
        </div>
      </CustomerFields>

      <Section title="Bill Detail">
        <div className="cm-grid">
          <div className="cm-column">
            <CustomerCurrencyField />

            <Lookup name="creditClass" label="Credit Class" />

            <Lookup name="gstType" label="Tax Type" />
          </div>

          <div className="cm-column">
            <Field name="gstRegistrationNumber" label="Tax Reg No" />

            <Check name="gstInclusive" label="Tax Inclusive" />
          </div>
        </div>
      </Section>

      <Section title="Account Group">
        <div className="cm-grid">
          <div className="cm-column">
            <Lookup name="customerAccountGroup" label="Account Group" />

            <Lookup name="customerClass1" label="Group" />

            <Lookup name="customerClass2" label="Category" />

            <Lookup name="deliveryTerm" label="Delivery Term" />

            <Lookup name="deliveryMode" label="Delivery Mode" />

            <Lookup name="commissionType" label="Commission Type" />

            <Field name="marking" label="Marking" />
          </div>

          <div className="cm-column">
            <Lookup name="paymentTerm" label="Payment Term" />

            <Lookup name="paymentMode" label="Payment Mode" />

            <Lookup name="project" label="Project" />

            <Lookup name="section" label="Section" />

            <Lookup name="department" label="Department" />

            <Lookup name="jobCode" label="Unit" />
          </div>
        </div>
      </Section>

      <Section title="Price Type">
        <div className="cm-grid">
          <div className="cm-column">
            <Lookup name="customerType" label="Price Type" />

            <Lookup name="priceGroupName" label="Discount Group" />
          </div>

          <Field name="flatDiscount" label="Rounding Disc" type="number" />
        </div>
      </Section>

      <Section title="Credit">
        <div className="cm-grid">
          <div className="cm-column">
            <div className="cm-credit-period">
              <Field name="creditPeriod" label="Credit Period" type="number" />

              <Lookup name="creditUnit" label="In" />
            </div>

            <Field name="creditLimit" label="Check Credit Limit" type="number" />

            <Field name="supplierCreditLimit" label="Supplier Credit Limit" type="number" />

            <Field name="creditUsed" label="Credit Used (INV)" type="number" />

            <Field name="creditUsedOnDeliveryOrder" label="Credit Used (DO)" type="number" />

            <Field name="commissionPercentage" label="Comm. Percentage" type="number" />
          </div>

          <div className="cm-column">
            <Field name="createdDate" label="Created Date" type="date" />

            <Lookup name="defaultValidityPeriod" label="Validity Period" />

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: "12px",
                flexWrap: "wrap",
              }}
            >
              <Controller
                name="isApproved"
                control={control}
                render={({ field }) => (
                  <label className="cm-checkbox">
                    <input
                      ref={field.ref}
                      name={field.name}
                      type="checkbox"
                      checked={!!field.value}
                      onChange={(event) => {
                        field.onChange(event.target.checked);
                      }}
                      onBlur={field.onBlur}
                      disabled={field.disabled}
                    />
                    Approved
                  </label>
                )}
              />

              <div
                style={{
                  flex: "1 1 140px",
                  minWidth: 0,
                }}
              >
                <Field name="approvedBy" label="Approved By" />
              </div>

              <div
                style={{
                  flex: "1 1 140px",
                  minWidth: 0,
                }}
              >
                <Field name="expiryDate" label="Expiry Date" type="date" />
              </div>
            </div>

            <Field name="companyRegistrationNumber" label="UE / Brn No." />

            <CustomerSalesPersonField />

            <Field name="creditUsedOnGoodsReceipt" label="Credit Used (GRN)" type="number" />
          </div>
        </div>

        <div className="cm-checks">
          <Check name="allowInvoiceOnDeliveryOrderOnly" label="Allow Invoice on D/O Only" />

          <Check name="webOrderMarkingMandatory" label="WebOrder Marking Mandatory" />
        </div>
      </Section>
    </>
  );
}
