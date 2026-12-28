import type { LabelHTMLAttributes, ReactNode } from "react";

import { cn } from "@/components/ui/utils";

type FieldLabelProps = LabelHTMLAttributes<HTMLLabelElement> & { children: ReactNode };

export function FieldLabel({ className, children, ...props }: FieldLabelProps) {
  return (
    <label
      className={cn("text-muted-foreground mb-1.5 block text-xs font-semibold", className)}
      {...props}
    >
      {children}
    </label>
  );
}
