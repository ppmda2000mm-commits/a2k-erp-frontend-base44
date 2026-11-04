import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { useMemo, useState } from "react";
import "../css/customer-sales-progress-claim.css";

type ClaimRow = {
  id: number;
  srNo: number;
  stageDescription: string;
  percent: string;
  amount: string;
  tax: string;
  total: string;
  date: string;
  ref: string;
  bill: string;
};

type ClaimDraft = {
  stageDescription: string;
  percent: string;
  date: string;
  ref: string;
  bill: string;
};

const emptyDraft: ClaimDraft = {
  stageDescription: "",
  percent: "",
  date: "",
  ref: "",
  bill: "",
};

const money = (value: number) =>
  value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function CustomerSalesProgressClaimTab() {
  const [rows, setRows] = useState<ClaimRow[]>([]);
  const [draft, setDraft] = useState<ClaimDraft>(emptyDraft);
  const [error, setError] = useState("");

  const totals = useMemo(
    () =>
      rows.reduce(
        (sum, row) => ({
          amount: sum.amount + Number(row.amount || 0),
          tax: sum.tax + Number(row.tax || 0),
          total: sum.total + Number(row.total || 0),
        }),
        { amount: 0, tax: 0, total: 0 },
      ),
    [rows],
  );

  function updateDraft(field: keyof ClaimDraft, value: string) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
    setError("");
  }

  function addDraftRow() {
    const percent = Number(draft.percent);

    if (!draft.stageDescription.trim()) {
      setError("Stage Description is required.");
      return;
    }

    if (draft.percent.trim() === "" || !Number.isFinite(percent) || percent < 0 || percent > 100) {
      setError("Enter a percentage between 0 and 100.");
      return;
    }

    const nextId = rows.reduce((max, row) => Math.max(max, row.id), 0) + 1;

    setRows((previous) => [
      ...previous,
      {
        id: nextId,
        srNo: previous.length + 1,
        stageDescription: draft.stageDescription.trim(),
        percent: draft.percent,
        amount: "0",
        tax: "0",
        total: "0",
        date: draft.date,
        ref: draft.ref,
        bill: draft.bill,
      },
    ]);

    setDraft({ ...emptyDraft });
    setError("");
  }

  function removeRow(id: number) {
    setRows((previous) =>
      previous
        .filter((row) => row.id !== id)
        .map((row, index) => ({
          ...row,
          srNo: index + 1,
        })),
    );
  }

  return (
    <div className="so-progress-claim">
      <div className="so-progress-table-scroll">
        <ResizableTable className="so-progress-table">
          <thead>
            <tr>
              <ResizableTableHead>Action</ResizableTableHead>
              <ResizableTableHead>SrNo</ResizableTableHead>
              <ResizableTableHead>Stage Description</ResizableTableHead>
              <ResizableTableHead>Percent(%)</ResizableTableHead>
              <ResizableTableHead>Amount</ResizableTableHead>
              <ResizableTableHead>Tax</ResizableTableHead>
              <ResizableTableHead>Total</ResizableTableHead>
              <ResizableTableHead>Date</ResizableTableHead>
              <ResizableTableHead>Ref</ResizableTableHead>
              <ResizableTableHead>Bill</ResizableTableHead>
            </tr>
          </thead>

          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={10} className="so-progress-empty">
                  No data available in table
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <button
                      type="button"
                      className="so-progress-delete"
                      onClick={() => removeRow(row.id)}
                    >
                      Delete
                    </button>
                  </td>
                  <td>{row.srNo}</td>
                  <td>{row.stageDescription}</td>
                  <td className="so-progress-number">{row.percent}</td>
                  <td className="so-progress-number">{money(Number(row.amount))}</td>
                  <td className="so-progress-number">{money(Number(row.tax))}</td>
                  <td className="so-progress-number">{money(Number(row.total))}</td>
                  <td>{row.date}</td>
                  <td>{row.ref}</td>
                  <td>{row.bill}</td>
                </tr>
              ))
            )}

            {/* New Entry Row */}
            <tr className="so-progress-entry">
              <td>
                <button
                  type="button"
                  className="so-progress-save"
                  onClick={addDraftRow}
                  title="Add to local draft"
                >
                  Save
                </button>
              </td>

              <td>
                <input type="text" value={rows.length + 1} readOnly aria-label="Sequence Number" />
              </td>

              <td>
                <input
                  type="text"
                  aria-label="Stage Description"
                  value={draft.stageDescription}
                  onChange={(event) => updateDraft("stageDescription", event.target.value)}
                />
              </td>

              <td>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  aria-label="Percent"
                  value={draft.percent}
                  onChange={(event) => updateDraft("percent", event.target.value)}
                />
              </td>

              {(["Amount", "Tax", "Total"] as const).map((field) => (
                <td key={field}>
                  <input
                    type="text"
                    aria-label={field}
                    value="0.00"
                    readOnly
                    className="so-progress-readonly"
                  />
                </td>
              ))}

              <td>
                <input
                  type="date"
                  aria-label="Date"
                  value={draft.date}
                  onChange={(event) => updateDraft("date", event.target.value)}
                />
              </td>

              <td>
                <input
                  type="text"
                  aria-label="Reference"
                  value={draft.ref}
                  onChange={(event) => updateDraft("ref", event.target.value)}
                />
              </td>

              <td>
                <input
                  type="text"
                  aria-label="Bill"
                  value={draft.bill}
                  onChange={(event) => updateDraft("bill", event.target.value)}
                />
              </td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td colSpan={4}>Total</td>
              <td>{money(totals.amount)}</td>
              <td>{money(totals.tax)}</td>
              <td>{money(totals.total)}</td>
              <td colSpan={3} />
            </tr>
          </tfoot>
        </ResizableTable>
      </div>

      {error && (
        <p className="so-progress-error" role="alert">
          {error}
        </p>
      )}

      <div className="so-progress-reference">
        <label htmlFor="so-stage-completion-ref">Stages Completion Reference</label>

        <input id="so-stage-completion-ref" type="text" readOnly />
      </div>

      <p className="so-progress-note">
        Progress claims are local draft entries. Amount, tax and total calculations require the
        original ERP business rules and APIs.
      </p>
    </div>
  );
}
