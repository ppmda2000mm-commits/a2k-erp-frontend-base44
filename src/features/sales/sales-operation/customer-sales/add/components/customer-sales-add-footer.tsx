import { useAppMessage } from "@/app/use-app-message";
import { Eye, LogOut, Printer, Save } from "lucide-react";
import { useState } from "react";
import { SalesOrderReportFormatDialog } from "../../reports/sales-order-report-format-dialog";
import {
  validCoReportOrder,
  type SalesOrderReportRequest,
} from "../../reports/sales-order-reports-api";

import { Button } from "@/components/ui/button";
import { useGetFormSettingsQuery } from "@/features/common/form-settings/form-settings-api";
import {
  coFooterActions,
  coFooterActionVisible,
  coFooterActionBlockedReason,
} from "../co-footer-actions";

import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";

type CustomerSalesAddFooterProps = {
  salesOrder: CustomerSalesAddState;
  onDiscard: () => void;
  onSave: () => Promise<void>;
};

export function CustomerSalesAddFooter({
  salesOrder,
  onDiscard,
  onSave,
}: CustomerSalesAddFooterProps) {
  const message = useAppMessage();
  const [report, setReport] = useState<SalesOrderReportRequest | null>(null);
  // Same query key as the Settings modal; successful saves invalidate this subscription.
  const settingsQuery = useGetFormSettingsQuery("A21OPOrder");
  const settings = settingsQuery.currentData?.success ? settingsQuery.currentData.data : null;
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
        {!settings && (
          <span role={settingsQuery.isError ? "alert" : "status"}>
            {settingsQuery.isFetching
              ? "Loading footer settings..."
              : "Footer settings unavailable."}
          </span>
        )}
        {settings &&
          coFooterActions
            .filter((action) => coFooterActionVisible(action, settings))
            .map((action) => (
              <Button
                key={action.label}
                type="button"
                size="sm"
                variant="outline"
                disabled
                title={coFooterActionBlockedReason(action, salesOrder.savedOrder, undefined)}
              >
                {action.label}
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
          disabled={
            salesOrder.saving || (salesOrder.editorAccess && !salesOrder.editorAccess.canWrite)
          }
          onClick={() => {
            void (async () => {
              await onSave();
              const errors = salesOrder.currentErrors();
              const gstErrors = Object.entries(errors)
                .filter(([key, reason]) => /gst/i.test(key) || /GST (type|rate)/i.test(reason))
                .map(([, reason]) => reason);
              if (!gstErrors.length && (errors.totals || errors.rules) && /GST (type|rate)/i.test(salesOrder.totalsError))
                gstErrors.push(salesOrder.totalsError);
              if (gstErrors.length)
                void message.error({
                  key: "co-order-save",
                  content: [...new Set(gstErrors)].join(" "),
                  duration: 6,
                });
            })();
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
