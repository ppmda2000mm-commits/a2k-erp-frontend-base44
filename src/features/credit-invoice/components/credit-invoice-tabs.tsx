import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InvoiceDetailTab } from "@/features/credit-invoice/components/invoice-detail-tab";

type InvoiceTab = { value: string; label: string; enabled: boolean };

const invoiceTabs: InvoiceTab[] = [
  { value: "invoice-detail", label: "Invoice Detail", enabled: true },
  { value: "shipping", label: "Shipping", enabled: true },
  { value: "additional-detail", label: "Additional Detail", enabled: true },
  { value: "customer-dept", label: "Customer Dept", enabled: true },
  { value: "profit-estimator", label: "Profit Estimator", enabled: true },
  // TODO(API/permissions): enable conditional tabs from server capability data.
  { value: "agent-commission", label: "Agent Commission", enabled: false },
  { value: "consol-bill", label: "Consol-Bill", enabled: true },
  { value: "custom", label: "Custom", enabled: true },
  { value: "attachment", label: "Attachment", enabled: true },
  { value: "allocations", label: "Allocations", enabled: true },
  { value: "tax-info", label: "Tax Info", enabled: false },
  { value: "gl", label: "GL", enabled: false },
  { value: "bcrs-info", label: "BCRS Info", enabled: false },
];

const visibleTabs = invoiceTabs.filter((tab) => tab.enabled);

export function CreditInvoiceTabs() {
  return (
    <Tabs
      defaultValue="invoice-detail"
      className="border-border bg-card shadow-panel mb-3 overflow-hidden rounded-[6px] border"
    >
      <div className="max-w-full overflow-x-auto">
        <TabsList>
          {visibleTabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {visibleTabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          {tab.value === "invoice-detail" ? (
            <InvoiceDetailTab />
          ) : (
            <div className="text-muted-foreground min-h-32 p-4 text-sm">
              {tab.label} fields will be connected when frontend data and APIs are available.
            </div>
          )}
        </TabsContent>
      ))}
    </Tabs>
  );
}
