import { useRef } from "react";
import { Link } from "react-router-dom";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useMvcFontSize, useMvcFrameHeight } from "@/hooks/use-mvc-frame";

export function CustomerSalesSavedUnavailable({
  transactionType,
  transactionNumber,
  status,
  retry,
}: {
  transactionType: string;
  transactionNumber: string;
  status?: string;
  retry?: () => void;
}) {
  useMvcFontSize();
  const contentRef = useRef<HTMLElement>(null);
  useMvcFrameHeight(contentRef);

  return (
    <main ref={contentRef} className="sales-order-add">
      <header className="so-heading">
        <div>
          <h1>Customer Sales Order</h1>
          <span>
            {transactionType} {transactionNumber}
          </span>
        </div>
        <span className="so-draft">{transactionNumber || "Missing transaction number"}</span>
      </header>
      <section className="so-panel">
        <div className="so-toolbar" role="toolbar" aria-label="Sales order actions">
          <Button size="sm" asChild>
            <Link to="/sales/customer-sales-order-new/add">+ Add</Link>
          </Button>
          <Button size="sm" variant="secondary" asChild>
            <Link to="/sales/customer-sales-order-new">Listing</Link>
          </Button>
        </div>
        <p role="status">
          {status ??
            (transactionType && transactionNumber
              ? "Loading this saved order is unavailable: the saved sales-order detail API is not connected. Order data has not been loaded."
              : "Both transactionType and transactionNumber are required to load a saved order.")}
        </p>
        {retry && (
          <Button type="button" variant="outline" onClick={retry}>
            Retry
          </Button>
        )}
      </section>
      <footer className="so-footer">
        <Button size="sm" disabled title="Saved order details are unavailable">
          <Save />
          Save
        </Button>
      </footer>
    </main>
  );
}
