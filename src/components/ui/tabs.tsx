import * as TabsPrimitive from "@radix-ui/react-tabs";
import type { ComponentProps } from "react";

import { cn } from "@/components/ui/utils";

function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root className={cn("min-w-0", className)} {...props} />;
}

function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        "border-border bg-section-surface flex w-max min-w-full items-end gap-1 border-b px-2 pt-1.5",
        className,
      )}
      {...props}
    />
  );
}

function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "theme-3-focus text-muted-foreground hover:bg-primary/8 hover:text-foreground data-[state=active]:border-primary data-[state=active]:bg-active-tab data-[state=active]:text-primary data-[state=active]:font-semibold h-10 shrink-0 rounded-t-[6px] border-b-2 border-transparent px-4 text-[13px] font-medium whitespace-nowrap transition-colors",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn("outline-none", className)} {...props} />;
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
