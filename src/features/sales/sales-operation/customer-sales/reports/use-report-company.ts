import { useEffect, useState } from "react";
import { mvcParentOrigin } from "@/services/common/mvc-session";

// Reuse the editor's trusted company protocol. Never infer a company from a
// filter, order number, query string, or another tenant's cached order.
export function useReportCompany() {
  const [company, setCompany] = useState("");
  useEffect(() => {
    let origin: string;
    try {
      origin = mvcParentOrigin();
    } catch {
      return;
    }
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== origin ||
        event.source !== window.parent ||
        event.data?.type !== "A2000_DELIVERY_CONTEXT"
      )
        return;
      const value = event.data.context?.company;
      if (typeof value === "string") setCompany(value.trim());
    };
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "A2000_DELIVERY_CONTEXT_REQUEST" }, origin);
    return () => window.removeEventListener("message", receive);
  }, []);
  return company;
}
