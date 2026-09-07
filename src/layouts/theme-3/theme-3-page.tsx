import type { ReactNode } from "react"

export function Theme3Page({ children }: { children: ReactNode }) {
  return <main className="w-full bg-background px-3 py-4 sm:px-5 lg:px-6" aria-label="Page content">{children}</main>
}
