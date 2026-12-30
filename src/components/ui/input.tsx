import type { InputHTMLAttributes } from "react";

import { cn } from "@/components/ui/utils";

function Input({ className, type, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "theme-3-focus border-input bg-card text-foreground placeholder:text-muted-foreground hover:border-primary/45 disabled:bg-muted h-9 w-full rounded-[6px] border px-3 text-sm shadow-control transition-colors disabled:cursor-not-allowed disabled:opacity-70",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
