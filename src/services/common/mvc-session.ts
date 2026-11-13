import { sessionDiagnostic } from "./session-diagnostics";

export class MvcSessionExpiredError extends Error {
  constructor() {
    super("Your MVC session expired. Returning to sign in.");
    this.name = "MvcSessionExpiredError";
  }
}

const checkIntervalMs = 60_000;
let expired = false;
let checkedAt = 0;
let pending: Promise<void> | null = null;
let onExpired: (() => void) | undefined;

export function mvcParentOrigin(): string {
  const origin = import.meta.env.VITE_MVC_ORIGIN || window.location.origin;
  if (window.parent === window || new URL(origin).origin !== origin) {
    throw new Error("Open this page inside A2000 ERP.");
  }
  return origin;
}

export function assertMvcSessionActive(): void {
  if (expired) throw new MvcSessionExpiredError();
}

function confirmExpiry(origin: string): void {
  if (expired) return;
  expired = true;
  // The store callback clears credentials, aborts requests, and resets cached data first.
  onExpired?.();
  window.parent.postMessage({ type: "A2000_MVC_LOGOUT" }, origin);
}

export function checkMvcSession(force = false): Promise<void> {
  if (expired) return Promise.reject(new MvcSessionExpiredError());
  if (pending) return pending;
  if (!force && checkedAt && Date.now() - checkedAt < checkIntervalMs) return Promise.resolve();
  let origin: string;
  try {
    origin = mvcParentOrigin();
  } catch (error) {
    return Promise.reject(error);
  }
  const requestId = crypto.randomUUID();
  const started = performance.now();
  sessionDiagnostic("request-created", requestId, started, {
    expectedParentOrigin: origin,
    embedded: window.parent !== window,
    diagnosticsVersion: "session-v1",
  });
  pending = new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      window.clearTimeout(timeout);
      window.removeEventListener("message", receive);
    };
    const receive = (event: MessageEvent) => {
      const reason =
        event.origin !== origin ? "origin" :
        event.source !== window.parent ? "source" :
        event.data?.type !== "A2000_MVC_SESSION_RESULT" ? "type" :
        event.data.requestId !== requestId ? "requestId" : undefined;
      if (reason) {
        sessionDiagnostic("message-rejected", requestId, started, {
          reason,
          receivedOrigin: event.origin,
          sourceMatches: event.source === window.parent,
          typeMatches: event.data?.type === "A2000_MVC_SESSION_RESULT",
          requestIdMatches: event.data?.requestId === requestId,
        });
        return;
      }
      sessionDiagnostic("response-accepted", requestId, started, {
        receivedOrigin: event.origin,
        status: typeof event.data.status === "number" ? event.data.status : undefined,
        authenticated: event.data.authenticated === true,
        expired: event.data.code === "MVC_SESSION_EXPIRED",
      });
      cleanup();
      if (event.data.status === 401 && event.data.code === "MVC_SESSION_EXPIRED") {
        confirmExpiry(origin);
        reject(new MvcSessionExpiredError());
      } else if (event.data.status === 200 && event.data.authenticated === true) {
        checkedAt = Date.now();
        resolve();
      } else {
        checkedAt = 0;
        reject(
          new Error(
            "Unable to verify the MVC session. Try again when the connection is available.",
          ),
        );
      }
    };
    const timeout = window.setTimeout(() => {
      sessionDiagnostic("timeout", requestId, started, { expectedParentOrigin: origin });
      cleanup();
      checkedAt = 0;
      reject(new Error("MVC session check timed out."));
    }, 15_000);
    window.addEventListener("message", receive);
    sessionDiagnostic("listener-registered", requestId, started);
    window.parent.postMessage({ type: "A2000_MVC_SESSION_REQUEST", requestId }, origin);
    sessionDiagnostic("request-sent", requestId, started, { targetOrigin: origin });
  }).finally(() => {
    pending = null;
  });
  return pending;
}

export function startMvcSessionMonitor(handleExpired: () => void): () => void {
  onExpired = handleExpired;
  const check = () => {
    if (!expired && document.visibilityState === "visible")
      void checkMvcSession(true).catch(() => {});
  };
  // Always verify startup; background tabs are checked again upon becoming visible.
  void checkMvcSession(true).catch(() => {});
  document.addEventListener("visibilitychange", check);
  const timer = window.setInterval(check, checkIntervalMs);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", check);
    onExpired = undefined;
  };
}
