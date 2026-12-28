import { useEffect, useRef, useState } from "react";
import { useAppMessage } from "@/app/use-app-message";
import {
  useLazyGetSavedSalesOrderQuery,
  useLoadSalesOrderQuotationMutation,
  useLazyGetSalesOrderQuotationOptionsQuery,
  type QuotationOption,
} from "../customer-sales-add-api";
import { requestCoHostContext } from "../co-host-context";
import { coSaveFailure, type HeaderReceipt } from "../co-save-coordinator";
import type { SavedSalesOrder } from "../types/saved-sales-order.types";

type Options = {
  company: string;
  type: string;
  date: string;
  permitted: boolean;
  busy: boolean;
  hasPendingLines: () => boolean;
  currentIdentity: () => HeaderReceipt | null;
  saveOrder: () => Promise<boolean>;
  apply: (order: SavedSalesOrder) => void;
};

export function useCoLoadQuotation(options: Options) {
  const message = useAppMessage();
  const [submit] = useLoadSalesOrderQuotationMutation();
  const [getOrder] = useLazyGetSavedSalesOrderQuery();
  const [getOptions] = useLazyGetSalesOrderQuotationOptionsQuery();
  const [open, setOpen] = useState(false);
  const [number, setNumber] = useState<number>();
  const selected = useRef<QuotationOption | undefined>(undefined);
  const [search, setSearch] = useState("");
  const [choices, setChoices] = useState<QuotationOption[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [lookupRevision, setLookupRevision] = useState(0);
  const lookupSequence = useRef(0);
  const firstLookup = useRef(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const lock = useRef(false);
  // Once a write succeeds, retry only its GET if the refresh fails.
  const pendingRefresh = useRef<{
    id: HeaderReceipt;
    content: string;
    alreadyLoaded: boolean;
  } | null>(null);
  const [refreshPending, setRefreshPending] = useState(false);
  const latest = useRef(options);
  latest.current = options;
  const identity = options.currentIdentity();
  const lookupAvailable =
    !!identity &&
    identity.company === options.company &&
    identity.transactionType === "CO" &&
    options.type === "CO" &&
    options.permitted &&
    Number.isSafeInteger(identity.transactionNumber) &&
    identity.transactionNumber > 0;
  useEffect(() => {
    const sequence = ++lookupSequence.current;
    setChoices([]);
    setLookupError("");
    if (!open || !lookupAvailable || !identity) {
      setLookupLoading(false);
      return;
    }
    setLookupLoading(true);
    let active = true;
    const delay = firstLookup.current ? 0 : 250;
    firstLookup.current = false;
    const timer = window.setTimeout(
      () => {
        void getOptions(
          {
            company: identity.company,
            transactionNumber: identity.transactionNumber,
            keyword: search.trim(),
          },
          false,
        )
          .unwrap()
          .then((response) => {
            if (!active || sequence !== lookupSequence.current) return;
            if (!response.success || !Array.isArray(response.data))
              throw new Error(response.message || "Unable to load quotations.");
            setChoices(
              response.data.filter(
                (item) =>
                  item.quotationType === "CQ" &&
                  Number.isSafeInteger(item.value) &&
                  item.value > 0 &&
                  item.value === item.transactionNumber,
              ),
            );
          })
          .catch((failure) => {
            if (!active || sequence !== lookupSequence.current) return;
            const content = coSaveFailure(failure).message;
            setLookupError(content);
            void message.error({ key: "co-quotation-options", content, duration: 6 });
          })
          .finally(() => {
            if (active && sequence === lookupSequence.current) setLookupLoading(false);
          });
      },
      delay,
    );
    return () => {
      active = false;
      lookupSequence.current++;
      window.clearTimeout(timer);
    };
  }, [
    open,
    lookupAvailable,
    identity?.company,
    identity?.transactionNumber,
    search,
    lookupRevision,
    getOptions,
    message,
  ]);
  const load = async () => {
    if (lock.current || latest.current.busy) return;
    lock.current = true;
    setLoading(true);
    setError("");
    try {
      const initial = latest.current;
      if (!initial.permitted || !initial.company || initial.type !== "CO")
        throw new Error("Load Quotation requires permission for the active company's CO order.");
      if (initial.hasPendingLines())
        throw new Error("Save or cancel all unsaved line edits before loading a quotation.");
      if (!pendingRefresh.current) {
        const quotationNumber = number;
        if (
          !quotationNumber ||
          lookupLoading ||
          lookupError ||
          selected.current?.value !== quotationNumber
        )
          throw new Error("Select a CQ quotation before loading.");
        let id = initial.currentIdentity();
        if (!id) throw new Error("Save the CO before selecting a quotation.");
        if (!(await initial.saveOrder()))
          throw new Error(
            "The CO header save was not confirmed. Resolve the save errors before importing.",
          );
        id = latest.current.currentIdentity();
        if (
          !id ||
          id.company !== initial.company ||
          id.transactionType !== "CO" ||
          !Number.isSafeInteger(id.transactionNumber) ||
          id.transactionNumber <= 0
        )
          throw new Error("A saved CO in the active company is required.");
        const context = await requestCoHostContext(id.company, "CO", latest.current.date);
        if (!context.permissions.view || !context.permissions.edit)
          throw new Error("You do not have permission to update this CO.");
        if (
          latest.current.company !== id.company ||
          latest.current.type !== "CO" ||
          latest.current.hasPendingLines()
        )
          throw new Error("The order changed. Resolve pending edits before importing.");
        const response = await submit({
          company: id.company,
          transactionNumber: id.transactionNumber,
          quotationNumber,
        }).unwrap();
        const data = response.data;
        // A successful write is never repeated because a subsequent read failed.
        pendingRefresh.current = {
          id,
          content: response.message || "Quotation loaded successfully.",
          alreadyLoaded: data?.alreadyLoaded === true,
        };
        setRefreshPending(true);
        if (
          !response.success ||
          !data ||
          data.company !== id.company ||
          data.transactionType !== "CO" ||
          data.transactionNumber !== id.transactionNumber ||
          data.quotationType !== "CQ" ||
          data.quotationNumber !== quotationNumber
        )
          throw new Error(
            "The import response could not be confirmed. Refresh the saved order before continuing.",
          );
      }
      const pending = pendingRefresh.current;
      const response = await getOrder(
        {
          company: pending.id.company,
          transactionType: "CO",
          transactionNumber: String(pending.id.transactionNumber),
        },
        false,
      ).unwrap();
      const order = response.data;
      if (
        !response.success ||
        !order ||
        order.header.company !== pending.id.company ||
        order.header.transactionType !== "CO" ||
        order.header.transactionNumber !== pending.id.transactionNumber ||
        !Array.isArray(order.lines) ||
        order.lines.some(
          (line) => !Number.isSafeInteger(line.serialNumber) || line.serialNumber <= 0,
        )
      )
        throw new Error("Unable to refresh the saved CO. Retry Refresh order.");
      if (latest.current.company !== pending.id.company || latest.current.hasPendingLines())
        throw new Error("Resolve pending line edits before refreshing the imported order.");
      latest.current.apply(order);
      // Refresh available quotations after the write without ever repeating it.
      try {
        const refreshed = await getOptions(
          {
            company: pending.id.company,
            transactionNumber: pending.id.transactionNumber,
            keyword: search.trim(),
          },
          false,
        ).unwrap();
        if (!refreshed.success)
          throw new Error(refreshed.message || "Unable to refresh quotations.");
        setChoices(refreshed.data ?? []);
      } catch (failure) {
        void message.error({
          key: "co-quotation-options",
          content: coSaveFailure(failure).message,
          duration: 6,
        });
      }
      void message[pending.alreadyLoaded ? "info" : "success"]({
        key: "co-load-quotation",
        content: pending.content,
        duration: 5,
      });
      pendingRefresh.current = null;
      setRefreshPending(false);
      setNumber(undefined);
    } catch (failure) {
      const content = coSaveFailure(failure).message;
      setError(content);
      void message.error({ key: "co-load-quotation", content, duration: 6 });
    } finally {
      lock.current = false;
      setLoading(false);
    }
  };
  return {
    open,
    number,
    select: (value: string) => {
      selected.current = choices.find((item) => String(item.value) === value);
      setNumber(selected.current?.value);
    },
    choices,
    lookupLoading,
    lookupError: !lookupAvailable
      ? "Save the CO in the active company before selecting a quotation."
      : lookupError,
    search: (value: string) => {
      if (value === search) return;
      lookupSequence.current++;
      setChoices([]);
      setLookupLoading(true);
      setSearch(value);
    },
    retryLookup: () => setLookupRevision((value) => value + 1),
    error,
    loading,
    refreshPending,
    load,
    isBusy: () => lock.current || pendingRefresh.current != null,
    show: () => {
      setError("");
      setNumber(undefined);
      selected.current = undefined;
      firstLookup.current = true;
      setSearch("");
      setLookupRevision((value) => value + 1);
      setOpen(true);
    },
    close: () => {
      if (!lock.current) {
        lookupSequence.current++;
        setOpen(false);
      }
    },
  };
}
