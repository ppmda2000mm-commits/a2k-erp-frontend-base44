import { useEffect, useRef, useState } from "react";
import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageModal, PageModalContent } from "@/features/common/page-modal/page-modal";
import { useProductModalViewport } from "../product-maintenance/hooks/use-product-modal-viewport";
import { coSaveFailure } from "../add/co-save-coordinator";
import { useExportCoReportMutation, useLoadCoReportMutation, type SalesOrderReportRequest } from "./sales-order-reports-api";

export function SalesOrderReportPdfDialog({ request, onClose }: {
  request: SalesOrderReportRequest & { printFormat: string };
  onClose: () => void;
}) {
  const [loadReport] = useLoadCoReportMutation();
  const [exportReport] = useExportCoReportMutation();
  const [exporting, setExporting] = useState(false);
  const exportPending = useRef<ReturnType<typeof exportReport> | null>(null);
  const mounted = useRef(false);
  const [actionMode, setActionMode] = useState(request.mode);
  const message = useAppMessage();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const autoPrinted = useRef(false);
  const viewport = useProductModalViewport();
  const { company, transactionType, transactionNumber, mode, printFormat } = request;

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; exportPending.current?.abort(); };
  }, []);

  useEffect(() => {
    let active = true;
    let ownedUrl = "";
    const pending = loadReport({ company, transactionType, transactionNumber, mode: actionMode, printFormat });
    void pending.unwrap().then((value) => {
      if (!active) { URL.revokeObjectURL(value); return; }
      ownedUrl = value;
      setUrl(value);
    }).catch((failure: unknown) => {
      if (!active) return;
      const text = coSaveFailure(failure).message;
      setError(text);
      void message.error(text);
    });
    return () => {
      active = false;
      pending.abort();
      // The iframe is detached on close before passive effect cleanup releases its URL.
      if (ownedUrl) URL.revokeObjectURL(ownedUrl);
    };
  }, [loadReport, company, transactionType, transactionNumber, actionMode, printFormat, message]);

  const download = async () => {
    if (exportPending.current) return;
    setExporting(true);
    const pending = exportReport({ ...request, printFormat });
    exportPending.current = pending;
    try {
      const result = await pending.unwrap();
      if (!mounted.current) { URL.revokeObjectURL(result.url); return; }
      const link = document.createElement("a");
      link.href = result.url;
      link.download = result.filename;
      document.body.appendChild(link);
      try { link.click(); } finally {
        link.remove();
        // Allow the browser to consume the download before releasing its URL.
        window.setTimeout(() => URL.revokeObjectURL(result.url), 60_000);
      }
    } catch (failure: unknown) {
      if (mounted.current) void message.error(coSaveFailure(failure).message);
    } finally {
      exportPending.current = null;
      if (mounted.current) setExporting(false);
    }
  };

  const print = () => {
    try {
      const viewer = frame.current?.contentWindow;
      if (!viewer) throw new Error("PDF viewer unavailable");
      viewer.focus();
      viewer.print();
    } catch {
      void message.info("Your browser could not open the print dialog. Use Open PDF, then print from its viewer.");
    }
  };
  return (
    <PageModal open onOpenChange={(open) => { if (!open) onClose(); }}>
      <PageModalContent
        className="flex max-w-none flex-col p-0"
        style={{
          width: viewport ? Math.min(1200, viewport.width * 0.94) : "94vw",
          height: viewport ? viewport.height * 0.94 : "90dvh",
          ...(viewport ? { left: viewport.left + viewport.width / 2, top: viewport.top + viewport.height / 2 } : {}),
        }}
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={(event) => event.stopPropagation()}
      >
        <DialogHeader className="bg-primary text-primary-foreground shrink-0 px-4 py-3 pr-12">
          <DialogTitle>CO {transactionNumber} — {mode} report</DialogTitle>
          <DialogDescription className="text-primary-foreground">Format {printFormat}. If printing does not start, use Open PDF and print from the PDF viewer.</DialogDescription>
        </DialogHeader>
        <div className="flex min-h-0 flex-1 flex-col px-4 py-2">
          {error ? <p role="alert">{error}</p> : !ready && <p role="status">Loading report PDF...</p>}
          {url && <iframe
            ref={frame}
            title={`CO ${transactionNumber} report PDF`}
            src={url}
            className="min-h-0 w-full flex-1 border-0"
            onLoad={() => {
              setReady(true);
              if (actionMode === "Print" && !autoPrinted.current) {
                autoPrinted.current = true;
                print();
              }
            }}
          />}
        </div>
        <DialogFooter className="border-border shrink-0 border-t px-4 py-3">
          <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
          {url && <Button asChild variant="outline"><a href={url} target="_blank" rel="noopener noreferrer">Open PDF</a></Button>}
          <Button type="button" disabled={!ready || !!error || exporting} onClick={() => {
            if (actionMode === "Print") { print(); return; }
            setUrl(""); setReady(false); setError("");
            setActionMode("Print");
          }}>Print</Button>
          <Button type="button" disabled={!ready || !!error || exporting} onClick={() => { void download(); }}>{exporting ? "Exporting..." : "Export"}</Button>
        </DialogFooter>
      </PageModalContent>
    </PageModal>
  );
}
