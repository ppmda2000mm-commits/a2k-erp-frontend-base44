import type { ReactNode } from "react";

import { cn } from "@/components/ui/utils";

type CreditInvoiceSectionHeadingProps = {
  id?: string;
  children: ReactNode;
  as?: "h2" | "h3";
  className?: string;
  /** Appends a hairline rule after the label; the heading must be a flex container. */
  rule?: boolean;
};

export function CreditInvoiceSectionHeading({
  id,
  children,
  as: Heading = "h2",
  className,
  rule = false,
}: CreditInvoiceSectionHeadingProps) {
  return (
    <Heading
      id={id}
      className={cn("text-foreground text-xs font-semibold tracking-wide uppercase", className)}
    >
      {children}
      {rule ? <span className="bg-border h-px flex-1" aria-hidden="true" /> : null}
    </Heading>
  );
}

/** Shared heading style for the create page's field groups and footer panels. */
export function CreditInvoiceGroupHeading({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <CreditInvoiceSectionHeading
      id={id}
      as="h3"
      rule
      className="mb-3 flex items-center gap-2 text-[11px] tracking-[0.08em]"
    >
      {children}
    </CreditInvoiceSectionHeading>
  );
}
