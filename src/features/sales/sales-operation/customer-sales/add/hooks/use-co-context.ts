import { useEffect, useState } from "react";
import { requestCoHostContext, type CoHostContext } from "../co-host-context";

export function useCoContext(company: string, type: string, date: string) {
  const [context, setContext] = useState<CoHostContext>();
  const [attempt, setAttempt] = useState(0);
  const [completed, setCompleted] = useState<{
    key: string;
    status: "unavailable" | "ready";
    error?: string;
  }>();
  const key = JSON.stringify([company, type, date, attempt]);
  const eligible = !!company && ["CO", "CW"].includes(type) && !!date;
  useEffect(() => {
    let active = true;
    if (eligible) {
      void requestCoHostContext(company, type, date)
        .then((c) => {
          if (active) {
            setContext(c);
            setCompleted({ key, status: "ready" });
          }
        })
        .catch((error: unknown) => {
          if (active) {
            setContext(undefined);
            setCompleted({
              key,
              status: "unavailable",
              error:
                error instanceof Error
                  ? error.message
                  : "Calculation settings could not be loaded. Reload the ERP session and retry settings.",
            });
          }
          console.warn("[CO context] ERP_VALIDATION_CONTEXT_UNAVAILABLE");
        });
    }
    return () => {
      active = false;
    };
  }, [company, type, date, key, eligible]);
  return {
    context:
      context?.company === company &&
      context.transactionType === type &&
      context.transactionDate === date
        ? context
        : undefined,
    status: !eligible ? "unavailable" : completed?.key === key ? completed.status : "loading",
    error: !eligible
      ? "Select a company, transaction type and valid transaction date to load calculation settings."
      : completed?.key === key
        ? (completed.error ?? "")
        : "",
    retry: () => setAttempt((a) => a + 1),
    acceptContext: (c: CoHostContext) => {
      setContext(c);
      setCompleted({ key, status: "ready" });
    },
  };
}
