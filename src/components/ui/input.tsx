import type { InputHTMLAttributes } from "react"

import { cn } from "@/components/ui/utils"

function Input({ className, type, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input type={type} className={cn("theme-3-focus h-9 w-full rounded-[4px] border border-input bg-card px-3 text-sm text-foreground shadow-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70", type === "date" && "text-muted-foreground", className)} {...props} />
}

export { Input }
