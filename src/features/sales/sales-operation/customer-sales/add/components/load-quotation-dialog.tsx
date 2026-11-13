import { Save, RefreshCw } from "lucide-react";
import { useModalViewport } from "@/hooks/use-modal-viewport";
import { Button } from "@/components/ui/button";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import "../css/load-quotation-dialog.css";

export function LoadQuotationDialog({ salesOrder }: { salesOrder: CustomerSalesAddState }) {
  const quotation = salesOrder.quotation;
  const viewport = useModalViewport();
  return (
    <Dialog
      open={quotation.open}
      onOpenChange={(open) => {
        if (!open) quotation.close();
      }}
    >
      <DialogContent
        className="co-load-cq"
        style={{
          left: viewport ? viewport.left + viewport.width / 2 : "50%",
          top: viewport ? viewport.top + viewport.height / 2 : "50%",
          width: viewport ? Math.max(0, viewport.width - 32) : "calc(100vw - 32px)",
          maxWidth: 600,
          maxHeight: viewport ? Math.max(0, viewport.height - 32) : "calc(100dvh - 32px)",
          visibility:
            (window.parent !== window && !viewport) ||
            (viewport && (!viewport.width || !viewport.height))
              ? "hidden"
              : undefined,
        }}
      >
        <DialogTitle className="co-load-cq-title">Load CQ</DialogTitle>
        <DialogDescription className="sr-only">
          Select a customer quotation to load into the saved CO.
        </DialogDescription>
        <div className="co-load-cq-body">
          <table className="co-load-cq-table">
            <thead>
              <tr>
                <th scope="col">DOType</th>
                <th scope="col">DONo</th>
                <th scope="col">
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <Select value="CQ" onValueChange={() => {}} disabled={quotation.loading}>
                    <SelectTrigger aria-label="Quotation type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CQ">CQ</SelectItem>
                    </SelectContent>
                  </Select>
                </td>
                <td>
                  <SearchableSelect
                    label="Quotation"
                    placeholder="Select"
                    textOnly
                    value={quotation.number == null ? "" : String(quotation.number)}
                    options={quotation.choices.map((item) => ({
                      id: String(item.value),
                      text: item.text,
                    }))}
                    onValueChange={quotation.select}
                    onSearchChange={quotation.search}
                    serverSearch
                    loading={quotation.lookupLoading}
                    disabled={quotation.loading || quotation.refreshPending}
                    invalid={!!quotation.error || !!quotation.lookupError}
                    describedBy="co-quotation-status"
                  />
                </td>
                <td>
                  <Button
                    className="co-load-cq-green co-load-cq-save"
                    aria-label="Load quotation"
                    title="Load quotation"
                    disabled={
                      !quotation.number ||
                      quotation.loading ||
                      quotation.lookupLoading ||
                      !!quotation.lookupError ||
                      quotation.refreshPending ||
                      !salesOrder.editorAccess.canWrite
                    }
                    onClick={() => void quotation.load()}
                  >
                    <Save size={16} aria-hidden="true" />
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
          <div id="co-quotation-status" aria-live="polite">
            {(quotation.error || quotation.lookupError) && (
              <p role="alert">{quotation.error || quotation.lookupError}</p>
            )}
            {quotation.lookupLoading && <p role="status">Loading quotations…</p>}
            {!quotation.lookupLoading &&
              !quotation.lookupError &&
              quotation.choices.length === 0 && <p role="status">No quotations found.</p>}
          </div>
          {quotation.lookupError && (
            <Button
              size="sm"
              variant="outline"
              disabled={quotation.loading}
              onClick={quotation.retryLookup}
            >
              Retry lookup
            </Button>
          )}
          {quotation.refreshPending && (
            <Button
              size="sm"
              variant="outline"
              disabled={quotation.loading}
              onClick={() => void quotation.load()}
            >
              <RefreshCw size={14} />
              Refresh order
            </Button>
          )}
        </div>
        <DialogFooter className="co-load-cq-footer">
          <Button
            className="co-load-cq-green"
            disabled={quotation.loading}
            onClick={quotation.close}
          >
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
