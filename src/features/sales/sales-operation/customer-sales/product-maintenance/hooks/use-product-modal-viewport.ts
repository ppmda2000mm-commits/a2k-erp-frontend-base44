import { useEffect, useState } from "react";

type Viewport = { left: number; top: number; width: number; height: number };

// Uses the same MVC visible-viewport protocol as the exchange-rate dialog.
export function useProductModalViewport() {
  const [viewport, setViewport] = useState<Viewport | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    const origin = import.meta.env.VITE_MVC_ORIGIN;
    if (!origin) return;
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_MVC_VISIBLE_VIEWPORT"
      )
        return;
      const rect = event.data.rect;
      if (
        !rect ||
        ![rect.left, rect.top, rect.width, rect.height].every(
          (value) => typeof value === "number" && Number.isFinite(value),
        ) ||
        rect.width < 0 ||
        rect.height < 0 ||
        !Number.isFinite(rect.left + rect.width / 2) ||
        !Number.isFinite(rect.top + rect.height / 2)
      )
        return;
      setViewport({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "A2000_MVC_VISIBLE_VIEWPORT_REQUEST" }, origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return viewport;
}
