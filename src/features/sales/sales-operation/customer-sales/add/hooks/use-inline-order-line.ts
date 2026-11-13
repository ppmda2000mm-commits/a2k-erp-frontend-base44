import { coGstRate } from "../co-gst";
import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  useCreateOrderItemMutation,
  useDeleteSalesOrderDetailMutation,
  useLazyGetSavedSalesOrderQuery,
  useUpdateSalesOrderDetailMutation,
} from "../customer-sales-add-api";
import { coSaveFailure, detailBody } from "../co-save-coordinator";
import { backendFieldErrors } from "../co-validation";
import {
  getOrderLineErrors,
  orderLineFieldLabels,
  unsupportedOrderLineValues,
} from "../order-line-draft";
import { refreshSavedOrderLine } from "../saved-order-line";
import type { OrderLineDraft, SalesOrderLine } from "../types/customer-sales-add.types";
import type { SavedSalesOrder } from "../types/saved-sales-order.types";
import { overlayOrderLine, type OrderLineChanges } from "../order-calculation-lines";

export function inlineLineError(error: unknown): string {
  if (!error || typeof error !== "object")
    return "Unable to save the line. Your entries are retained.";
  const value = error as {
    data?: unknown;
    errors?: Record<string, unknown>;
    message?: string;
    title?: string;
    error?: string;
  };
  if (value.data) return inlineLineError(value.data);
  const fields = Object.entries(value.errors ?? {}).flatMap(([key, messages]) =>
    (Array.isArray(messages) ? messages : [messages]).map(
      (message) => `${key}: ${String(message)}`,
    ),
  );
  return (
    [value.message || value.title || value.error, ...fields].filter(Boolean).join(" ") ||
    "The line request failed. Your entries are retained."
  );
}

