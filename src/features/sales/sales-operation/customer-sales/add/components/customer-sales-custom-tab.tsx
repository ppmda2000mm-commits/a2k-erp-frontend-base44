import { useState } from "react";
import "../css/customer-sales-custom.css";

export function CustomerSalesCustomTab() {
  const [weight, setWeight] = useState("");

  return (
    <div className="so-custom">
      <div className="so-custom-field">
        <label htmlFor="so-custom-weight">Weight</label>

        <input
          id="so-custom-weight"
          type="text"
          value={weight}
          onChange={(event) => setWeight(event.target.value)}
          autoComplete="off"
        />
      </div>
    </div>
  );
}
