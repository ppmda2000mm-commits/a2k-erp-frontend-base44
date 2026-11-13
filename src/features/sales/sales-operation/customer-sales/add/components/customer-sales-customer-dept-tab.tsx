import { formatOptionLabel } from "@/components/ui/option-label";
import { useState } from "react";

import "../css/customer-sales-customer-dept.css";

type CustomerDeptFields = {
  customerDept: string;
  purchaser: string;
  address1: string;
  address2: string;
  address3: string;
  address4: string;
  tel: string;
  fax: string;
  email: string;
  personInCharge: string;
};

const initialFields: CustomerDeptFields = {
  customerDept: "",
  purchaser: "",
  address1: "",
  address2: "",
  address3: "",
  address4: "",
  tel: "",
  fax: "",
  email: "",
  personInCharge: "",
};

type Option = {
  id: string;
  text: string;
};

type CustomerSalesCustomerDeptTabProps = {
  departmentOptions?: Option[];
  purchaserOptions?: Option[];
};

export function CustomerSalesCustomerDeptTab({
  departmentOptions = [],
  purchaserOptions = [],
}: CustomerSalesCustomerDeptTabProps) {
  const [fields, setFields] = useState<CustomerDeptFields>(initialFields);

  function updateField(field: keyof CustomerDeptFields, value: string) {
    setFields((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  return (
    <div className="so-customer-dept">
      <div className="so-customer-dept-grid">
        {/* Left Column */}
        <div className="so-customer-dept-left">
          <div className="so-customer-dept-field">
            <label htmlFor="so-customer-dept-select">Customer Dept</label>

            <select
              id="so-customer-dept-select"
              value={fields.customerDept}
              onChange={(event) => updateField("customerDept", event.target.value)}
            >
              <option value="">Select Department</option>

              {departmentOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {formatOptionLabel(option.id, option.text)}
                </option>
              ))}
            </select>
          </div>

          <div className="so-customer-dept-field so-customer-dept-address-field">
            <label htmlFor="so-dept-address-1">Address</label>

            <div className="so-customer-dept-address">
              {([1, 2, 3, 4] as const).map((number) => {
                const key = `address${number}` as keyof CustomerDeptFields;

                return (
                  <input
                    key={key}
                    id={`so-dept-address-${number}`}
                    type="text"
                    aria-label={`Department Address ${number}`}
                    value={fields[key]}
                    readOnly
                  />
                );
              })}
            </div>
          </div>

          <ReadOnlyField id="so-dept-tel" label="Tel" value={fields.tel} />

          <ReadOnlyField id="so-dept-fax" label="Fax" value={fields.fax} />

          <ReadOnlyField id="so-dept-email" label="Email" value={fields.email} />

          <ReadOnlyField
            id="so-dept-person"
            label="Person In Charge"
            value={fields.personInCharge}
          />
        </div>

        {/* Right Column */}
        <div className="so-customer-dept-right">
          <div className="so-customer-dept-field">
            <label htmlFor="so-dept-purchaser">Purchaser</label>

            <select
              id="so-dept-purchaser"
              value={fields.purchaser}
              onChange={(event) => updateField("purchaser", event.target.value)}
            >
              <option value="">Select Purchaser</option>

              {purchaserOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {formatOptionLabel(option.id, option.text)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

type ReadOnlyFieldProps = {
  id: string;
  label: string;
  value: string;
};

function ReadOnlyField({ id, label, value }: ReadOnlyFieldProps) {
  return (
    <div className="so-customer-dept-field">
      <label htmlFor={id}>{label}</label>

      <input id={id} type="text" value={value} readOnly />
    </div>
  );
}
