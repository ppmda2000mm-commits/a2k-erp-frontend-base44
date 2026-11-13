import { useEffect } from "react";
import { FormProvider } from "react-hook-form";
import { ContactRound, Save, X } from "lucide-react";

import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { setMvcModalOpen } from "@/services/common/mvc-modal";
import { useGetCustomerMaintenanceDetailQuery } from "../customer-maintenance-api";
import { customerErrorMessage } from "../customer-maintenance-validation";
import { useCustomerMaintenance } from "../hooks/use-customer-maintenance";

import type {
  CustomerDetail,
  CustomerMaintenanceContext,
} from "../types/customer-maintenance.types";

import { CustomerDetailTab } from "./customer-detail-tab";
import { CustomerLocationTab } from "./customer-location-tab";
import { CustomerTextTab } from "./customer-text-tab";
import { CustomerFields, CustomerFieldsProvider } from "./customer-section";
import { CustomerDiscountTab } from "./customer-service-tabs";

import { CustomerPriceTab } from "./customer-price-tab";
import "../css/customer-maintenance.css";

type Props = {
  customerCode: string;
  context?: CustomerMaintenanceContext;
  onClose: () => void;
  onSaved: (customer: CustomerDetail) => void;
};

const tabs = ["Detail", "Location", "Price", "Discount Group", "Remarks", "Bank Information"];

// Mount only while open so each opening gets a fresh editor.
export function CustomerMaintenanceModal(props: Props) {
  const { customerCode, context } = props;

  const detail = useGetCustomerMaintenanceDetailQuery(
    {
      company: context?.company ?? "",
      code: customerCode,
    },
    {
      skip: !customerCode || !context?.company,
      refetchOnMountOrArgChange: true,
    },
  );

  useEffect(() => {
    setMvcModalOpen(true);

    return () => {
      setMvcModalOpen(false);
    };
  }, []);

  if (!customerCode) {
    return <CustomerEditor key={`new:${context?.company}`} {...props} />;
  }

  if (detail.currentData?.success && detail.currentData.data?.code === customerCode) {
    return (
      <CustomerEditor
        key={`${context?.company}:${customerCode}`}
        {...props}
        detail={detail.currentData.data}
        loading={detail.isFetching}
        loadFailed={detail.isError}
      />
    );
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          props.onClose();
        }
      }}
    >
      <DialogContent className="cm-dialog">
        <header data-dialog-drag-handle="" className="cm-header">
          <DialogTitle>Customer Maintenance</DialogTitle>

          <DialogDescription className="sr-only">
            Load customer details before editing.
          </DialogDescription>
        </header>

        <div className="cm-body cm-loading">
          <p role="status">
            {!context?.company
              ? "Customer details are unavailable because the active company has not been supplied by your ERP session."
              : detail.isFetching
                ? "Loading customer details…"
                : customerErrorMessage(detail.error)}
          </p>

          <p>Editing is available after the customer details have loaded.</p>

          {!!context?.company && !detail.isFetching && (
            <Button type="button" variant="outline" onClick={() => void detail.refetch()}>
              Retry
            </Button>
          )}
        </div>

        <DialogFooter className="cm-footer">
          <Button type="button" className="cm-close" onClick={props.onClose}>
            Close
          </Button>

          <Button type="button" disabled>
            Update
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

type CustomerEditorProps = Props & {
  detail?: CustomerDetail;
  loading?: boolean;
  loadFailed?: boolean;
};

