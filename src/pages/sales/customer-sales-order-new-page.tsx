import { useRef, useState } from "react";
import { SalesOrderReportFormatDialog } from "@/features/sales/sales-operation/customer-sales/reports/sales-order-report-format-dialog";
import { useReportCompany } from "@/features/sales/sales-operation/customer-sales/reports/use-report-company";
import {
  validCoReportOrder,
  type SalesOrderReportRequest,
} from "@/features/sales/sales-operation/customer-sales/reports/sales-order-reports-api";
import { useLocation, useNavigate } from "react-router-dom";

import { useMvcFontSize, useMvcFrameHeight } from "@/hooks/use-mvc-frame";

import { CustomerSalesListHeader } from "@/features/sales/sales-operation/customer-sales/list/components/customer-sales-list-header";

import { CustomerSalesListFilters } from "@/features/sales/sales-operation/customer-sales/list/components/customer-sales-list-filters";

import { CustomerSalesListResults } from "@/features/sales/sales-operation/customer-sales/list/components/customer-sales-list-results";

import { useCustomerSalesList } from "@/features/sales/sales-operation/customer-sales/list/hooks/use-customer-sales-list";
import { salesOrderEditUrl } from "@/features/sales/sales-operation/customer-sales/list/customer-sales-list-actions";

import "@/features/sales/sales-operation/customer-sales/list/css/customer-sales-list.css";

export function CustomerSalesListPage() {
  useMvcFontSize();
  const location = useLocation();
  const navigate = useNavigate();
  const contentRef = useRef<HTMLElement>(null);

  useMvcFrameHeight(contentRef);

  const customerSales = useCustomerSalesList(location.state?.salesOrderListing);
  const company = useReportCompany();
  const onEdit = async (transactionType: string, transactionNumber: number) => {
    if (!company) return;
    const salesOrderListing = customerSales.listingSnapshot;
    // Keep the current history entry for browser Back, and pass the same state
    // to the editor for its existing Save/Discard return-to-list actions.
    await navigate(location.pathname + location.search + location.hash, {
      replace: true,
      state: { ...location.state, salesOrderListing },
    });
    navigate(salesOrderEditUrl(company, transactionType, transactionNumber), {
      state: { salesOrderListing },
    });
  };
  const [report, setReport] = useState<SalesOrderReportRequest | null>(null);
  const openReport = (
    mode: SalesOrderReportRequest["mode"],
    transactionType: string,
    transactionNumber: number,
  ) => {
    const request = { company, transactionType, transactionNumber, mode };
    if (validCoReportOrder(request)) setReport(request);
  };

  return (
    <main ref={contentRef} className="customer-orders bg-background text-foreground">
      <section className="customer-orders-container">
        <CustomerSalesListHeader />

        <CustomerSalesListFilters {...customerSales} />

        <CustomerSalesListResults
          {...customerSales}
          company={company}
          onEdit={onEdit}
          onPreviewReport={
            company ? (type, number) => openReport("Preview", type, number) : undefined
          }
          onPrint={company ? (type, number) => openReport("Print", type, number) : undefined}
          reportUnavailableReason={
            !company ? "Waiting for the active company from your ERP session" : undefined
          }
        />
      </section>
      {report && report.company === company && (
        <SalesOrderReportFormatDialog
          key={JSON.stringify(report)}
          request={report}
          onClose={() => setReport(null)}
        />
      )}
    </main>
  );
}
