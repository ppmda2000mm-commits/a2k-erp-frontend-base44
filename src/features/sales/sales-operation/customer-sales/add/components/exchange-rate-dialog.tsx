import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CustomerSalesAddState } from "../hooks/use-customer-sales-add";

type ExchangeRateDialogProps = {
  salesOrder: CustomerSalesAddState;
};

type VisibleViewport = {
  left: number;
  top: number;
  width: number;
  height: number;
};

export function ExchangeRateDialog({ salesOrder }: ExchangeRateDialogProps) {
  const rateChoice = salesOrder.rateChoice;
  const open = !!rateChoice;
  const [viewport, setViewport] = useState<VisibleViewport | null>(null);

  useEffect(() => {
    if (!open || window.parent === window) return;
    const origin = import.meta.env.VITE_MVC_ORIGIN;
    if (!origin) return;

    const receiveViewport = (event: MessageEvent) => {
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

    window.addEventListener("message", receiveViewport);
    window.parent.postMessage({ type: "A2000_MVC_VISIBLE_VIEWPORT_REQUEST" }, origin);
    return () => {
      window.removeEventListener("message", receiveViewport);
      setViewport(null);
    };
  }, [open]);

  if (!rateChoice) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) salesOrder.cancelRate();
      }}
    >
      <DialogContent
        className="border-green-600 bg-green-50 p-4 text-green-950"
        style={{
          fontSize: "var(--global-font-size, 14px)",
          width: 600,
          maxWidth: "calc(100vw - 32px)",
          position: "fixed",
          left: viewport ? viewport.left + viewport.width / 2 : "50%",
          top: viewport ? viewport.top + viewport.height / 2 : "50%",
          margin: 0,
          // Tailwind's individual translate must not compound this transform.
          translate: "none",
          transform: "translate(-50%, -50%)",
          animation: "none",
          transition: "none",
          ...(viewport && {
            maxWidth: `min(calc(100vw - 32px), ${Math.max(0, viewport.width - 32)}px)`,
            maxHeight: viewport.height,
            overflow: "auto",
            visibility: viewport.width === 0 || viewport.height === 0 ? "hidden" : "visible",
          }),
        }}
      >
        <DialogTitle className="mb-3 pr-8 text-[length:inherit] text-green-900">
          Exchange rate for {rateChoice.currency}
        </DialogTitle>
        <div className="space-y-1 text-[length:inherit]">
          <p>
            Latest rate: {rateChoice.latestRate} on{" "}
            {rateChoice.latestRateDate?.slice(0, 10) ?? "Date unavailable"}
          </p>
          <p>Default rate: {rateChoice.defaultRate}</p>
        </div>
        <DialogDescription className="mt-3 text-[length:inherit] text-green-900">
          Click <strong>OK</strong> for the latest rate. Click <strong>Cancel</strong> for the default rate.
        </DialogDescription>
        <DialogFooter className="mt-4">
          <Button
            type="button"
            variant="outline"
            className="w-[88px] min-w-[88px] max-w-[88px] h-[40px] min-h-[40px] max-h-[40px] items-center justify-center font-bold border-green-600 text-[length:inherit] text-green-900"
            onClick={salesOrder.cancelRate}
          >
            Cancel
          </Button>
          <Button
            type="button"
            autoFocus
            className="w-[88px] min-w-[88px] max-w-[88px] h-[40px] min-h-[40px] max-h-[40px] items-center justify-center font-bold bg-green-700 text-[length:inherit] text-white hover:bg-green-800"
            onClick={salesOrder.confirmRate}
          >
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
