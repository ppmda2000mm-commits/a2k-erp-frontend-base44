import { orderCalculationLines } from "@/features/sales/sales-operation/customer-sales/add/order-calculation-lines";
import { CoFieldErrors } from "@/features/sales/sales-operation/customer-sales/add/components/co-field-errors";
import { coSaveErrorLabel } from "@/features/sales/sales-operation/customer-sales/add/co-validation";
import { useGetSavedSalesOrderQuery } from "@/features/sales/sales-operation/customer-sales/add/customer-sales-add-api";
import type { SavedSalesOrder } from "@/features/sales/sales-operation/customer-sales/add/types/saved-sales-order.types";
import { customerErrorMessage } from "@/features/sales/sales-operation/customer-sales/maintenance/customer-maintenance-validation";
import { useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { CustomerSalesSavedUnavailable } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-saved-unavailable";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { useMvcFontSize, useMvcFrameHeight } from "@/hooks/use-mvc-frame";
import { CustomerMaintenanceModal } from "@/features/sales/sales-operation/customer-sales/maintenance/components/customer-maintenance-modal";
import { CustomerSalesAddHeader } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-add-header";
import { CustomerSalesAddToolbar } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-add-toolbar";
import { CustomerSalesMainForm } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-main-form";
import { CustomerSalesDetailTabs } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-detail-tabs";
import { CustomerSalesBottomDetails } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-bottom-details";
import { CustomerSalesAddFooter } from "@/features/sales/sales-operation/customer-sales/add/components/customer-sales-add-footer";
import { ExchangeRateDialog } from "@/features/sales/sales-operation/customer-sales/add/components/exchange-rate-dialog";
import { useCustomerSalesAdd } from "@/features/sales/sales-operation/customer-sales/add/hooks/use-customer-sales-add";
import { useCoNavigation } from "@/features/sales/sales-operation/customer-sales/add/hooks/use-co-navigation";
import { useDeliveryDateUpdate } from "@/features/sales/sales-operation/customer-sales/add/hooks/use-delivery-date-update";
import type { CustomerSalesDeliveryContext } from "@/features/sales/sales-operation/customer-sales/add/types/customer-sales-add.types";
import "@/features/sales/sales-operation/customer-sales/add/css/customer-sales-add.css";

export function CustomerSalesAddPage() {
  const location = useLocation();
  return <CustomerSalesDraftPage key={location.key} />;
}

function CustomerSalesDraftPage() {
  useMvcFontSize();

  const contentRef = useRef<HTMLElement>(null);
  useMvcFrameHeight(contentRef);

  const [deliveryContext, setDeliveryContext] = useState<CustomerSalesDeliveryContext>();

  useEffect(() => {
    if (window.parent === window) {
      return;
    }
    const configuredOrigin = import.meta.env.VITE_MVC_ORIGIN;
    const referrer = document.referrer;

    if (!configuredOrigin && !referrer) {
      console.error("MVC company context requires VITE_MVC_ORIGIN.");
      return;
    }

    let mvcOrigin: string;

    try {
      mvcOrigin = new URL(configuredOrigin || referrer).origin;
    } catch {
      console.error("Invalid MVC origin configuration.");
      return;
    }

    const receiveContext = (event: MessageEvent) => {
      if (
        event.origin !== mvcOrigin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_DELIVERY_CONTEXT"
      ) {
        return;
      }

      const context = event.data.context;

      if (!context || typeof context.company !== "string") {
        return;
      }

      const company = context.company.trim();
      const salespersonByLocation = context.SalespersonByLocation === true;
      const modByLocation = context.MODByLocation === true;
      const canMaintainCustomers = context.canMaintainCustomers === true;
      const accessCustomerPriceTable =
        typeof context.AccessCustomerPriceTable === "boolean"
          ? context.AccessCustomerPriceTable
          : undefined;

      setDeliveryContext((previous) => {
        if (
          previous?.company === company &&
          previous?.SalespersonByLocation === salespersonByLocation &&
          previous?.MODByLocation === modByLocation &&
          previous?.canMaintainCustomers === canMaintainCustomers &&
          previous?.AccessCustomerPriceTable === accessCustomerPriceTable
        ) {
          return previous;
        }

        return {
          company,
          SalespersonByLocation: salespersonByLocation,
          MODByLocation: modByLocation,
          canMaintainCustomers,
          AccessCustomerPriceTable: accessCustomerPriceTable,
        };
      });

      console.info("[CO delivery] MVC context received", {
        company,
        SalespersonByLocation: salespersonByLocation,
        MODByLocation: modByLocation,
      });
    };

    window.addEventListener("message", receiveContext);

    window.parent.postMessage({ type: "A2000_DELIVERY_CONTEXT_REQUEST" }, mvcOrigin);

    return () => {
      window.removeEventListener("message", receiveContext);
    };
  }, []);

  const [params] = useSearchParams();
  const transactionType = params.get("transactionType") ?? "";
  const transactionNumber = params.get("transactionNumber") ?? "";
  const saved = params.has("transactionType") || params.has("transactionNumber");
  const company = deliveryContext?.company ?? "";
  const selectedCompany = params.get("company")?.trim() ?? "";
  const companyMismatch = !!company && !!selectedCompany && selectedCompany !== company;
  const order = useGetSavedSalesOrderQuery(
    { company, transactionType, transactionNumber },
    {
      skip: !saved || !company || companyMismatch || !transactionType || !transactionNumber,
      refetchOnMountOrArgChange: true,
    },
  );
  const data = order.currentData?.data;
  const matches =
    !companyMismatch &&
    data?.header?.company === company &&
    data.header.transactionType === transactionType &&
    String(data.header.transactionNumber) === transactionNumber &&
    Array.isArray(data.lines);
  if (saved && !matches) {
    const status =
      !transactionType || !transactionNumber
        ? "Both transaction identifiers are required."
        : !company
          ? "Waiting for the active company from your ERP session."
          : companyMismatch
            ? "The selected order belongs to another company. Return to the listing for the active company."
            : order.isFetching
              ? "Loading saved order…"
              : order.isError
                ? order.error && "status" in order.error && order.error.status === 404
                  ? "Saved order not found. " + customerErrorMessage(order.error)
                  : customerErrorMessage(order.error)
                : !data
                  ? "Saved order not found."
                  : "The returned order does not match the requested identifiers.";
    return (
      <CustomerSalesSavedUnavailable
        transactionType={transactionType}
        transactionNumber={transactionNumber}
        status={status}
        retry={
          company && !companyMismatch && transactionType && transactionNumber && !order.isFetching
            ? () => void order.refetch()
            : undefined
        }
      />
    );
  }
  return (
    <CustomerSalesEditor
      key={JSON.stringify([company, transactionType, transactionNumber])}
      deliveryContext={deliveryContext}
      savedOrder={saved ? (data ?? undefined) : undefined}

    />
  );
}

function CustomerSalesEditor({
  deliveryContext,
  savedOrder,
}: {
  deliveryContext?: CustomerSalesDeliveryContext;
  savedOrder?: SavedSalesOrder;
}) {
  const contentRef = useRef<HTMLElement>(null);
  useMvcFrameHeight(contentRef);
  const salesOrder = useCustomerSalesAdd(deliveryContext, savedOrder);
  const navigation = useCoNavigation(salesOrder);
  const submitting = useRef(false);
  const saveAndExit = async () => {
    if (submitting.current || salesOrder.saving) return;
    submitting.current = true;
    try {
      if (await salesOrder.saveOrder(true)) {
        salesOrder.resetOrder();
        navigation.savedAndExit();
      }
    } finally {
      submitting.current = false;
    }
  };
  const deliveryDateUpdate = useDeliveryDateUpdate({
    savedOrder,
    permitted: salesOrder.editorAccess.canWrite,
    onUpdated: salesOrder.acceptDeliveryDate,
  });

  const focusedErrorRevision = useRef<Record<string, string> | null>(null);
  useEffect(() => {
    if (focusedErrorRevision.current === salesOrder.saveErrorRevision) return;
    focusedErrorRevision.current = salesOrder.saveErrorRevision;
    if (!Object.keys(salesOrder.saveErrors).length) return;
    console.warn("[CO save] blocked", {
      fields: Object.entries(salesOrder.saveErrors).map(([field, reason]) => ({
        field,
        label: coSaveErrorLabel(field, salesOrder.lines),
        reason,
      })),
    });
    const frame = requestAnimationFrame(() => {
      const control =
        document.querySelector<HTMLElement>('[aria-invalid="true"]') ??
        document.querySelector<HTMLElement>("[data-co-general-error]");
      control?.focus();
      control?.scrollIntoView({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [salesOrder.saveErrorRevision, salesOrder.saveErrors, salesOrder.lines]);
  if (
    salesOrder.editorAccess?.status === "ready" &&
    (!salesOrder.editorAccess.canView || (!savedOrder && !salesOrder.editorAccess.canWrite))
  ) {
    return (
      <main ref={contentRef} className="sales-order-add">
        <p role="alert">Your menu access does not permit opening this order entry screen.</p>
      </main>
    );
  }
  return (
    <CoFieldErrors.Provider value={salesOrder.saveErrors}>
      <main ref={contentRef} className="sales-order-add">
        <CustomerSalesAddHeader
          transactionNumber={salesOrder.transactionNumber}
          lines={orderCalculationLines(salesOrder.lines, salesOrder.inlineLine.draft ?? salesOrder.lineDraft)}
          pendingDeleteLineId={salesOrder.inlineLine.pendingDeleteLineId}
        />
        {!!Object.keys(salesOrder.saveErrors).length && (
          <div className="so-inline-error" role="alert" tabIndex={-1} data-co-general-error>
            {Object.entries(salesOrder.saveErrors).map(([key, reason]) => (
              <p key={key}>
                {coSaveErrorLabel(key, salesOrder.lines)}: {reason}
              </p>
            ))}
          </div>
        )}

        {salesOrder.editorAccess && !salesOrder.editorAccess.canWrite && (
          <p role="status">
            {salesOrder.editorAccess.status === "loading"
              ? "Loading order permissions..."
              : salesOrder.editorAccess.canView
                ? "This order is read only for your menu access."
                : "Order access is unavailable or not permitted."}
          </p>
        )}
        <fieldset
          disabled={
            salesOrder.saving || (salesOrder.editorAccess && !salesOrder.editorAccess.canWrite)
          }
          className="so-editor-fieldset"
        >
          <section className="so-panel">
            <CustomerSalesAddToolbar salesOrder={salesOrder} />
            <CustomerSalesMainForm
              salesOrder={salesOrder}
              deliveryDateUpdate={deliveryDateUpdate}
            />
          </section>

          <section className="so-panel so-detail">
            <CustomerSalesDetailTabs salesOrder={salesOrder} />

            {salesOrder.tab === "Order Detail" && (
              <CustomerSalesBottomDetails salesOrder={salesOrder} />
            )}
          </section>
        </fieldset>
        <CustomerSalesAddFooter
          salesOrder={salesOrder}
          onDiscard={navigation.discardAndExit}
          onSave={saveAndExit}
        />

        <ExchangeRateDialog salesOrder={salesOrder} />

        <ConfirmationDialog
          open={salesOrder.resetConfirmationOpen}
          message="Clear this unsaved draft and start a new order?"
          onCancel={salesOrder.cancelResetOrder}
          onConfirm={salesOrder.acceptResetOrder}
        />

        {salesOrder.customerMaintenanceOpen && (
          <CustomerMaintenanceModal
            customerCode={salesOrder.customerMaintenanceCreate ? "" : salesOrder.customer}
            context={{
              company: deliveryContext?.company ?? "",
              canMaintainCustomers: deliveryContext?.canMaintainCustomers === true,
              AccessCustomerPriceTable: deliveryContext?.AccessCustomerPriceTable,
            }}
            onClose={() => salesOrder.setCustomerMaintenanceOpen(false)}
            onSaved={salesOrder.applySavedCustomer}
          />
        )}
      </main>
    </CoFieldErrors.Provider>
  );
}
