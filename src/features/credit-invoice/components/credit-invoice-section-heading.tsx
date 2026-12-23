import type { ReactNode } from "react";

import { cn } from "@/components/ui/utils";

type CreditInvoiceSectionHeadingProps = {
  id?: string;
  children: ReactNode;
  as?: "h2" | "h3";
  className?: string;
};

export function CreditInvoiceSectionHeading({
  id,
  children,
  as: Heading = "h2",
  className,
}: CreditInvoiceSectionHeadingProps) {
  return (
    <Heading
      id={id}
      className={cn("text-foreground text-xs font-semibold tracking-wide uppercase", className)}
    >
      {children}
    </Heading>
  );
}
