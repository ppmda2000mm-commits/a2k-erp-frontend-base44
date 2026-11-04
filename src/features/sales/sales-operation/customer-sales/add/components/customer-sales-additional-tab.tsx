import { useState } from "react";

import "../css/customer-sales-additional.css";

type AdditionalFields = {
  closedOrderRemarks: string;
  incoTerms: string;
  billingAddress1: string;
  billingAddress2: string;
  billingAddress3: string;
  billingAddress4: string;
  warrantyTerms: string;
  warrantyTermDesc: string;
  specialInstructions: string;
  sellingConditions: string;
  sellingConditionDesc: string;
};

const initialFields: AdditionalFields = {
  closedOrderRemarks: "",
  incoTerms: "",
  billingAddress1: "",
  billingAddress2: "",
  billingAddress3: "",
  billingAddress4: "",
  warrantyTerms: "",
  warrantyTermDesc: "",
  specialInstructions: "",
  sellingConditions: "",
  sellingConditionDesc: "",
};

export function CustomerSalesAdditionalTab() {
  const [fields, setFields] = useState<AdditionalFields>(initialFields);

  function updateField(field: keyof AdditionalFields, value: string) {
    setFields((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  return (
    <div className="so-additional">
      <div className="so-additional-grid">
        {/* Left Column */}
        <div className="so-additional-left">
          <div className="so-additional-field">
            <label htmlFor="so-closed-remarks">Closed Order Remarks</label>

            <textarea
              id="so-closed-remarks"
              rows={2}
              value={fields.closedOrderRemarks}
              onChange={(event) => updateField("closedOrderRemarks", event.target.value)}
            />
          </div>

          <div className="so-additional-field">
            <label htmlFor="so-inco-terms">Inco Terms</label>

            <select
              id="so-inco-terms"
              value={fields.incoTerms}
              onChange={(event) => updateField("incoTerms", event.target.value)}
            >
              <option value="">Select Inco Terms</option>
            </select>
          </div>

          <div className="so-additional-field so-additional-address-field">
            <label htmlFor="so-billing-address-1">Billing Address</label>

            <div className="so-additional-address">
              {([1, 2, 3, 4] as const).map((number) => {
                const key = `billingAddress${number}` as keyof AdditionalFields;

                return (
                  <input
                    key={key}
                    id={`so-billing-address-${number}`}
                    type="text"
                    aria-label={`Billing Address ${number}`}
                    value={fields[key]}
                    onChange={(event) => updateField(key, event.target.value)}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Middle Column */}
        <div className="so-additional-middle">
          <div className="so-additional-heading-field">
            <label htmlFor="so-warranty-terms">Warranty Terms</label>

            <select
              id="so-warranty-terms"
              value={fields.warrantyTerms}
              onChange={(event) => updateField("warrantyTerms", event.target.value)}
            >
              <option value="">Select Warranty Term</option>
            </select>
          </div>

          <textarea
            className="so-additional-description"
            aria-label="Warranty Term Description"
            placeholder="Warranty Term Desc"
            value={fields.warrantyTermDesc}
            onChange={(event) => updateField("warrantyTermDesc", event.target.value)}
          />

          <div className="so-additional-field so-additional-special">
            <label htmlFor="so-special-instructions">Special Instructions</label>

            <textarea
              id="so-special-instructions"
              placeholder=""
              value={fields.specialInstructions}
              onChange={(event) => updateField("specialInstructions", event.target.value)}
            />
          </div>
        </div>

        {/* Right Column */}
        <div className="so-additional-right">
          <div className="so-additional-heading-field">
            <label htmlFor="so-selling-conditions">Selling Conditions</label>

            <select
              id="so-selling-conditions"
              value={fields.sellingConditions}
              onChange={(event) => updateField("sellingConditions", event.target.value)}
            >
              <option value="">Select Selling Condition</option>
            </select>
          </div>

          <textarea
            className="so-additional-description"
            aria-label="Selling Condition Description"
            placeholder="Selling Condition Desc"
            value={fields.sellingConditionDesc}
            onChange={(event) => updateField("sellingConditionDesc", event.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
