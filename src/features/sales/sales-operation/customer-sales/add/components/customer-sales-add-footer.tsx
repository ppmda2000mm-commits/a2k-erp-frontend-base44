import { Eye, LogOut, Printer, Save } from "lucide-react";
import { useState } from "react";
import { SalesOrderReportFormatDialog } from "../../reports/sales-order-report-format-dialog";
import {
  validCoReportOrder,
  type SalesOrderReportRequest,
} from "../../reports/sales-order-reports-api";

import { Button } from "@/components/ui/button";

import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";

type CustomerSalesAddFooterProps = {
  salesOrder: CustomerSalesAddState;
  onDiscard: () => void;
  onSave: () => Promise<void>;
};

const secondaryActions = [
  "Exchange Rate",
  "Close Order",
  "Clone",
  "Create PO",
  "Pending Only",
  "Flush Details",
];

export function CustomerSalesAddFooter({
  salesOrder,
  onDiscard,
  onSave,
}: CustomerSalesAddFooterProps) {
  const [report, setReport] = useState<SalesOrderReportRequest | null>(null);
  const identity = salesOrder.savedIdentity;
  const canSelectReport =
    validCoReportOrder(identity) && salesOrder.reportViewAllowed && !salesOrder.saving;
  const reportReason = !identity
    ? "Save the order before selecting a report format."
    : identity.transactionType !== "CO"
      ? "Report formats are only available for CO orders."
      : !salesOrder.reportViewAllowed
        ? "CO view permission is required to select report formats."
        : undefined;
  const openReport = (mode: SalesOrderReportRequest["mode"]) => {
    if (canSelectReport && identity)
      setReport({
        company: identity.company,
        transactionType: identity.transactionType,
        transactionNumber: identity.transactionNumber,
        mode,
      });
  };
  return (
    <footer className="so-footer">
      <div className="so-actions so-footer-secondary">
        {secondaryActions.map((action) => (
          <Button
            key={action}
            size="sm"
            variant="outline"
            onClick={() => salesOrder.unavailable(action)}
          >
            {action}
          </Button>
        ))}
      </div>

      <div className="so-actions so-footer-primary">
        <Button
          size="sm"
          variant="outline"
          type="button"
          disabled={!canSelectReport}
          title={reportReason}
          onClick={() => openReport("Preview")}
        >
          <Eye />
          Preview
        </Button>

        <Button
          size="sm"
          variant="outline"
          type="button"
          disabled={!canSelectReport}
          title={reportReason}
          onClick={() => openReport("Print")}
        >
          <Printer />
          Print
        </Button>

        <Button
          size="sm"
          disabled={salesOrder.saving}
          onClick={() => {
            void onSave();
          }}
        >
          <Save />
          {salesOrder.saving ? "Saving..." : "Save"}
        </Button>

        <Button size="sm" variant="secondary" onClick={onDiscard} disabled={salesOrder.saving}>
          <LogOut />
          Exit / Discard
        </Button>
      </div>

      <p className="so-save-note">
        {salesOrder.hasUnsavedChanges
          ? "Unsaved changes. Save or leave through app navigation to save pending records. Exit / Discard drops only pending local changes."
          : salesOrder.transactionNumber
            ? "All current header and detail changes are saved."
            : "No pending changes."}
      </p>
      {report && (
        <SalesOrderReportFormatDialog
          key={JSON.stringify(report)}
          request={report}
          onClose={() => setReport(null)}
        />
      )}
    </footer>
  );
}
