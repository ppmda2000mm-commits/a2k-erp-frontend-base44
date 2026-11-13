import { useId, useState } from "react";
import { SalesOrderReportPdfDialog } from "./sales-order-report-pdf-dialog";
import { Eye, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageModal, PageModalContent } from "@/features/common/page-modal/page-modal";
import { allowTokenIssuance } from "@/services/common/auth-token";
import { useProductModalViewport } from "../product-maintenance/hooks/use-product-modal-viewport";
import { coSaveFailure } from "../add/co-save-coordinator";
import {
  initialReportFormat,
  useGetCoReportFormatsQuery,
  validCoReportFormats,
  validCoReportOrder,
  type SalesOrderReportRequest,
} from "./sales-order-reports-api";

export function SalesOrderReportFormatDialog({
  request,
  onClose,
}: {
  request: SalesOrderReportRequest;
  onClose: () => void;
}) {
  const id = useId();
  const [chosen, setChosen] = useState("");
  const [executing, setExecuting] = useState("");
  const eligible = validCoReportOrder(request);
  const query = useGetCoReportFormatsQuery(undefined, {
    skip: !eligible,
    refetchOnMountOrArgChange: true,
  });
  const data = query.currentData?.data;
  const valid = validCoReportFormats(data);
  const selected = valid
    ? (data.formats.find((format) => format.id === chosen && format.hasTemplate)?.id ??
      initialReportFormat(data))
    : "";
  const loading = query.isFetching || query.isLoading;
  const viewport = useProductModalViewport();
  const contentStyle = viewport
    ? {
        left: viewport.left + viewport.width / 2,
        top: viewport.top + viewport.height / 2,
        width: Math.min(560, viewport.width * 0.94),
        maxHeight: viewport.height * 0.94,
        visibility: !viewport.width || !viewport.height ? ("hidden" as const) : undefined,
      }
    : undefined;
  const retry = () => {
    allowTokenIssuance();
    void query.refetch();
  };
  const Icon = request.mode === "Print" ? Printer : Eye;
  if (executing) return <SalesOrderReportPdfDialog key={JSON.stringify([request, executing])} request={{ ...request, printFormat: executing }} onClose={onClose} />;
  return (
    <PageModal
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <PageModalContent
        style={contentStyle}
        className="flex max-h-[90dvh] max-w-[560px] flex-col p-0"
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={(event) => event.stopPropagation()}
      >
        <DialogHeader className="border-primary/80 bg-primary text-primary-foreground shrink-0 border-b px-4 py-3 pr-12">
          <DialogTitle className="text-primary-foreground">
            {request.mode} report format
          </DialogTitle>
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto p-4">
          <DialogDescription className="mb-4 text-[length:inherit]">
            Order {request.transactionType} {request.transactionNumber} · {request.mode} · Company{" "}
            {request.company}
          </DialogDescription>
          {!eligible ? (
            <p role="alert">A saved CO order and its company are required.</p>
          ) : loading ? (
            <p role="status">Loading report formats...</p>
          ) : query.isError || !valid ? (
            <div role="alert" className="space-y-3">
              <p>
                {query.isError
                  ? coSaveFailure(query.error).message
                  : "The report format response is unavailable or invalid."}
              </p>
              <Button type="button" variant="outline" onClick={retry}>
                Retry formats
              </Button>
            </div>
          ) : !data.formats.length ? (
            <div className="space-y-3">
              <p role="status">No report formats are available.</p>
              <Button type="button" variant="outline" onClick={retry}>
                Retry formats
              </Button>
            </div>
          ) : (
            <fieldset className="space-y-2">
              <legend className="mb-2 font-semibold">Choose one report format</legend>
              {data.formats.map((format, index) => (
                <label
                  key={format.id}
                  htmlFor={`${id}-${index}`}
                  className={`flex items-center gap-3 rounded border p-3 ${!format.hasTemplate ? "border-border opacity-60" : selected === format.id ? "border-primary bg-primary/5" : "border-border"}`}
                >
                  <input
                    type="radio"
                    id={`${id}-${index}`}
                    name={`${id}-format`}
                    value={format.id}
                    checked={selected === format.id}
                    disabled={!format.hasTemplate}
                    onChange={() => setChosen(format.id)}
                    className="shrink-0 accent-[var(--primary)]"
                  />
                  <span className="min-w-0 break-words">
                    {format.displayName || format.id}
                    {(format.id === data.defaultPrintFormatId || format.isDefaultForPrint) && (
                      <span className="text-primary ml-2 font-semibold">Default for Print</span>
                    )}
                    {!format.hasTemplate && <span className="ml-2">Template unavailable</span>}
                  </span>
                </label>
              ))}
              {!data.formats.some((format) => format.hasTemplate) && (
                <p role="status">No formats have an available template.</p>
              )}
            </fieldset>
          )}
        </div>
        <DialogFooter className="border-border bg-muted/20 shrink-0 border-t px-4 py-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" disabled={!eligible || loading || query.isError || !selected} onClick={() => setExecuting(selected)}>
            <Icon aria-hidden="true" />
            {request.mode}
          </Button>
        </DialogFooter>
      </PageModalContent>
    </PageModal>
  );
}
