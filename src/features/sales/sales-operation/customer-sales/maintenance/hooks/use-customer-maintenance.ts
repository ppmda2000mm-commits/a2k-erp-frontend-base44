import { useCustomerTextTabs } from "./use-customer-text-tabs";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import {
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useLazyGetCustomerMaintenanceDetailQuery,
} from "../customer-maintenance-api";
import {
  buildCreateCustomerRequest,
  createInitialCustomerDraft,
  buildUpdateCustomerRequest,
  getCustomerUpdateIssues,
  customerDraftSchema,
  customerErrorMessage,
} from "../customer-maintenance-validation";
import type {
  CustomerDetail,
  CustomerDraft,
  CustomerMaintenanceContext,
} from "../types/customer-maintenance.types";

type Props = {
  context?: CustomerMaintenanceContext;
  onSaved: (customer: CustomerDetail) => void;
  onClose: () => void;
  detail?: CustomerDetail;
  loading?: boolean;
  loadFailed?: boolean;
};

export function useCustomerMaintenance({
  context,
  onSaved,
  onClose,
  detail,
  loading = false,
  loadFailed = false,
}: Props) {
  const form = useForm<CustomerDraft>({
    defaultValues: createInitialCustomerDraft(detail),
    shouldUnregister: false,
  });

  const [discardOpen, setDiscardOpen] = useState(false);
  const [tab, setTab] = useState("Detail");
  const [error, setError] = useState("");
  const [savedWithoutDetails, setSavedWithoutDetails] = useState(false);
  const [create] = useCreateCustomerMutation();
  const [update] = useUpdateCustomerMutation();
  const [refreshCustomer] = useLazyGetCustomerMaintenanceDetailQuery();
  const [saving, setSaving] = useState(false);
  const committed = useRef(false);
  const updateIssues = detail ? getCustomerUpdateIssues(detail) : [];
  const textTabs = useCustomerTextTabs({
    company: context?.company ?? "",
    code: detail?.code ?? "",
    tab,
    canMaintain: context?.canMaintainCustomers === true,
    form,
  });
  const separateTab = [
    "Location",
    "Price",
    "Discount Group",
    "Remarks",
    "Bank Information",
  ].includes(tab);

  const submitting = useRef(false);
  const dirty = form.formState.isDirty || textTabs.dirty;
  const { reset } = form;
  useEffect(() => {
    if (!dirty) reset(createInitialCustomerDraft(detail));
  }, [detail, dirty, reset]);

  useEffect(() => {
    if (!dirty) return;

    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const close = () => {
    if (submitting.current || textTabs.isSubmitting()) return;

    if (!dirty || savedWithoutDetails) onClose();
    else setDiscardOpen(true);
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (textTabs.active) return textTabs.active.save();
    if (
      submitting.current ||
      textTabs.isSubmitting() ||
      committed.current ||
      savedWithoutDetails ||
      separateTab ||
      loading ||
      loadFailed
    )
      return;
    if (updateIssues.length) {
      setError("Customer details could not be fully loaded. Please reload.");
      return;
    }
    submitting.current = true;
    setSaving(true);
    return form
      .handleSubmit(async (draft) => {
        form.clearErrors();
        setError("");

        const validated = customerDraftSchema.safeParse(draft);

        if (!validated.success) {
          for (const issue of validated.error.issues) {
            const key = issue.path[0];

            if (typeof key === "string" && key in draft) {
              form.setError(key as keyof CustomerDraft, {
                message: issue.message,
              });
            }
          }

          setTab("Detail");
          setError(
            "Please correct the highlighted fields. Bank field errors are shown in Bank Information.",
          );
          return;
        }

        if (!context?.company || !context.canMaintainCustomers) {
          setError(
            "Saving is unavailable until your company and customer-maintenance access are supplied.",
          );
          return;
        }

        try {
          const code = detail?.code ?? draft.code.trim();
          const response = detail
            ? await update({
                code,
                body: buildUpdateCustomerRequest(draft, context.company, detail),
              }).unwrap()
            : await create(buildCreateCustomerRequest(draft, context.company)).unwrap();
          if (!response.success) throw response;
          // A confirmed write must never be retried just because the subsequent GET fails.
          committed.current = true;
          setSavedWithoutDetails(true);
          const refreshed = await refreshCustomer(
            { company: context.company, code },
            false,
          ).unwrap();
          const customer = refreshed.data;
          if (
            !refreshed.success ||
            !customer ||
            customer.code !== code ||
            typeof customer.customerName !== "string" ||
            typeof customer.salesPerson !== "string" ||
            typeof customer.currency !== "string"
          ) {
            throw new Error("The saved customer could not be reloaded.");
          }

          onSaved(customer);
          onClose();
        } catch (failure) {
          setError(
            committed.current
              ? "Customer saved, but refreshing the saved details failed. Saving again is disabled; close and reload the customer list. " +
                  customerErrorMessage(failure)
              : customerErrorMessage(failure),
          );

          if (
            failure &&
            typeof failure === "object" &&
            "data" in failure &&
            failure.data &&
            typeof failure.data === "object" &&
            "errors" in failure.data
          ) {
            const backendErrors = failure.data.errors;

            if (backendErrors && typeof backendErrors === "object") {
              for (const [name, messages] of Object.entries(backendErrors)) {
                const key = name.charAt(0).toLowerCase() + name.slice(1);

                if (key in draft) {
                  form.setError(key as keyof CustomerDraft, {
                    message: Array.isArray(messages) ? messages.join(" ") : String(messages),
                  });
                }
              }
            }
          }
        }
      })(event)
      .finally(() => {
        submitting.current = false;
        setSaving(false);
      });
  };

  const cancelDiscard = () => setDiscardOpen(false);

  const confirmDiscard = () => {
    if (submitting.current || textTabs.isSubmitting()) return;
    setDiscardOpen(false);
    onClose();
  };

  return {
    discardOpen,
    cancelDiscard,
    confirmDiscard,
    form,
    tab,
    setTab: (value: string) => {
      if (!textTabs.isSubmitting() && !submitting.current) setTab(value);
    },
    error,
    save,
    close,
    saving,
    updateIssues,
    separateTab,
    savedWithoutDetails,
    textTabs,
  };
}
