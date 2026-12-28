import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";
import { customerSalesTabs } from "../types/customer-sales-add.types";
import { OrderDetailTable } from "./order-detail-table";
import { CustomerSalesShippingTab } from "./customer-sales-shipping-tab";
import { CustomerSalesAdditionalTab } from "./customer-sales-additional-tab";
import { CustomerSalesCustomerDeptTab } from "./customer-sales-customer-dept-tab";
import { CustomerSalesProgressClaimTab } from "./customer-sales-progress-claim-tab";
import { CustomerSalesProfitEstimatorTab } from "./customer-sales-profit-estimator-tab";
import { CustomerSalesConsolBillTab } from "./customer-sales-consol-bill-tab";
import { CustomerSalesRRDepositTab } from "./customer-sales-rr-deposit-tab";
import { CustomerSalesAttachmentTab } from "./customer-sales-attachment-tab";
import { CustomerSalesCustomTab } from "./customer-sales-custom-tab";

type CustomerSalesDetailTabsProps = {
  salesOrder: CustomerSalesAddState;
};

// Tabs with implemented UI components
const implementedTabs = [
  "Order Detail",
  "Shipping",
  "Additional Detail",
  "Customer Dept",
  "Progress Claim",
  "Profit Estimator",
  "Consol-Bill",
  "Activate RR Deposit",
];

export function CustomerSalesDetailTabs({ salesOrder }: CustomerSalesDetailTabsProps) {
  return (
    <Tabs
      value={salesOrder.tab}
      onValueChange={(next) => {
        void salesOrder.requestTab(next);
      }}
      className="so-detail-tabs"
      onDropCapture={() => {
        if (salesOrder.tab !== "Order Detail" && salesOrder.tab !== "Additional Detail")
          salesOrder.markUnsupportedTab(salesOrder.tab);
      }}
      onChangeCapture={(event) => {
        const target = event.target as HTMLElement;
        const panel = target.closest<HTMLElement>('[role="tabpanel"]');
        // Additional Detail reports actual edits itself. Typing in its local
        // lookup search must not mark the order as changed.
        if (panel && salesOrder.tab !== "Order Detail" && salesOrder.tab !== "Additional Detail")
          salesOrder.markUnsupportedTab(salesOrder.tab);
      }}
    >
      {/* Tab Navigation */}
      <TabsList aria-label="Sales order sections" className="so-tabs">
        {customerSalesTabs.map((label) => (
          <TabsTrigger key={label} value={label} disabled={salesOrder.saving}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {salesOrder.savedOrder &&
        salesOrder.tab !== "Order Detail" &&
        salesOrder.tab !== "Shipping" &&
        salesOrder.tab !== "Additional Detail" && (
          <p className="so-hint" role="status">
            Saved {salesOrder.tab} data is not supplied by the order detail API. This tab requires
            an additional API/schema.
          </p>
        )}

      {/* Order Detail */}
      <TabsContent value="Order Detail" forceMount className="data-[state=inactive]:hidden">
        <OrderDetailTable salesOrder={salesOrder} />
      </TabsContent>

      {/* Shipping */}
      <TabsContent value="Shipping" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesShippingTab salesOrder={salesOrder} />
      </TabsContent>

      {/* Additional Detail */}
      <TabsContent value="Additional Detail" forceMount className="data-[state=inactive]:hidden">
        {salesOrder.additional.loading && <p role="status">Loading Additional Detail...</p>}
        {salesOrder.additional.error && (
          <p role="alert">
            Unable to load Additional Detail.{" "}
            <button type="button" onClick={() => void salesOrder.additional.retry()}>
              Retry
            </button>
          </p>
        )}
        <CustomerSalesAdditionalTab
          active={salesOrder.tab === "Additional Detail"}
          readOnly={salesOrder.saving || salesOrder.editorAccess?.canWrite !== true}
          values={salesOrder.additional.values}
          onChange={salesOrder.additional.change}
        />
      </TabsContent>

      {/* Customer Department */}
      <TabsContent value="Customer Dept" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesCustomerDeptTab />
      </TabsContent>

      {/* Progress Claim */}
      <TabsContent value="Progress Claim" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesProgressClaimTab />
      </TabsContent>

      {/* Profit Estimator */}
      <TabsContent value="Profit Estimator" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesProfitEstimatorTab />
      </TabsContent>

      {/* Consol-Bill */}
      <TabsContent value="Consol-Bill" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesConsolBillTab />
      </TabsContent>

      {/* Activate RR Deposit */}
      <TabsContent value="Activate RR Deposit" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesRRDepositTab />
      </TabsContent>

      <TabsContent value="Attachment" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesAttachmentTab />
      </TabsContent>

      <TabsContent value="Custom" forceMount className="data-[state=inactive]:hidden">
        <CustomerSalesCustomTab />
      </TabsContent>

      {/* Remaining Unimplemented Tabs */}
      {customerSalesTabs
        .filter((label) => !implementedTabs.includes(label))
        .map((label) => (
          <TabsContent key={label} value={label}>
            <div className="so-tab-placeholder">
              <h2>{label}</h2>

              <p>
                This section is awaiting its field definitions and service connection. No data is
                submitted.
              </p>
            </div>
          </TabsContent>
        ))}
    </Tabs>
  );
}
