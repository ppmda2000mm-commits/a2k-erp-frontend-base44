import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import { Button } from "@/components/ui/button";
import { useGetCustomerDiscountGroupsQuery } from "../customer-maintenance-api";
import { customerErrorMessage } from "../customer-maintenance-validation";

const columns = [
  ["imGroup", "IM Group"],
  ["discount", "Level 1"],
  ["addDist", "Level 2"],
  ["addDist2", "Level 3"],
  ["exchangeRate", "Exchange Rate"],
  ["roundOff", "Round"],
] as const;

export function CustomerDiscountTab({
  company,
  code,
  active,
}: {
  company: string;
  code: string;
  active: boolean;
}) {
  const selected = !!company && !!code;
  const groups = useGetCustomerDiscountGroupsQuery(
    { company, code },
    {
      skip: !active || !selected,
      refetchOnMountOrArgChange: true,
    },
  );
  const data =
    selected && active && groups.currentData?.success ? groups.currentData.data : undefined;
  const failed = groups.isError || (!!groups.currentData && !groups.currentData.success);
  const error = groups.error ?? groups.currentData;
  const ready = !groups.isFetching && !failed && !!data;
  const cellClass = (key: (typeof columns)[number][0]) =>
    key === "roundOff" ? "cm-boolean-cell" : key === "imGroup" ? undefined : "cm-number-cell";
  return (
    <>
      <label className="cm-checkbox">
        <input type="checkbox" disabled checked={ready && data.enabled} readOnly />
        Enable Discount Group By Supplier
      </label>
      <p className="cm-hint">Discount groups are read-only.</p>
      {active && selected && failed && (
        <p className="cm-error" role="alert">
          {customerErrorMessage(error)}{" "}
          <Button
            type="button"
            variant="outline"
            onClick={() => void groups.refetch()}
            disabled={groups.isFetching}
          >
            Retry
          </Button>
        </p>
      )}
      <div
        className="cm-table-scroll cm-maintenance-table"
        role="region"
        aria-label="Customer discount groups"
        tabIndex={0}
      >
        <ResizableTable>
          <caption className="sr-only">Customer discount groups</caption>
          <thead>
            <tr>
              {columns.map(([key, label]) => (
                <ResizableTableHead scope="col" key={key} className={cellClass(key)}>
                  {label}
                </ResizableTableHead>
              ))}
            </tr>
          </thead>
          <tbody
            aria-busy={groups.isFetching}
            data-state={failed ? "error" : groups.isFetching ? "loading" : undefined}
          >
            {ready && data.rows.length ? (
              data.rows.map((row, index) => (
                <tr key={JSON.stringify([row.code, row.imGroup, index])}>
                  {columns.map(([key]) => (
                    <td key={key} className={cellClass(key)}>
                      {key === "roundOff" ? (row.roundOff ? "Yes" : "No") : (row[key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="cm-table-status" role="status">
                  {!selected
                    ? "Select a saved customer and company."
                    : failed
                      ? "Unable to load discount groups."
                      : groups.isFetching || !data
                        ? "Loading discount groups..."
                        : "No discount groups found"}
                </td>
              </tr>
            )}
          </tbody>
        </ResizableTable>
      </div>
    </>
  );
}
