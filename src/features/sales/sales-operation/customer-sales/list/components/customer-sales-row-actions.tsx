import { FileSearch, Pencil, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { SalesOrderActionHandler } from "../customer-sales-list-actions";
import type { SalesOrderRow } from "../types/customer-sales-list.types";

type Props = {
  row: SalesOrderRow;
  onEdit?: SalesOrderActionHandler;
  onPreviewReport?: SalesOrderActionHandler;
  onPrint?: SalesOrderActionHandler;
  reportUnavailableReason?: string;
};

export function CustomerSalesRowActions({
  row,
  onEdit,
  onPreviewReport,
  onPrint,
  reportUnavailableReason = "Report format selection unavailable",
}: Props) {
  const actions = [
    { label: "Edit", Icon: Pencil, handler: onEdit },
    { label: "Preview Report", Icon: FileSearch, handler: onPreviewReport },
    { label: "Print", Icon: Printer, handler: onPrint },
  ];
  return (
    <TooltipProvider delayDuration={200}>
      <div
        className="order-row-actions"
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={(event) => event.stopPropagation()}
      >
        {actions.map(({ label, Icon, handler }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <span
                tabIndex={handler ? undefined : 0}
                aria-label={
                  handler
                    ? undefined
                    : `${label}: ${label === "Edit" ? "Waiting for the active company from your ERP session" : reportUnavailableReason}`
                }
              >
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={!handler}
                  aria-label={`${label} ${row.trnType} ${row.trnNo}`}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    handler?.(row.trnType, row.trnNo);
                  }}
                >
                  <Icon aria-hidden="true" />
                </Button>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              {handler
                ? label
                : `${label}: ${label === "Edit" ? "Waiting for the active company from your ERP session" : reportUnavailableReason}`}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
