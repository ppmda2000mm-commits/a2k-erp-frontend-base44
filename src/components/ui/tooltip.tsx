import { useDialogLayer } from "./dialog-layer";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentProps } from "react";

import { cn } from "@/components/ui/utils";

const TooltipProvider = TooltipPrimitive.Provider;
const Tooltip = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

function TooltipContent({
  className,
  style,
  sideOffset = 5,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  const layer = useDialogLayer();
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          "bg-foreground text-primary-foreground z-50 rounded-[3px] px-2 py-1 text-xs shadow-md",
          className,
        )}
        {...props}
        style={{ ...style, zIndex: layer.zIndex + 2 }}
      />
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
