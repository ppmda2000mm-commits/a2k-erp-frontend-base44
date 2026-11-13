import { useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export type DeliveryDateUpdate = {
  permitted: boolean;
  // The caller supplies the existing endpoint, payload and permission check.
  onUpdate: (deliveryDate: string) => Promise<{ success: boolean; message?: string }>;
};

export function DeliveryDateControl({
  value,
  onChange,
  transactionNumber,
  update,
  onError,
}: {
  value: string;
  onChange: (value: string) => void;
  transactionNumber?: number;
  update?: DeliveryDateUpdate;
  onError: (message: string) => void;
}) {
  const [pending, setPending] = useState(false);
  const running = useRef(false);
  const enabled =
    typeof transactionNumber === "number" &&
    Number.isSafeInteger(transactionNumber) &&
    transactionNumber > 0 &&
    update?.permitted === true;
  const handleUpdate = async () => {
    if (!enabled || !update || running.current || !value) return;
    running.current = true;
    setPending(true);
    try {
      const result = await update.onUpdate(value);
      if (!result.success) onError(result.message || "Unable to update delivery date.");
    } catch {
      onError("Unable to update delivery date.");
    } finally {
      running.current = false;
      setPending(false);
    }
  };
  return (
    <div className="so-delivery-date-row">
      <Input
        id="so-deliveryDate"
        type="date"
        aria-label="Delivery Date"
        value={value}
        disabled={pending}
        onChange={(event) => onChange(event.target.value)}
      />
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              className="so-update-delivery-trigger"
              tabIndex={!enabled || pending ? 0 : undefined}
            >
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="so-update-delivery"
                disabled={!enabled || pending || !value}
                aria-busy={pending}
                aria-label="Update delivery date"
                onClick={() => void handleUpdate()}
              >
                <RefreshCw aria-hidden="true" className={pending ? "animate-spin" : undefined} />
              </Button>
            </span>
          </TooltipTrigger>
          <TooltipContent className="text-[length:var(--global-font-size,14px)]">
            Update delivery date
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}
