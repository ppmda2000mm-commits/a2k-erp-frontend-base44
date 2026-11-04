import { useEffect, useLayoutEffect, useRef } from "react";
import { useBlocker, useLocation, useNavigate } from "react-router-dom";

type SaveState = {
  hasUnsavedChanges: boolean;
  saving: boolean;
  saveOrder: (explicit?: boolean) => Promise<boolean>;
  discardPending: () => void;
};
export function useCoNavigation(state: SaveState) {
  const latest = useRef(state);
  useLayoutEffect(() => {
    latest.current = state;
  }, [state]);
  const bypass = useRef(false);
  const processing = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();
  const listingState = location.state?.salesOrderListing
    ? { salesOrderListing: location.state.salesOrderListing }
    : undefined;
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !bypass.current &&
      (latest.current.hasUnsavedChanges || latest.current.saving) &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search ||
        currentLocation.hash !== nextLocation.hash ||
        currentLocation.key !== nextLocation.key),
  );
  useEffect(() => {
    if (blocker.state !== "blocked" || processing.current) return;
    processing.current = true;
    void latest.current
      .saveOrder()
      .then((ok) => {
        if (ok) blocker.proceed();
        else blocker.reset();
      })
      .catch(() => blocker.reset())
      .finally(() => {
        processing.current = false;
      });
  }, [blocker]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (latest.current.hasUnsavedChanges || latest.current.saving) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  useEffect(() => {
    if (window.parent === window) return;
    let origin: string;
    try {
      origin = new URL(import.meta.env.VITE_MVC_ORIGIN || document.referrer).origin;
    } catch {
      return;
    }
    const publish = () =>
      window.parent.postMessage(
        {
          type: "A2000_CO_SAVE_STATE",
          dirty: latest.current.hasUnsavedChanges,
          saving: latest.current.saving,
        },
        origin,
      );
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_CO_NAVIGATION_REQUEST" ||
        typeof event.data.requestId !== "string" ||
        !event.data.requestId ||
        event.data.requestId.length > 100
      )
        return;
      const requestId = event.data.requestId;
      void latest.current
        .saveOrder()
        .then((allowed) => {
          window.parent.postMessage(
            { type: "A2000_CO_NAVIGATION_RESULT", requestId, allowed },
            origin,
          );
        })
        .catch(() =>
          window.parent.postMessage(
            { type: "A2000_CO_NAVIGATION_RESULT", requestId, allowed: false },
            origin,
          ),
        );
    };
    publish();
    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      window.parent.postMessage(
        { type: "A2000_CO_SAVE_STATE", dirty: false, saving: false },
        origin,
      );
    };
  }, []);
  useEffect(() => {
    if (window.parent === window) return;
    try {
      const origin = new URL(import.meta.env.VITE_MVC_ORIGIN || document.referrer).origin;
      window.parent.postMessage(
        { type: "A2000_CO_SAVE_STATE", dirty: state.hasUnsavedChanges, saving: state.saving },
        origin,
      );
    } catch {
      /* No trusted host origin; do not send draft state elsewhere. */
    }
  }, [state.hasUnsavedChanges, state.saving]);
  return {
    savedAndExit: () => {
      bypass.current = true;
      navigate("/sales/customer-sales-order-new", { state: listingState });
    },
    discardAndExit: () => {
      if (latest.current.saving || processing.current) return;
      latest.current.discardPending();
      bypass.current = true;
      if (listingState) navigate("/sales/customer-sales-order-new", { state: listingState });
      else navigate("/sales/customer-sales-order-new");
    },
  };
}