type Options = {
  company: string;
  transactionType: string;
  transactionNumber?: number;
  orderSaving: boolean;
  date: string;
  draft: OrderLineDraft | null;
  setDraft: Dispatch<SetStateAction<OrderLineDraft | null>>;
  setLines: Dispatch<SetStateAction<SalesOrderLine[]>>;
  acceptLine: (
    id: number,
    line: SalesOrderLine | null,
    totals?: { billAmount: number | null; gstAmount?: number | null },
  ) => void;
  serialNumber: (id: number) => number | undefined;
  gstRates?: Record<string, number>;
  preflight?: () => Promise<Record<string, string>>;
  acceptSavedOrder?: (order: SavedSalesOrder) => void;
  notify?: (type: "success" | "warning" | "info", content: string) => void;
};
export function useInlineOrderLine(options: Options) {
  const { draft, setDraft, setLines } = options;
  const [update] = useUpdateSalesOrderDetailMutation();
  const [create] = useCreateOrderItemMutation();
  const [remove] = useDeleteSalesOrderDetailMutation();
  const [getOrder] = useLazyGetSavedSalesOrderQuery();
  const active = useRef(false);
  const uncertainCreates = useRef(new Set<number>());
  const [busy, setBusy] = useState(false);
  const [operation, setOperation] = useState<"saving" | "deleting" | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const original = useRef<OrderLineDraft | null>(null);
  const [switchTarget, setSwitchTarget] = useState<SalesOrderLine | null>(null);
  const [error, setError] = useState("");
  const [deletingLineId, setDeletingLineId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SalesOrderLine | null>(null);
  // Once a write succeeds, a failed refresh may only repeat the read.
  const [refreshTarget, setRefreshTarget] = useState<{
    id: number;
    serial: number;
    deleted: boolean;
    local: SalesOrderLine;
  } | null>(null);
  const locked = () => active.current || options.orderSaving || !!refreshTarget;
  const identity = (serial: number) => {
    if (!options.company || !options.transactionNumber || !Number.isInteger(serial) || serial <= 0)
      throw new Error("Reload the order before saving this item.");
    return {
      company: options.company,
      transactionType: options.transactionType,
      transactionNumber: options.transactionNumber,
      serialNumber: serial,
    };
  };
  const refresh = async (target: NonNullable<typeof refreshTarget>) => {
    const id = identity(target.serial);
    const response = await getOrder(
      { ...id, transactionNumber: String(id.transactionNumber) },
      false,
    ).unwrap();
    const order = response.data;
    if (
      !response.success ||
      order?.header.company !== id.company ||
      order.header.transactionType !== id.transactionType ||
      order.header.transactionNumber !== id.transactionNumber ||
      !Array.isArray(order.lines)
    )
      throw new Error("Unable to refresh the saved order. Retry refresh.");
    const stored = order.lines.find((line) => line.serialNumber === target.serial);
    if (target.deleted ? !!stored : !stored)
      throw new Error("The refreshed order does not yet reflect the line change. Retry refresh.");
    const line = stored ? refreshSavedOrderLine(stored, target.local) : null;
    options.acceptSavedOrder?.(order);
    options.acceptLine(target.id, line, order.header);
    // Merge only the committed line; header fields and every other local draft survive.
    setLines((previous) =>
      line
        ? previous.map((item) => (item.id === target.id ? line : item))
        : previous.filter((item) => item.id !== target.id),
    );
    setRefreshTarget(null);
    if (target.deleted) setDeletingLineId(null);
  };
  const run = async (deleted: boolean) => {
    const line = deleted ? deleteTarget : draft;
    if (!line || locked()) return;
    setError("");
    if (line.serverIdentityMissing) {
      setError("This saved item's identifier is unavailable. Reload the order before changing it.");
      return;
    }
    let serial = options.serialNumber(line.id) ?? line.serverSerialNumber;
    if (!deleted && serial == null && uncertainCreates.current.has(line.id)) {
      setError(
        "The previous save could not be confirmed. Check the saved order before retrying this item to avoid adding it twice.",
      );
      return;
    }
    if (!deleted) {
      const edited = line as OrderLineDraft;
      const errors = getOrderLineErrors(edited);
      if (
        coGstRate(options.gstRates, edited.details.gstType) === undefined &&
        (edited.serverSerialNumber == null || edited.gstRate == null)
      )
        errors.gstType = `Item ${edited.product}: select an active sales GST type in this editor.`;
      if (edited.details.deliveryDate && edited.details.deliveryDate < options.date)
        errors.deliveryDate = "Delivery date cannot precede the transaction date.";
      if (serial != null && edited.quotationReferencesKnown !== true)
        errors.references =
          "Quotation references are unavailable. Reload this line before saving changes.";
      const unsupported = serial == null ? unsupportedOrderLineValues(edited) : [];
      if (unsupported.length)
        errors.item = "These item values cannot currently be saved: " + unsupported.join(", ");
      setFieldErrors(errors);
      if (Object.keys(errors).length) {
        setError(
          Object.entries(errors)
            .map(([key, message]) => `${orderLineFieldLabels[key] ?? key}: ${message}`)
            .join(" "),
        );
        return false;
      }
    }
    if (serial == null) {
      setLines((previous) =>
        deleted
          ? previous.filter((item) => item.id !== line.id)
          : previous.map((item) => (item.id === line.id ? structuredClone(line) : item)),
      );
      setDraft(null);
      setDeleteTarget(null);
      if (!deleted) options.notify?.("info", "Item added to draft");
      return true; // The main order save retains the existing create flow.
    }
    active.current = true;
    setBusy(true);
    setOperation(deleted ? "deleting" : "saving");
    if (deleted) {
      setDeletingLineId(line.id);
      setDeleteTarget(null);
    }
    let creating = false;
    let committed = line;
    try {
      if (options.preflight) {
        const errors = await options.preflight();
        if (Object.keys(errors).length) {
          setError(Object.values(errors).join(" "));
          return false;
        }
      }
      if (serial == null) {
        if (!options.company || !options.transactionNumber)
          throw new Error("Select an order before saving this item.");
        creating = true;
        const response = await create({
          company: options.company,
          transactionType: options.transactionType,
          transactionNumber: options.transactionNumber,
          body: detailBody(line as OrderLineDraft),
        }).unwrap();
        const receipt = response.data;
        if (
          !receipt ||
          receipt.company !== options.company ||
          receipt.transactionType !== options.transactionType ||
          receipt.transactionNumber !== options.transactionNumber ||
          receipt.product !== line.product ||
          !Number.isInteger(receipt.serialNumber) ||
          receipt.serialNumber <= 0 ||
          !Number.isInteger(receipt.detailSerialNumber) ||
          receipt.detailSerialNumber <= 0
        )
          throw new Error(
            "The item save could not be confirmed. Check the saved order before retrying.",
          );
        serial = receipt.serialNumber;
        committed = {
          ...line,
          serverSerialNumber: serial,
          serverDetailSerialNumber: receipt.detailSerialNumber,
          quotationReferencesKnown: true,
        };
        options.acceptLine(line.id, committed);
        setLines((previous) => previous.map((item) => (item.id === line.id ? committed : item)));
        creating = false;
      } else {
        const id = identity(serial);
        if (deleted) await remove(id).unwrap();
        else await update({ ...id, body: detailBody(line as OrderLineDraft) }).unwrap();
      }
      const target = { id: line.id, serial, deleted, local: committed };
      setRefreshTarget(target);
      setDeleteTarget(null);
      try {
        await refresh(target);
        setDraft(null);
        options.notify?.(
          "success",
          deleted
            ? "Sales order item deleted successfully."
            : "Sales order item saved successfully.",
        );
      } catch (error) {
        const warning = "The item change was saved, but refresh failed. " + inlineLineError(error);
        setError(warning);
        options.notify?.("warning", warning);
        return false;
      }
      return true;
    } catch (error) {
      if (deleted) setDeletingLineId(null);
      if (creating && coSaveFailure(error).uncertain) uncertainCreates.current.add(line.id);
      if (!deleted)
        setFieldErrors(
          Object.fromEntries(
            Object.entries(backendFieldErrors(error, line.id)).map(([key, message]) => [
              key.replace(`line:${line.id}.`, ""),
              message,
            ]),
          ),
        );
      setError(inlineLineError(error));
    } finally {
      active.current = false;
      setBusy(false);
      setOperation(null);
    }
  };
  const open = (line: SalesOrderLine) => {
    if (!line.details) {
      setError("This item's details are unavailable. Reload the order.");
      return;
    }
    const serial = options.serialNumber(line.id) ?? line.serverSerialNumber;
    const next = structuredClone({
      ...line,
      serverSerialNumber: serial,
      referenceLocked:
        line.referenceLocked ??
        (serial != null && !!(line.details.quotationNumber || line.details.quotationLineNumber)),
      quotationReferencesKnown: line.quotationReferencesKnown ?? true,
    } as OrderLineDraft);
    original.current = structuredClone(next);
    setError("");
    setFieldErrors({});
    setDraft(next);
  };
  const cancel = () => {
    if (locked()) return;
    setDraft(null);
    setError("");
    setFieldErrors({});
  };
  return {
    draft,
    busy,
    operation,
    fieldErrors,
    error,
    deleteTarget,
    pendingDeleteLineId: deleteTarget?.id ?? deletingLineId,
    switchTarget,
    refreshPending: !!refreshTarget,
    start: (line: SalesOrderLine) => {
      if (locked() || draft?.id === line.id) return;
      if (draft && JSON.stringify(draft) !== JSON.stringify(original.current)) {
        setSwitchTarget(line);
        return;
      }
      cancel();
      open(line);
    },
    cancelSwitch: () => setSwitchTarget(null),
    discardAndSwitch: () => {
      if (!locked() && switchTarget) {
        cancel();
        open(switchTarget);
        setSwitchTarget(null);
      }
    },
    saveAndSwitch: async () => {
      if (!switchTarget || locked()) return;
      const next = switchTarget;
      if (await run(false)) {
        open(next);
        setSwitchTarget(null);
      }
    },
    change: (changes: OrderLineChanges) => {
      if (locked() || !draft) return;
      const line = overlayOrderLine(draft, changes) as OrderLineDraft;
      if (line.details.gstType !== draft.details.gstType)
        line.gstRate = coGstRate(options.gstRates, line.details.gstType);
      setDraft(line);
    },
    cancel,
    requestDelete: (line: SalesOrderLine) => {
      if (!locked() && (!draft || draft.id === line.id)) {
        setError("");
        if (
          !line.serverIdentityMissing &&
          (options.serialNumber(line.id) ?? line.serverSerialNumber) == null
        ) {
          setLines((previous) => previous.filter((item) => item.id !== line.id));
          if (draft?.id === line.id) setDraft(null);
        } else setDeleteTarget(line);
      }
    },
    cancelDelete: () => {
      if (!active.current) setDeleteTarget(null);
    },
    save: () => run(false),
    confirmDelete: () => run(true),
    retryRefresh: async () => {
      if (!refreshTarget || active.current || options.orderSaving) return;
      active.current = true;
      setBusy(true);
      setError("");
      try {
        await refresh(refreshTarget);
        setDraft(null);
        options.notify?.(
          "success",
          refreshTarget.deleted
            ? "Sales order item deleted successfully."
            : "Sales order item saved successfully.",
        );
      } catch (error) {
        setError(inlineLineError(error));
        options.notify?.(
          "warning",
          "The item change was saved, but refresh is still pending. " + inlineLineError(error),
        );
      } finally {
        active.current = false;
        setBusy(false);
      }
    },
    isBusy: () => active.current,
  };
}
