import {
  useSaveSalesOrderAdditionalDetailMutation,
  type AdditionalBody,
} from "../customer-sales-additional-api";
import { useLayoutEffect, useRef, useState } from "react";
import { quotationContextSnapshot } from "../co-quotation-context";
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
import { refreshSavedOrderLine } from "../saved-order-line";
import { readCoSavedTotals, type CoSavedTotals } from "../co-saved-totals";
import type { SalesOrderLine } from "../types/customer-sales-add.types";

export function useCoSave(
  snapshot: CoSnapshot,
  savedOrder?: SavedSalesOrder,
  preflight?: CoSaveAdapters["preflight"],
  onLinesSaved?: (lines: SalesOrderLine[]) => void,
  onShippingSaved?: (body: ShippingBody) => void,
  onAdditionalSaved?: (body: AdditionalBody) => void,
) {
  const [, render] = useState(0);
  const [saveHeader] = useSaveCoHeaderMutation();
  const [saveDetail] = useCreateOrderItemMutation();
  const [updateDetail] = useUpdateSalesOrderDetailMutation();
  const [getOrder] = useLazyGetSavedSalesOrderQuery();
  const [saveAdditional] = useSaveSalesOrderAdditionalDetailMutation();
  const [saveShipping] = useSaveSalesOrderShippingMutation();
  const [saving, setSaving] = useState(false);
  const [refreshPending, setRefreshPending] = useState(false);
  const [savedTotals, setSavedTotals] = useState<CoSavedTotals | null>(() =>
    typeof savedOrder?.header.billAmount === "number" &&
    Number.isFinite(savedOrder.header.billAmount)
      ? readCoSavedTotals(savedOrder.header)
      : null,
  );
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
    // Guard unrelated full-header edits when GET omitted fields overwritten by
    // PUT. Line mutations and their totals refresh do not need this permission.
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
  const acceptSavedOrderTotals = (order: SavedSalesOrder) => {
    const id = coordinator.identity;
    if (
      !id ||
      id.company !== order.header.company ||
      id.transactionType !== order.header.transactionType ||
      id.transactionNumber !== order.header.transactionNumber
    )
      throw new Error("The refreshed totals do not belong to the saved order.");
    setSavedTotals(readCoSavedTotals(order.header));
  };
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
    acceptSavedOrderTotals(order);
    for (const line of refreshed) coordinator.acceptInlineLine(line.id, line, order.header);
    onLinesSaved?.(refreshed);
    pendingRefresh.current.clear();
    setRefreshPending(false);
    return refreshed;
  };
  const runSave = async (explicit: boolean, quotationContext = false) => {
    const project = (value: CoSnapshot) => quotationContext && coordinator.identity
      ? quotationContextSnapshot(value, coordinator.savedHeader) : value;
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
      ...project(latest.current),
      lines: latest.current.lines.map(
        (line) => refreshed.find((saved) => saved.id === line.id) ?? line,
      ),
    };
    const result = await coordinator.save(
      toSave,
      {
        serverRecalculatesTotals: true,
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
        saveAdditional: async (identity, body) => {
          await saveAdditional({ ...identity, body }).unwrap();
        },
        additionalSaved: onAdditionalSaved,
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
      ...project(latest.current),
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
  const saveOrder = (explicit = false, quotationContext = false) => {
    if (inFlight.current) return inFlight.current;
    setSaving(true);
    const before = coordinator.committedWriteCount;
    inFlight.current = runSave(explicit, quotationContext)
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
    ensureQuotationContext: () => saveOrder(false, true),
    currentIdentity: () => coordinator.identity ? { ...coordinator.identity } : null,
    hasPendingLines: () => latest.current.modalDraft != null ||
      latest.current.lines.some((line) => coordinator.pendingLine(line)) ||
      coordinator.receiptLines.some((saved) => !latest.current.lines.some((line) => line.id === saved.id)),
    acceptImportedOrder: (order: SavedSalesOrder, lines: SalesOrderLine[]) => {
      acceptSavedOrderTotals(order);
      for (const previous of coordinator.receiptLines) coordinator.acceptInlineLine(previous.id, null);
      for (const line of lines) coordinator.acceptInlineLine(line.id, line, order.header);
      progress();
    },
    currentErrors: () => coordinator.errors,
    lastSaveWasPartial: () => partialSave.current,
    saveOrder,
    acceptSavedOrderTotals,
    acceptDeliveryDate: (deliveryDate: string) => {
      coordinator.acceptDeliveryDate(deliveryDate);
      progress();
    },
    savedTotals,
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
