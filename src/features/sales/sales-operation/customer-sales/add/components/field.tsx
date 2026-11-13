import type { ReactNode } from "react";
import { useContext, useEffect, useRef } from "react";

import { CoFieldErrors } from "./co-field-errors";
import { useCoFormSettings } from "../co-form-settings";
import { headerLimits } from "../co-validation";
const names: Record<string, string> = {
  Type: "type",
  Customer: "customer",
  "Sales Person": "salesPerson",
  Currency: "currency",
  Narration: "narration",
  "Doc No.": "docNo",
  "Cust PO": "custPo",
  "Exchange Rate": "exchangeRate",
  Date: "date",
  "Delivery Date": "deliveryDate",
  "Delivery To": "location",
  "M.O.D": "mod",
  "Payment Term": "paymentTerm",
  "Payment Mode": "paymentMode",
  "Postal Code": "postalCode",
  Country: "deliveryCountry",
  "GST Fixed": "gstFixed",
  "Rounding Diff": "roundingDifference",
};
for (let i = 1; i <= 5; i++) names[`Address ${i}`] = `address${i}`;

type FieldProps = {
  label: string;
  children: ReactNode;
  error?: string;
  errorId?: string;
  name?: string;
};

export function Field({
  label,
  children,
  error: suppliedError,
  errorId: suppliedErrorId,
  name,
}: FieldProps) {
  const errors = useContext(CoFieldErrors);
  const { visible } = useCoFormSettings();
  const key = name ?? names[label];
  const error = suppliedError ?? errors[key];
  const errorId = suppliedErrorId ?? `co-${key}-error`;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    for (const control of ref.current?.querySelectorAll(
      "input, textarea, button[role=combobox], select",
    ) ?? []) {
      control.setAttribute("aria-invalid", String(!!error));
      if (headerLimits[key] && control.matches("input, textarea"))
        control.setAttribute("maxlength", String(headerLimits[key]));
      if (error) control.setAttribute("aria-describedby", errorId);
      else if (control.getAttribute("aria-describedby") === errorId)
        control.removeAttribute("aria-describedby");
    }
  }, [error, errorId, key]);
  return (
    <div
      ref={ref}
      hidden={!visible(key)}
      className="so-field"
      data-co-field={key}
      data-invalid={!!error}
    >
      <span>{label}</span>

      <div className="so-field-control">
        {children}
        {error && (
          <p id={errorId} className="so-inline-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
