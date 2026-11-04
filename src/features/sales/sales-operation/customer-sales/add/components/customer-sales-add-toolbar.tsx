import { useAppMessage } from "@/app/use-app-message";
import { useState } from "react";
import { ProductMaintenanceModal } from "../../product-maintenance/components/product-maintenance-modal";
import { ChevronLeft, ChevronRight, List, Package, Plus, User } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";

type CustomerSalesAddToolbarProps = {
  salesOrder: CustomerSalesAddState;
};

export function CustomerSalesAddToolbar({ salesOrder }: CustomerSalesAddToolbarProps) {
  const [productOpening, setProductOpening] = useState<{
    company: string;
    product: string;
    lineId: number | null;
  } | null>(null);
  const feedback = useAppMessage();
  if (productOpening && productOpening.company !== salesOrder.company) setProductOpening(null);
  return (
    <div className="so-toolbar" role="toolbar" aria-label="Sales order actions">
      <Button size="sm" onClick={salesOrder.confirmResetOrder}>
        <Plus />
        Add
      </Button>

      <div className="so-records">
        <Button
          variant="outline"
          size="icon"
          disabled
          aria-label="Previous record"
          title="Record API not connected"
        >
          <ChevronLeft />
        </Button>

        <span>{salesOrder.transactionNumber ?? "New"}</span>

        <Button
          variant="outline"
          size="icon"
          disabled
          aria-label="Next record"
          title="Record API not connected"
        >
          <ChevronRight />
        </Button>
      </div>

      <Button
        size="sm"
        id="so-customer-maintenance"
        onClick={() => salesOrder.setCustomerMaintenanceOpen(true)}
      >
        <User />
        Customer
      </Button>

      <Button
        type="button"
        id="so-product-maintenance"
        size="sm"
        onClick={() => {
          const row = salesOrder.lines.find((line) => line.id === salesOrder.selectedRowId);
          setProductOpening({
            company: salesOrder.company,
            product: row?.product?.trim() ?? "",
            lineId: row?.id ?? null,
          });
        }}
      >
        <Package />
        Product
      </Button>

      <Button size="sm" variant="secondary" onClick={salesOrder.exit}>
        <List />
        Listing
      </Button>
      {productOpening && (
        <ProductMaintenanceModal
          key={JSON.stringify([
            productOpening.company,
            productOpening.product,
            productOpening.lineId,
          ])}
          company={productOpening.company}
          product={productOpening.product}
          onClose={() => setProductOpening(null)}
          onSaved={(message, product) => {
            if (
              product.company !== productOpening.company ||
              product.company !== salesOrder.company
            )
              return;
            salesOrder.refreshProductDisplay(product, productOpening.lineId);
            setProductOpening(null);
            void feedback.success({ key: "co-product-save", content: message, duration: 3 });
          }}
        />
      )}
    </div>
  );
}
