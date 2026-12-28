import { Eye, Pencil, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const actions = [
  { label: "Edit", icon: Pencil },
  { label: "View", icon: Eye },
  { label: "Print", icon: Printer },
];

export function CreditInvoiceRowActions() {
  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex items-center justify-end gap-0.5">
        {actions.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:border-border hover:bg-card hover:text-primary size-7 rounded-[4px] border border-transparent"
                aria-label={label}
              >
                <Icon className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
