import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { formatOptionLabel } from "@/components/ui/option-label";
import { useState } from "react";
import "../css/customer-sales-rr-deposit-tab.css";

type DepositRow = {
  id: number;
  amount: string;
  receivedFrom: string;
  date: string;
  salesPerson: string;
  paidBy: string;
  reference: string;
  status: "Unposted";
};

const createRow = (id: number): DepositRow => ({
  id,
  amount: "",
  receivedFrom: "",
  date: "",
  salesPerson: "",
  paidBy: "",
  reference: "",
  status: "Unposted",
});

type Props = {
  salesOrderNumber?: string;
  orderAmount?: number;
  salesPersons?: {
    id: string;
    text: string;
  }[];
};

export function CustomerSalesRRDepositTab({
  salesOrderNumber = "",
  orderAmount = 0,
  salesPersons = [],
}: Props) {
  const [rows, setRows] = useState<DepositRow[]>([createRow(1)]);

  const updateRow = (id: number, field: keyof DepositRow, value: string) => {
    setRows((previous) =>
      previous.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
  };

  const total = rows.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);

  return (
    <div className="so-rr-deposit">
      <div className="so-rr-header">
        <label className="so-rr-field">
          <span>Sales Order</span>
          <input type="text" value={salesOrderNumber} readOnly />
        </label>

        <label className="so-rr-field">
          <span>Order Amount</span>
          <input type="text" value={orderAmount.toFixed(2)} readOnly />
        </label>
      </div>

      <div className="so-rr-table-scroll">
        <ResizableTable className="so-rr-table">
          <thead>
            <tr>
              <ResizableTableHead>SrNo</ResizableTableHead>
              <ResizableTableHead>Amount</ResizableTableHead>
              <ResizableTableHead>Received From</ResizableTableHead>
              <ResizableTableHead>Date</ResizableTableHead>
              <ResizableTableHead>SalesPerson</ResizableTableHead>
              <ResizableTableHead>Paid By</ResizableTableHead>
              <ResizableTableHead>Reference</ResizableTableHead>
              <ResizableTableHead>Action</ResizableTableHead>
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <input type="text" value={row.id} readOnly aria-label="Serial number" />
                </td>

                <td>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={row.amount}
                    aria-label="Deposit amount"
                    onChange={(event) => updateRow(row.id, "amount", event.target.value)}
                  />
                </td>

                <td>
                  <input
                    type="text"
                    value={row.receivedFrom}
                    aria-label="Received from"
                    onChange={(event) => updateRow(row.id, "receivedFrom", event.target.value)}
                  />
                </td>

                <td>
                  <input
                    type="date"
                    value={row.date}
                    aria-label="Deposit date"
                    onChange={(event) => updateRow(row.id, "date", event.target.value)}
                  />
                </td>

                <td>
                  <select
                    value={row.salesPerson}
                    aria-label="Sales person"
                    onChange={(event) => updateRow(row.id, "salesPerson", event.target.value)}
                  >
                    <option value="">Select</option>
                    {salesPersons.map((person) => (
                      <option key={person.id} value={person.id}>
                        {formatOptionLabel(person.id, person.text)}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  <select
                    value={row.paidBy}
                    aria-label="Paid by"
                    onChange={(event) => updateRow(row.id, "paidBy", event.target.value)}
                  >
                    <option value="">Select</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank">Bank</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </td>

                <td>
                  <input
                    type="text"
                    value={row.reference}
                    aria-label="Reference"
                    onChange={(event) => updateRow(row.id, "reference", event.target.value)}
                  />
                </td>

                <td className="so-rr-action">
                  <span className="so-rr-unposted">{row.status}</span>
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <td colSpan={1}></td>
              <td className="so-rr-total">Total</td>
              <td className="so-rr-total-value">{total.toFixed(2)}</td>
              <td colSpan={5}></td>
            </tr>
          </tfoot>
        </ResizableTable>
      </div>
    </div>
  );
}
