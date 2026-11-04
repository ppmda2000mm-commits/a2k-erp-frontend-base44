import { useLayoutEffect, useRef, useState } from "react";
import {
  useCreateOrderItemMutation,
  useSaveCoHeaderMutation,
  useUpdateSalesOrderDetailMutation,
  useLazyGetSavedSalesOrderQuery,
  useSaveSalesOrderShippingMutation,
} from "../customer-sales-add-api";
import type { ShippingBody } from "../co-shipping";
import {
  CoSaveCoordinator,
  coSaveFailure,
  headerBody,
  preserveUntouchedHeaderNulls,
  type CoSnapshot,
  type HeaderReceipt,
  type CoSaveAdapters,
} from "../co-save-coordinator";
import type { SavedSalesOrder } from "../types/saved-sales-order.types";
import { validateCoHeader } from "../co-validation";
import { refreshSavedOrderLine, savedOrderLine } from "../saved-order-line";
import type { SalesOrderLine } from "../types/customer-sales-add.types";

export function useCoSave(
  snapshot: CoSnapshot,
  savedOrder?: SavedSalesOrder,
  preflight?: CoSaveAdapters["preflight"],
  onLinesSaved?: (lines: SalesOrderLine[]) => void,
  onShippingSaved?: (body: ShippingBody) => void,
) {
  const [, render] = useState(0);
  const [saveHeader] = useSaveCoHeaderMutation();
  const [saveDetail] = useCreateOrderItemMutation();
  const [updateDetail] = useUpdateSalesOrderDetailMutation();
  const [getOrder] = useLazyGetSavedSalesOrderQuery();
  const [saveShipping] = useSaveSalesOrderShippingMutation();
  const [saving, setSaving] = useState(false);
  const [refreshPending, setRefreshPending] = useState(false);
  const inFlight = useRef<Promise<boolean> | null>(null);
  const partialSave = useRef(false);
  const pendingRefresh = useRef(new Map<number, SalesOrderLine>());
  const latest = useRef(snapshot);
  const initialBody = useRef(headerBody(snapshot.header));
  const [failedSnapshot, setFailedSnapshot] = useState<CoSnapshot | null>(null);
  useLayoutEffect(() => {
    latest.current = snapshot;
  }, [snapshot]);
  const [coordinator] = useState(() => {
    const h = savedOrder?.header;
    const identity: HeaderReceipt | null = h
      ? {
          company: h.company,
          transactionType: h.transactionType,
          transactionNumber: h.transactionNumber,
          documentNumber: h.documentNumber,
        }
      : null;
    // The current GET omits four fields overwritten by PUT. Fail safely instead
    // of sending empty defaults over server values we have never read.
    const missingFields = h
      ? ["indicativeWH", "leadTime", "contact", "transactionNarration", "gstAmount"].filter(
          (key) => !Object.hasOwn(h, key) || h[key as keyof typeof h] === undefined,
        )
      : [];
    if (missingFields.length)
      console.warn("[CO header] update fields unavailable", { fields: missingFields });
    return new CoSaveCoordinator(
      snapshot,
      identity,
      !savedOrder || missingFields.length === 0,
      h && h.billAmount != null && h.gstAmount != null
        ? { billAmount: h.billAmount, gstAmount: h.gstAmount }
        : undefined,
    );
  });
  const progress = () => render((value) => value + 1);
  const refreshSavedDetails = async () => {
    if (!pendingRefresh.current.size || !coordinator.identity) return [];
    const id = coordinator.identity;
    const response = await getOrder(
      {
        company: id.company,
        transactionType: id.transactionType,
        transactionNumber: String(id.transactionNumber),
      },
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
      throw new Error("Unable to refresh the saved order. Retry Save to refresh it.");
    const refreshed = [...pendingRefresh.current.values()].map((local) => {
      const stored = order.lines.find((line) => line.serialNumber === local.serverSerialNumber);
      if (!stored) throw new Error("A saved line is not available yet. Retry Save to refresh it.");
      return refreshSavedOrderLine(stored, local);
    });
    for (const line of refreshed) coordinator.acceptInlineLine(line.id, line, order.header);
    onLinesSaved?.(refreshed);
    pendingRefresh.current.clear();
    setRefreshPending(false);
    return refreshed;
  };
  const runSave = async (explicit: boolean) => {
    let refreshed: SalesOrderLine[] = [];
    // A failed read must never replay a detail POST that already returned a receipt.
    try {
      refreshed = await refreshSavedDetails();
    } catch (error) {
      coordinator.blockRefresh(
        "Saved lines could not be refreshed. " + coSaveFailure(error).message,
      );
      progress();
      return false;
    }
    const toSave = {
      ...latest.current,
      lines: latest.current.lines.map(
        (line) => refreshed.find((saved) => saved.id === line.id) ?? line,
      ),
    };
    const result = await coordinator.save(
      toSave,
      {
        preflight,
        createHeader: async (header, body) => {
          const result = await saveHeader({
            company: header.company,
            transactionType: header.type,
            body,
          }).unwrap();
          return result.data!;
        },
        updateHeader: async (header, number, body) => {
          const preserved = savedOrder
            ? preserveUntouchedHeaderNulls(body, initialBody.current, savedOrder.header)
            : body;
          const result = await saveHeader({
            company: header.company,
            transactionType: header.type,
            transactionNumber: number,
            body: preserved,
          }).unwrap();
          return result.data!;
        },
        createDetail: async (header, number, body) => {
          const result = await saveDetail({
            company: header.company,
            transactionType: header.type,
            transactionNumber: number,
            body,
          }).unwrap();
          return result.data!;
        },
        updateDetail: async (header, number, serial, body) => {
          await updateDetail({
            company: header.company,
            transactionType: header.type,
            transactionNumber: number,
            serialNumber: serial,
            body,
          }).unwrap();
        },
        detailSaved: (line) => {
          onLinesSaved?.([line]);
          if (savedOrder) {
            pendingRefresh.current.set(line.id, line);
            setRefreshPending(true);
          }
        },
        saveShipping: async (identity, body) => {
          const result = await saveShipping({
            company: identity.company,
            transactionType: identity.transactionType,
            transactionNumber: identity.transactionNumber,
            body,
          }).unwrap();
          const receipt = result.data;
          if (
            !result.success ||
            !receipt ||
            receipt.company !== identity.company ||
            receipt.transactionType !== identity.transactionType ||
            receipt.transactionNumber !== identity.transactionNumber ||
            receipt.exists !== true
          )
            throw new Error(
              "The shipping save could not be confirmed. Your entries are retained. Retry Save.",
            );
        },
        shippingSaved: onShippingSaved,
        progress,
      },
      explicit,
    );
    try {
      refreshed = [...refreshed, ...(await refreshSavedDetails())];
    } catch (error) {
      coordinator.blockRefresh(
        "The line was saved, but could not be refreshed. " + coSaveFailure(error).message,
      );
      progress();
      return false;
    }
    if (!result) setFailedSnapshot(structuredClone(latest.current));
    const current = {
      ...latest.current,
      lines: latest.current.lines.map(
        (line) => refreshed.find((saved) => saved.id === line.id) ?? line,
      ),
    };
    if (result && coordinator.dirty(current)) {
      coordinator.blockChangedTransition();
      progress();
      return false;
    }
    return result;
  };
  const saveOrder = (explicit = false) => {
    if (inFlight.current) return inFlight.current;
    setSaving(true);
    const before = coordinator.committedWriteCount;
    inFlight.current = runSave(explicit)
      .then((result) => {
        partialSave.current =
          !result &&
          (partialSave.current ||
            coordinator.committedWriteCount > before ||
            pendingRefresh.current.size > 0);
        return result;
      })
      .finally(() => {
        inFlight.current = null;
        setSaving(false);
      });
    return inFlight.current;
  };
  const persistSavedTotals = async (order: SavedSalesOrder) => {
    const id = coordinator.identity;
    if (
      !id ||
      id.company !== order.header.company ||
      id.transactionType !== order.header.transactionType ||
      id.transactionNumber !== order.header.transactionNumber
    )
      throw new Error("Unable to confirm the order for updating stored totals.");
    if (coordinator.busy) throw new Error("An order save is already processing.");
    if (!coordinator.canUpdateHeaderTotals)
      return {
        warning:
          "The item was saved, but stored order totals could not be updated because original header values are unavailable. Ask your administrator to enable totals updates.",
      };
    if (!preflight)
      return {
        warning:
          "The item was saved, but calculation settings are unavailable for updating stored totals. Retry settings.",
      };
    // Calculate the database totals from saved rows and the SAVED header, never
    // from another local row draft or unsaved header controls.
    const snapshot: CoSnapshot = {
      header: coordinator.savedHeader,
      lines: order.lines.map((line) => savedOrderLine(line, line.serialNumber)),
      modalDraft: null,
      unsupportedTabs: [],
    };
    const headerErrors = validateCoHeader(snapshot.header);
    if (Object.keys(headerErrors).length)
      return {
        warning:
          "The item was saved, but the saved header needs correction before stored totals can be updated. " +
          Object.values(headerErrors).join(" "),
      };
    const checked = await preflight(snapshot);
    if (
      Object.keys(checked.errors).length ||
      !checked.totals ||
      !Object.values(checked.totals).every(Number.isFinite)
    ) {
      return {
        warning:
          "The item was saved, but stored totals could not be updated. " +
          (Object.values(checked.errors).join(" ") ||
            "Required calculation inputs are unavailable. Retry settings or contact your administrator."),
      };
    }
    const totals = { billAmount: checked.totals.billAmount, gstAmount: checked.totals.gstAmount };
    const body = { ...headerBody(snapshot.header), documentNumber: id.documentNumber, ...totals };
    const preserved = savedOrder
      ? preserveUntouchedHeaderNulls(body, initialBody.current, savedOrder.header)
      : body;
    const response = await saveHeader({
      company: id.company,
      transactionType: id.transactionType,
      transactionNumber: id.transactionNumber,
      body: preserved,
    }).unwrap();
    const receipt = response.data;
    if (
      !receipt ||
      receipt.company !== id.company ||
      receipt.transactionType !== id.transactionType ||
      receipt.transactionNumber !== id.transactionNumber
    ) {
      throw new Error("The stored totals update could not be confirmed. Retry refresh.");
    }
    coordinator.acceptPersistedTotals(totals);
    progress();
    return { totals };
  };
  const visibleErrors = { ...coordinator.errors };
  if (failedSnapshot) {
    const previous = failedSnapshot.header,
      current = snapshot.header;
    const before = validateCoHeader(previous),
      after = validateCoHeader(current);
    for (const key of Object.keys(visibleErrors)) {
      const value = (h: CoSnapshot["header"]) =>
        key === "customer"
          ? h.customer
          : key === "type"
            ? h.type
            : key === "salesPerson"
              ? h.salesPerson
              : h.fields[key as keyof typeof h.fields];
      if (before[key] === coordinator.errors[key] || value(previous) !== value(current)) {
        if (after[key]) visibleErrors[key] = after[key];
        else delete visibleErrors[key];
      }
    }
  }
  return {
    currentErrors: () => coordinator.errors,
    lastSaveWasPartial: () => partialSave.current,
    saveOrder,
    persistSavedTotals,
    saving: saving || coordinator.busy,
    saveErrors: visibleErrors,
    saveErrorRevision: coordinator.errors,
    hasUnsavedChanges: coordinator.dirty(snapshot) || refreshPending,
    transactionNumber: coordinator.identity?.transactionNumber,
    assignedDocumentNumber: coordinator.identity?.documentNumber,
    savedIdentity: coordinator.identity ? { ...coordinator.identity } : null,
    lineIsPending: (id: number) => {
      const line = snapshot.lines.find((l) => l.id === id);
      return !!line && coordinator.pendingLine(line);
    },
    lineSerialNumber: (id: number) =>
      coordinator.receiptLines.find((line) => line.id === id)?.serverSerialNumber,
    discardPending: () => coordinator.discardSnapshot(),
    acceptInlineLine: (
      id: number,
      line: CoSnapshot["lines"][number] | null,
      totals?: { billAmount: number | null; gstAmount?: number | null },
    ) => {
      coordinator.acceptInlineLine(id, line, totals);
      progress();
    },
  };
}
