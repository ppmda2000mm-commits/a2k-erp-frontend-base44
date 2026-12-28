import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import type { UseFormReturn } from "react-hook-form";
import type { AppDispatch } from "@/app/store";
import type { ApiResponse } from "@/services/common/base-api";
import {
  customerMaintenanceApi,
  useGetCustomerRemarksQuery,
  useGetCustomerBankInformationQuery,
  useSaveCustomerRemarksMutation,
  useSaveCustomerBankInformationMutation,
} from "../customer-maintenance-api";
import { customerErrorMessage } from "../customer-maintenance-validation";
import type { CustomerDraft } from "../types/customer-maintenance.types";

function tabError(error: unknown): string {
  const body =
    error &&
    typeof error === "object" &&
    "data" in error &&
    error.data &&
    typeof error.data === "object"
      ? error.data
      : error;
  const details = body && typeof body === "object" && "errors" in body ? body.errors : null;
  return [
    customerErrorMessage(body),
    typeof details === "string"
      ? details
      : details && typeof details === "object"
        ? Object.values(details).flat().join(" ")
        : "",
  ]
    .filter(Boolean)
    .join(" ");
}

function useTextEditor<T extends { company: string; code: string }>({
  data,
  fetching,
  queryError,
  selected,
  allowed,
  active,
  write,
  refresh,
  synchronize,
}: {
  data: T | undefined;
  fetching: boolean;
  queryError: unknown;
  selected: boolean;
  allowed: boolean;
  active: boolean;
  write: (draft: T) => Promise<ApiResponse<boolean>>;
  refresh: () => Promise<ApiResponse<T>>;
  synchronize: (draft: T) => void;
}) {
  const [state, setState] = useState<{ source?: T; baseline?: T; draft?: T }>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const dirty = !!state.draft && JSON.stringify(state.draft) !== JSON.stringify(state.baseline);
  // Accept only the current identity's response and never replace an unsaved draft.
  if (data && data !== state.source && !dirty && !busy)
    setState({ source: data, baseline: data, draft: data });
  const canSave =
    selected && allowed && active && !!state.draft && dirty && !busy && !fetching && !queryError;
  function change<K extends keyof T>(key: K, value: T[K]) {
    if (!allowed || busy || !state.draft) return;
    setState({ ...state, draft: { ...state.draft, [key]: value } });
    setError("");
    setNotice("");
  }
  async function save() {
    if (!canSave || submitting.current || !state.draft) return;
    const draft = state.draft;
    submitting.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    let committed = false;
    try {
      const result = await write(draft);
      if (!result.success || result.data !== true) throw result;
      committed = true;
      // Synchronize the confirmed values even if the follow-up GET fails.
      synchronize(draft);
      if (!mounted.current) return;
      setState({ source: state.source, baseline: draft, draft });
      setNotice("Saved successfully.");
      const refreshed = await refresh();
      if (
        !refreshed.success ||
        !refreshed.data ||
        refreshed.data.company !== draft.company ||
        refreshed.data.code !== draft.code
      )
        throw refreshed;
      synchronize(refreshed.data);
      if (mounted.current)
        setState({ source: refreshed.data, baseline: refreshed.data, draft: refreshed.data });
    } catch (failure) {
      if (mounted.current)
        setError((committed ? "Saved, but refreshing failed. " : "") + tabError(failure));
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return {
    draft: state.draft,
    dirty,
    busy,
    canSave,
    change,
    save,
    notice,
    error: error || (queryError ? tabError(queryError) : ""),
    loading: fetching,
    ready: !!state.draft,
    isSubmitting: () => submitting.current,
  };
}

export function useCustomerTextTabs({
  company,
  code,
  tab,
  canMaintain,
  form,
}: {
  company: string;
  code: string;
  tab: string;
  canMaintain: boolean;
  form: UseFormReturn<CustomerDraft>;
}) {
  const selected = !!company && !!code;
  const dispatch = useDispatch<AppDispatch>();
  const remarksQuery = useGetCustomerRemarksQuery(
    { company, code },
    { skip: !selected || tab !== "Remarks", refetchOnMountOrArgChange: true },
  );
  const bankQuery = useGetCustomerBankInformationQuery(
    { company, code },
    { skip: !selected || tab !== "Bank Information", refetchOnMountOrArgChange: true },
  );
  const [saveRemarks] = useSaveCustomerRemarksMutation();
  const [saveBank] = useSaveCustomerBankInformationMutation();
  function synchronize(
    patch: Partial<
      Record<
        "remarks" | "bankCode" | "bankBranchNumber" | "bankAccountNumber" | "pager",
        string | null
      >
    >,
  ) {
    dispatch(
      customerMaintenanceApi.util.updateQueryData(
        "getCustomerMaintenanceDetail",
        { company, code },
        (cached) => {
          if (cached.data) Object.assign(cached.data, patch);
        },
      ),
    );
    for (const [name, value] of Object.entries(patch)) {
      const field = name as keyof typeof patch;
      form.register(field);
      form.resetField(field, { defaultValue: value ?? "" });
    }
  }
  const remarks = useTextEditor({
    data:
      remarksQuery.currentData?.data?.company === company &&
      remarksQuery.currentData.data.code === code
        ? remarksQuery.currentData.data
        : undefined,
    fetching: remarksQuery.isFetching,
    queryError: remarksQuery.error,
    selected,
    allowed: canMaintain,
    active: tab === "Remarks",
    write: (draft) => saveRemarks({ code, body: { company, remarks: draft.remarks } }).unwrap(),
    refresh: () => remarksQuery.refetch().unwrap(),
    synchronize: (draft) => synchronize({ remarks: draft.remarks }),
  });
  const bank = useTextEditor({
    data:
      bankQuery.currentData?.data?.company === company && bankQuery.currentData.data.code === code
        ? bankQuery.currentData.data
        : undefined,
    fetching: bankQuery.isFetching,
    queryError: bankQuery.error,
    selected,
    allowed: canMaintain,
    active: tab === "Bank Information",
    write: (draft) =>
      saveBank({
        code,
        body: {
          company,
          bankCode: draft.bankCode,
          bankBranchNo: draft.bankBranchNo,
          bankAccountNo: draft.bankAccountNo,
          swiftCode: draft.swiftCode,
        },
      }).unwrap(),
    refresh: () => bankQuery.refetch().unwrap(),
    synchronize: (draft) =>
      synchronize({
        bankCode: draft.bankCode,
        bankBranchNumber: draft.bankBranchNo,
        bankAccountNumber: draft.bankAccountNo,
        pager: draft.swiftCode,
      }),
  });
  const active = tab === "Remarks" ? remarks : tab === "Bank Information" ? bank : undefined;
  return {
    remarks,
    bank,
    active,
    selected,
    canMaintain,
    dirty: remarks.dirty || bank.dirty,
    busy: remarks.busy || bank.busy,
    isSubmitting: () => remarks.isSubmitting() || bank.isSubmitting(),
    retryRemarks: () => void remarksQuery.refetch(),
    retryBank: () => void bankQuery.refetch(),
  };
}
