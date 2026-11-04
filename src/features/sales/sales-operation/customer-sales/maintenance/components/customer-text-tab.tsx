import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { useCustomerTextTabs } from "../hooks/use-customer-text-tabs";

type Tabs = ReturnType<typeof useCustomerTextTabs>;
export function CustomerTextTab({ kind, tabs }: { kind: "remarks" | "bank"; tabs: Tabs }) {
  const editor = tabs[kind];
  if (!tabs.selected)
    return (
      <p className="cm-unavailable" role="status">
        Save customer details first.
      </p>
    );
  const disabled = !tabs.canMaintain || !editor.ready || tabs.busy || editor.loading;
  return (
    <div
      className={
        kind === "bank" ? "cm-text-editor cm-bank-editor" : "cm-text-editor cm-remarks-editor"
      }
    >
      {!tabs.canMaintain && (
        <p className="cm-unavailable" role="status">
          You do not have permission to save customer changes.
        </p>
      )}
      {editor.loading && <p role="status">Loading...</p>}
      {editor.error && (
        <p className="cm-error" role="alert">
          {editor.error}{" "}
          <Button
            type="button"
            variant="outline"
            disabled={editor.loading || editor.busy}
            onClick={kind === "remarks" ? tabs.retryRemarks : tabs.retryBank}
          >
            Retry
          </Button>
        </p>
      )}
      {editor.notice && <p role="status">{editor.notice}</p>}
      {kind === "remarks" ? (
        <div className="cm-field">
          <label htmlFor="cm-independent-remarks">Remarks</label>
          <textarea
            id="cm-independent-remarks"
            value={tabs.remarks.draft?.remarks ?? ""}
            disabled={disabled}
            onChange={(event) => tabs.remarks.change("remarks", event.target.value)}
          />
        </div>
      ) : (
        <div className="cm-grid">
          {bankField("bankCode", "Bank Code")}
          {bankField("bankBranchNo", "Bank Branch")}
          {bankField("bankAccountNo", "Bank Account No")}
          {bankField("swiftCode", "SWIFT Code")}
        </div>
      )}
    </div>
  );
  function bankField(
    name: "bankCode" | "bankBranchNo" | "bankAccountNo" | "swiftCode",
    label: string,
  ) {
    return (
      <div className="cm-field" key={name}>
        <label htmlFor={`cm-independent-${name}`}>{label}</label>
        <Input
          id={`cm-independent-${name}`}
          type="text"
          maxLength={30}
          value={tabs.bank.draft?.[name] ?? ""}
          disabled={disabled}
          onChange={(event) => tabs.bank.change(name, event.target.value)}
        />
      </div>
    );
  }
}
