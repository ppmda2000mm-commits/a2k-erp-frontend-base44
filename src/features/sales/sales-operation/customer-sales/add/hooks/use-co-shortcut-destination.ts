import { useEffect, useState } from "react";
import { mvcParentOrigin } from "@/services/common/mvc-session";

export type CoShortcutDestination = { siteLink: string; controller: string; screenId: number };

// The shortcut API persists a menu identity, not an arbitrary URL.
export function coShortcutDestination(
  value: unknown,
  trustedOrigin: string,
): CoShortcutDestination | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (
      url.origin !== trustedOrigin ||
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    )
      return null;
    const match = url.pathname.match(/\/Sales\/(A21OPOrderNew)\/(\d+)\/?$/i);
    if (!match) return null;
    const screenId = Number(match[2]);
    if (!Number.isSafeInteger(screenId) || screenId <= 0) return null;
    return { siteLink: url.href, controller: match[1], screenId };
  } catch {
    return null;
  }
}

export function useCoShortcutDestination(open: boolean) {
  const [destination, setDestination] = useState<CoShortcutDestination | null>(null);
  useEffect(() => {
    // Listen from page mount, including while the shortcut modal is closed.
    // Re-request on opening, retaining the last validated destination.
    let origin: string;
    try {
      origin = mvcParentOrigin();
    } catch {
      return;
    }
    const receive = (event: MessageEvent) => {
      if (
        event.source !== window.parent ||
        event.origin !== origin ||
        event.data?.type !== "A2000_DELIVERY_CONTEXT"
      )
        return;
      const resolved = coShortcutDestination(event.data.context?.hostPageUrl, origin);
      if (resolved) setDestination(resolved);
    };
    window.addEventListener("message", receive);
    // Same-origin embedding can read the actual address directly. Cross-origin
    // embedding must receive it from the existing authenticated host bridge.
    try {
      setDestination(coShortcutDestination(window.parent.location.href, origin));
    } catch {
      /* Wait for host context. */
    }
    window.parent.postMessage({ type: "A2000_DELIVERY_CONTEXT_REQUEST" }, origin);
    return () => window.removeEventListener("message", receive);
  }, [open]);
  return destination;
}
