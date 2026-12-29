import type { ReactNode } from "react";

import { cn } from "@/components/ui/utils";

type SupplierFormSectionProps = {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
};

/** Card-style section matching the Supplier Maintenance Detail form panels. */
export function SupplierFormSection({
  title,
  description,
  actions,
  className,
  children,
}: SupplierFormSectionProps) {
  return (
    <section
      className={cn(
        "border-border bg-card shadow-panel overflow-hidden rounded-[6px] border",
        className,
      )}
    >
      <div className="border-border bg-section-header flex flex-wrap items-center gap-3 border-b px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="bg-primary h-4 w-[3px] shrink-0 rounded-full" aria-hidden="true" />
          <div className="min-w-0">
            <h2 className="text-foreground text-[13px] leading-snug font-semibold tracking-[0.01em]">
              {title}
            </h2>
            {description ? (
              <p className="text-muted-foreground mt-0.5 text-xs">{description}</p>
            ) : null}
          </div>
        </div>
        {actions ? (
          <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      <div className="px-4 py-4">{children}</div>
    </section>
  );
}