function CustomerEditor({
  context,
  onSaved,
  onClose,
  detail,
  loading = false,
  loadFailed = false,
}: CustomerEditorProps) {
  const maintenance = useCustomerMaintenance({
    context,
    onSaved,
    onClose,
    detail,
    loading,
    loadFailed,
  });

  const { form, tab, setTab, saving, error, save, close } = maintenance;

  const edit = !!detail;

  const accessStatus = !context?.company
    ? "Saving unavailable: your ERP session has not supplied the active company and customer-maintenance access. You can prepare a draft here."
    : !context.canMaintainCustomers
      ? "You do not have permission to save customer changes. You can prepare a draft here."
      : loading
        ? "Refreshing customer details…"
        : loadFailed
          ? "Unable to refresh customer details. Close and reopen to retry."
          : "";

  const updateDiagnostics = maintenance.updateIssues.join(" ");
  useEffect(() => {
    if (import.meta.env.DEV && updateDiagnostics) {
      console.warn("[Customer Maintenance] Detail save blocked:", updateDiagnostics);
    }
  }, [updateDiagnostics]);
  const unavailable = [
    accessStatus,
    updateDiagnostics ? "Customer details could not be fully loaded. Please reload." : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Allow draft editing when saving is unavailable.
  // Lock fields during a save or detail refresh.
  const textTabs = maintenance.textTabs;
  const textActive = !!textTabs.active;
  const anySaving = saving || textTabs.busy;
  const fieldsDisabled = anySaving || loading;

  const saveDisabled = textTabs.active
    ? !textTabs.active.canSave
    : !!unavailable || saving || maintenance.savedWithoutDetails || maintenance.separateTab;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <DialogContent
        className={
          tab === "Bank Information"
            ? "cm-dialog cm-dialog-text-tab cm-dialog-bank-tab"
            : textActive
              ? "cm-dialog cm-dialog-text-tab"
              : "cm-dialog"
        }
        onInteractOutside={(event) => {
          event.preventDefault();
        }}
        onCloseAutoFocus={() => {
          document.getElementById("so-customer-maintenance")?.focus();
        }}
      >
        <header data-dialog-drag-handle="" className="cm-header">
          <DialogTitle>Customer Maintenance</DialogTitle>

          <DialogDescription className="sr-only">
            {edit ? `Edit customer ${detail.code}` : "Create a customer"}
          </DialogDescription>
        </header>

        <FormProvider {...form}>
          <form className="cm-form" onSubmit={save} noValidate>
            <Tabs value={tab} onValueChange={setTab} className="cm-tabs">
              <div className="cm-tab-header">
                <div className="cm-basic-title">
                  <ContactRound aria-hidden="true" />
                  Customer Basic Information
                </div>

                <div className="cm-tab-scroll">
                  <TabsList aria-label="Customer information tabs">
                    {tabs.map((name) => (
                      <TabsTrigger key={name} value={name}>
                        {name}
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </div>
              </div>

              <div className="cm-body">
                {accessStatus && tab === "Detail" && (
                  <p className="cm-unavailable" role="status">
                    {accessStatus}
                  </p>
                )}

                {error && !textActive && (
                  <p className="cm-error cm-alert" role="alert">
                    {error}
                  </p>
                )}

                <CustomerFieldsProvider disabled={fieldsDisabled}>
                  <TabsContent forceMount value="Detail">
                    <CustomerDetailTab customerType={detail?.type} codeReadOnly={edit} />
                  </TabsContent>

                  <TabsContent forceMount value="Location">
                    <CustomerLocationTab
                      key={JSON.stringify([context?.company, detail?.code])}
                      company={context?.company ?? ""}
                      code={detail?.code ?? ""}
                      canMaintain={!!context?.canMaintainCustomers}
                      disabled={fieldsDisabled || loadFailed}
                    />
                  </TabsContent>

                  <TabsContent forceMount value="Price">
                    <CustomerPriceTab
                      key={JSON.stringify([
                        context?.company,
                        detail?.code,
                        context?.AccessCustomerPriceTable,
                        context?.canMaintainCustomers === true,
                      ])}
                      canRead={context?.AccessCustomerPriceTable}
                      company={context?.company ?? ""}
                      code={detail?.code ?? ""}
                      canMaintain={!!context?.canMaintainCustomers}
                    />
                  </TabsContent>

                  <TabsContent forceMount value="Discount Group">
                    <CustomerFields>
                      <CustomerDiscountTab
                        key={JSON.stringify([context?.company, detail?.code])}
                        company={context?.company ?? ""}
                        code={detail?.code ?? ""}
                        active={tab === "Discount Group"}
                      />
                    </CustomerFields>
                  </TabsContent>

                  <TabsContent forceMount value="Remarks">
                    <CustomerTextTab kind="remarks" tabs={textTabs} />
                  </TabsContent>
                  <TabsContent forceMount value="Bank Information">
                    <CustomerTextTab kind="bank" tabs={textTabs} />
                  </TabsContent>
                </CustomerFieldsProvider>
              </div>
            </Tabs>

            <DialogFooter className="cm-footer">
              <Button type="button" className="cm-close" onClick={close} disabled={anySaving}>
                <X />
                Close
              </Button>

              <Button type="submit" className="cm-save" disabled={saveDisabled}>
                <Save />

                {anySaving
                  ? "Saving..."
                  : tab === "Remarks"
                    ? "Save Remarks"
                    : tab === "Bank Information"
                      ? "Save Bank Information"
                      : edit
                        ? "Update"
                        : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>

        <ConfirmationDialog
          open={maintenance.discardOpen}
          message="Discard changes to this customer?"
          onCancel={maintenance.cancelDiscard}
          onConfirm={maintenance.confirmDiscard}
        />
      </DialogContent>
    </Dialog>
  );
}
