import type { InputHTMLAttributes } from "react";

import { cn } from "@/components/ui/utils";

function Input({ className, type, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "theme-3-focus border-input bg-card text-foreground placeholder:text-muted-foreground disabled:bg-muted h-9 w-full rounded-[4px] border px-3 text-sm shadow-sm disabled:cursor-not-allowed disabled:opacity-70",
        type === "date" && "text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
